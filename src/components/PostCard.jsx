'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { ArrowUp, ArrowDown, MessageSquare, Share2, Bookmark, Trash2, ExternalLink } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function PostCard({ post, onDelete, compact = false }) {
  const { user } = useAuth();
  const router   = useRouter();
  const [score,    setScore]    = useState(post.score);
  const [userVote, setUserVote] = useState(post.userVote);
  const [voting,   setVoting]   = useState(false);
  const [copied,   setCopied]   = useState(false);

  const handleVote = async (e, type) => {
    e.preventDefault(); e.stopPropagation();
    if (!user) { router.push('/login'); return; }
    if (voting) return;
    setVoting(true);
    const prev = { score, userVote };
    let ns = score;
    if (userVote === type)        { ns = type === 'UP' ? score - 1 : score + 1; setUserVote(null); }
    else if (userVote === 'UP')   { ns = score - 2; setUserVote(type); }
    else if (userVote === 'DOWN') { ns = score + 2; setUserVote(type); }
    else                          { ns = type === 'UP' ? score + 1 : score - 1; setUserVote(type); }
    setScore(ns);
    try {
      const res = await api.vote({ postId: post.id, type });
      setScore(res.score); setUserVote(res.userVote);
    } catch { setScore(prev.score); setUserVote(prev.userVote); }
    finally { setVoting(false); }
  };

  const handleShare = (e) => {
    e.preventDefault(); e.stopPropagation();
    navigator.clipboard.writeText(`${window.location.origin}/post/${post.id}`);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!confirm('Delete this post?')) return;
    try { await api.deletePost(post.id); onDelete?.(post.id); }
    catch (err) { alert(err.message); }
  };

  const fmtScore  = n => n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
  const timeAgo   = formatDistanceToNow(new Date(post.createdAt), { addSuffix: true });
  const comments  = post._count?.comments ?? 0;

  const scoreColor = userVote === 'UP'   ? 'var(--upvote)'
                   : userVote === 'DOWN' ? 'var(--downvote)'
                   : 'var(--text-primary)';

  return (
    <div style={{
      display: 'flex', background: 'var(--surface)',
      border: '1px solid var(--border)', borderRadius: '4px',
      overflow: 'hidden', transition: 'border-color 0.1s',
    }}
    onMouseEnter={e => e.currentTarget.style.borderColor = '#818384'}
    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      {/* ── Vote rail ── */}
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: '2px', padding: '8px 4px', minWidth: '40px', width: '40px',
        background: 'var(--surface2)', flexShrink: 0,
      }}>
        <button onClick={e => handleVote(e, 'UP')}
          className={`vote-btn-up ${userVote === 'UP' ? 'active' : ''}`}
          aria-label="Upvote">
          <ArrowUp size={18} strokeWidth={userVote === 'UP' ? 3 : 2} />
        </button>
        <span style={{ fontSize: '12px', fontWeight: 700, color: scoreColor, lineHeight: 1 }}>
          {fmtScore(score)}
        </span>
        <button onClick={e => handleVote(e, 'DOWN')}
          className={`vote-btn-down ${userVote === 'DOWN' ? 'active' : ''}`}
          aria-label="Downvote">
          <ArrowDown size={18} strokeWidth={userVote === 'DOWN' ? 3 : 2} />
        </button>
      </div>

      {/* ── Content ── */}
      <Link href={`/post/${post.id}`} style={{
        flex: 1, minWidth: 0, padding: '8px 8px 4px',
        textDecoration: 'none', display: 'block',
      }}>
        {/* Meta */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px', marginBottom: '6px', fontSize: '12px', color: 'var(--text-muted)' }}>
          <Link href={`/r/${post.community.slug}`}
            onClick={e => e.stopPropagation()}
            style={{ fontWeight: 700, color: 'var(--text-primary)', textDecoration: 'none' }}
            onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
            onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}>
            r/{post.community.slug}
          </Link>
          <span>•</span>
          <span>Posted by</span>
          <Link href={`/user/${post.author.username}`}
            onClick={e => e.stopPropagation()}
            style={{ color: 'var(--text-muted)', textDecoration: 'none' }}
            onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
            onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}>
            u/{post.author.username}
          </Link>
          <span>•</span>
          <span>{timeAgo}</span>
        </div>

        {/* Title */}
        <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.3, marginBottom: '8px' }}>
          {post.title}
        </h2>

        {/* Image */}
        {post.imageUrl && !compact && (
          <div style={{ marginBottom: '8px', borderRadius: '4px', overflow: 'hidden', maxHeight: '512px', background: 'var(--bg)' }}>
            <img src={post.imageUrl} alt={post.title}
              style={{ width: '100%', objectFit: 'contain', display: 'block' }}
              onError={e => e.target.parentElement.style.display = 'none'} />
          </div>
        )}

        {/* Text content */}
        {post.content && !compact && (
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '8px',
            display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {post.content}
          </p>
        )}

        {/* Link URL */}
        {post.linkUrl && (
          <a href={post.linkUrl} target="_blank" rel="noopener noreferrer"
            onClick={e => e.stopPropagation()}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px',
              color: 'var(--blue)', marginBottom: '8px', maxWidth: '300px',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            <ExternalLink size={10} /> {post.linkUrl}
          </a>
        )}

        {/* Action bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px', flexWrap: 'wrap', marginLeft: '-8px', marginTop: '4px' }}>
          <Link href={`/post/${post.id}`} onClick={e => e.stopPropagation()} className="action-btn">
            <MessageSquare size={14} />
            <span>{comments} {comments === 1 ? 'Comment' : 'Comments'}</span>
          </Link>
          <button onClick={handleShare} className="action-btn">
            <Share2 size={14} />
            <span>{copied ? 'Copied!' : 'Share'}</span>
          </button>
          <button className="action-btn">
            <Bookmark size={14} /> <span>Save</span>
          </button>
          {user?.id === post.author.id && (
            <button onClick={handleDelete} className="action-btn danger" style={{ marginLeft: 'auto' }}>
              <Trash2 size={14} /> <span>Delete</span>
            </button>
          )}
        </div>
      </Link>
    </div>
  );
}