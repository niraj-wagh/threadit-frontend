'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import {
  ArrowUp, ArrowDown, MessageSquare, Share2,
  ExternalLink, Trash2, AlertCircle, ChevronLeft
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import CommentSection from '@/components/CommentSection';

export default function PostDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const router = useRouter();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [score, setScore] = useState(0);
  const [userVote, setUserVote] = useState(null);
  const [voting, setVoting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api.getPost(id)
      .then(({ post }) => {
        setPost(post);
        setScore(post.score);
        setUserVote(post.userVote);
      })
      .catch((err) => {
        if (err.status === 404) setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleVote = async (type) => {
    if (!user) { router.push('/login'); return; }
    if (voting) return;
    setVoting(true);

    const prevScore = score;
    const prevVote = userVote;

    let newScore = score;
    if (userVote === type) {
      newScore = type === 'UP' ? score - 1 : score + 1;
      setUserVote(null);
    } else {
      if (userVote === 'UP') newScore = score - 2;
      else if (userVote === 'DOWN') newScore = score + 2;
      else newScore = type === 'UP' ? score + 1 : score - 1;
      setUserVote(type);
    }
    setScore(newScore);

    try {
      const res = await api.vote({ postId: id, type });
      setScore(res.score);
      setUserVote(res.userVote);
    } catch {
      setScore(prevScore);
      setUserVote(prevVote);
    } finally {
      setVoting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this post?')) return;
    try {
      await api.deletePost(id);
      router.push(post.community ? `/r/${post.community.slug}` : '/');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (notFound) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <AlertCircle size={48} className="mx-auto text-text-muted mb-4 opacity-50" />
        <h2 className="text-xl font-bold text-text-primary mb-2">Post not found</h2>
        <p className="text-text-muted mb-4">This post may have been deleted.</p>
        <Link href="/" className="btn-primary">Back to Home</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
        <div className="card p-4 space-y-3">
          <div className="flex gap-3">
            <div className="flex flex-col items-center gap-2 w-10">
              <div className="skeleton w-8 h-8 rounded" />
              <div className="skeleton w-8 h-4 rounded" />
              <div className="skeleton w-8 h-8 rounded" />
            </div>
            <div className="flex-1 space-y-3">
              <div className="skeleton h-3 w-48 rounded" />
              <div className="skeleton h-6 w-3/4 rounded" />
              <div className="skeleton h-4 w-full rounded" />
              <div className="skeleton h-4 w-2/3 rounded" />
              <div className="skeleton h-4 w-1/2 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const timeAgo = formatDistanceToNow(new Date(post.createdAt), { addSuffix: true });

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1.5 text-sm text-text-muted hover:text-text-primary transition-colors mb-4 group"
      >
        <ChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
        Back
      </button>

      {/* Post card */}
      <div className="card mb-4">
        <div className="flex">
          {/* Vote column */}
          <div className="flex flex-col items-center gap-1 py-4 px-3 bg-dark-elevated/40 rounded-l-xl min-w-[52px]">
            <button
              onClick={() => handleVote('UP')}
              className={`vote-btn-up rounded-md p-1.5 ${userVote === 'UP' ? 'text-brand-orange bg-brand-orange/15' : ''}`}
              aria-label="Upvote"
            >
              <ArrowUp size={20} strokeWidth={userVote === 'UP' ? 3 : 2} />
            </button>
            <span className={`text-sm font-bold tabular-nums ${
              userVote === 'UP' ? 'text-brand-orange' :
              userVote === 'DOWN' ? 'text-[#7193FF]' :
              'text-text-secondary'
            }`}>
              {score >= 1000 ? `${(score / 1000).toFixed(1)}k` : score}
            </span>
            <button
              onClick={() => handleVote('DOWN')}
              className={`vote-btn-down rounded-md p-1.5 ${userVote === 'DOWN' ? 'text-[#7193FF] bg-[#7193FF]/15' : ''}`}
              aria-label="Downvote"
            >
              <ArrowDown size={20} strokeWidth={userVote === 'DOWN' ? 3 : 2} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0 p-4">
            {/* Meta */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-text-muted mb-3">
              <Link href={`/r/${post.community.slug}`} className="font-semibold text-text-secondary hover:text-brand-orange transition-colors">
                r/{post.community.slug}
              </Link>
              <span>·</span>
              <span>Posted by</span>
              <Link href={`/user/${post.author.username}`} className="hover:text-text-primary transition-colors">
                u/{post.author.username}
              </Link>
              <span>·</span>
              <span>{timeAgo}</span>
            </div>

            {/* Title */}
            <h1 className="text-xl font-bold text-text-primary mb-3 leading-tight">
              {post.title}
            </h1>

            {/* Image */}
            {post.imageUrl && (
              <div className="mb-4 rounded-xl overflow-hidden bg-dark-bg border border-dark-border">
                <img
                  src={post.imageUrl}
                  alt={post.title}
                  className="w-full max-h-[500px] object-contain"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>
            )}

            {/* Link URL */}
            {post.linkUrl && (
              <a
                href={post.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-brand-blue hover:underline mb-3 break-all"
              >
                <ExternalLink size={13} />
                {post.linkUrl}
              </a>
            )}

            {/* Text content */}
            {post.content && (
              <div className="text-sm text-text-secondary leading-relaxed mb-4 whitespace-pre-wrap">
                {post.content}
              </div>
            )}

            {/* Action bar */}
            <div className="flex items-center gap-1 pt-2 border-t border-dark-border/50">
              <div className="flex items-center gap-1.5 btn-ghost text-xs">
                <MessageSquare size={14} />
                <span>{post._count?.comments ?? 0} Comments</span>
              </div>
              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 btn-ghost text-xs"
              >
                <Share2 size={14} />
                <span>{copied ? 'Copied!' : 'Share'}</span>
              </button>
              {user && user.id === post.author.id && (
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-1.5 btn-ghost text-xs text-red-400/60 hover:text-red-400 hover:bg-red-500/10 ml-auto"
                >
                  <Trash2 size={14} />
                  <span>Delete</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Comments */}
      <CommentSection postId={id} />
    </div>
  );
}
