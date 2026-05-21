'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { MessageSquare, ChevronDown, ChevronUp, Trash2, CornerDownRight } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

function CommentItem({ comment, postId, onDelete, depth = 0 }) {
  const { user } = useAuth();
  const router = useRouter();
  const [replyOpen,    setReplyOpen]    = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [submitting,   setSubmitting]   = useState(false);
  const [collapsed,    setCollapsed]    = useState(false);
  const [replies,      setReplies]      = useState(comment.replies || []);

  const handleReply = async (e) => {
    e.preventDefault();
    if (!user) { router.push('/login'); return; }
    if (!replyContent.trim()) return;
    setSubmitting(true);
    try {
      const { comment: newComment } = await api.createComment({
        content: replyContent, postId, parentId: comment.id,
      });
      setReplies(prev => [...prev, newComment]);
      setReplyContent('');
      setReplyOpen(false);
    } catch (err) { alert(err.message); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this comment?')) return;
    try { await api.deleteComment(comment.id); onDelete(comment.id); }
    catch (err) { alert(err.message); }
  };

  const timeAgo = formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true });

  return (
    <div style={{
      marginLeft: depth > 0 ? '16px' : '0',
      borderLeft: depth > 0 ? '2px solid var(--border)' : 'none',
      paddingLeft: depth > 0 ? '12px' : '0',
    }}>
      <div style={{ padding: '8px 0' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <div style={{
            width: '20px', height: '20px', borderRadius: '50%',
            background: 'var(--orange)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', color: '#fff', fontSize: '10px', fontWeight: 900, flexShrink: 0,
          }}>
            {comment.author.username[0].toUpperCase()}
          </div>
          <Link href={`/user/${comment.author.username}`}
            style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textDecoration: 'none' }}
            onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
            onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}>
            u/{comment.author.username}
          </Link>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{timeAgo}</span>
          <button onClick={() => setCollapsed(!collapsed)}
            style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
            {collapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </button>
        </div>

        {!collapsed && (
          <>
            <p style={{ fontSize: '14px', color: 'var(--text-primary)', lineHeight: 1.6, paddingLeft: '28px', whiteSpace: 'pre-wrap', marginBottom: '4px' }}>
              {comment.content}
            </p>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '4px', paddingLeft: '20px' }}>
              {user && (
                <button onClick={() => setReplyOpen(!replyOpen)} className="action-btn">
                  <CornerDownRight size={12} /> Reply
                </button>
              )}
              {user && user.id === comment.author.id && (
                <button onClick={handleDelete} className="action-btn danger">
                  <Trash2 size={12} /> Delete
                </button>
              )}
            </div>

            {/* Reply form */}
            {replyOpen && (
              <form onSubmit={handleReply} style={{ paddingLeft: '28px', marginTop: '8px' }}>
                <textarea value={replyContent} onChange={e => setReplyContent(e.target.value)}
                  placeholder="Write a reply…" rows={3} className="textarea-field"
                  style={{ fontSize: '13px' }} />
                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                  <button type="submit" disabled={!replyContent.trim() || submitting}
                    className="btn-primary" style={{ fontSize: '12px', padding: '4px 14px' }}>
                    {submitting ? 'Posting…' : 'Reply'}
                  </button>
                  <button type="button" className="btn-secondary"
                    style={{ fontSize: '12px', padding: '4px 14px' }}
                    onClick={() => { setReplyOpen(false); setReplyContent(''); }}>
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Nested replies */}
            {replies.length > 0 && (
              <div style={{ marginTop: '8px' }}>
                {replies.map(reply => (
                  <CommentItem key={reply.id} comment={reply} postId={postId}
                    onDelete={id => setReplies(prev => prev.filter(r => r.id !== id))}
                    depth={depth + 1} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function CommentSection({ postId }) {
  const { user } = useAuth();
  const router   = useRouter();
  const [comments,   setComments]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [focused,    setFocused]    = useState(false);

  const loadComments = useCallback(() => {
    setLoading(true);
    api.getComments(postId)
      .then(({ comments }) => setComments(comments))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [postId]);

  useEffect(() => { loadComments(); }, [loadComments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) { router.push('/login'); return; }
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      const { comment } = await api.createComment({ content: newComment, postId });
      setComments(prev => [comment, ...prev]);
      setNewComment(''); setFocused(false);
    } catch (err) { alert(err.message); }
    finally { setSubmitting(false); }
  };

  return (
    <div>
      {/* New comment form */}
      <div style={{ padding: '16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '4px', marginBottom: '8px' }}>
        {user ? (
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--orange)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '12px', fontWeight: 900, flexShrink: 0 }}>
                {user.username[0].toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <textarea value={newComment} onChange={e => setNewComment(e.target.value)}
                  onFocus={() => setFocused(true)}
                  placeholder="Add a comment…"
                  rows={focused ? 4 : 2}
                  className="textarea-field"
                  style={{ fontSize: '14px', transition: 'height 0.2s' }} />
                {focused && (
                  <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                    <button type="submit" disabled={!newComment.trim() || submitting}
                      className="btn-primary" style={{ fontSize: '13px', padding: '6px 16px' }}>
                      {submitting ? 'Posting…' : 'Comment'}
                    </button>
                    <button type="button" className="btn-secondary"
                      style={{ fontSize: '13px', padding: '6px 16px' }}
                      onClick={() => { setFocused(false); setNewComment(''); }}>
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </form>
        ) : (
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            <Link href="/login" style={{ color: 'var(--blue)' }}>Log in</Link> or{' '}
            <Link href="/signup" style={{ color: 'var(--blue)' }}>sign up</Link> to comment
          </p>
        )}
      </div>

      {/* Comments list */}
      <div style={{ padding: '16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '4px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MessageSquare size={14} />
          {loading ? 'Loading…' : `${comments.length} Comment${comments.length !== 1 ? 's' : ''}`}
        </h3>

        {loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[1,2,3].map(i => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div className="skeleton" style={{ width: '20px', height: '20px', borderRadius: '50%' }} />
                  <div className="skeleton" style={{ height: '12px', width: '100px' }} />
                </div>
                <div className="skeleton" style={{ height: '14px', width: '100%', marginLeft: '28px' }} />
                <div className="skeleton" style={{ height: '14px', width: '70%', marginLeft: '28px' }} />
              </div>
            ))}
          </div>
        )}

        {!loading && comments.length === 0 && (
          <div style={{ textAlign: 'center', padding: '32px 0' }}>
            <MessageSquare size={32} style={{ margin: '0 auto 8px', color: 'var(--text-muted)', opacity: 0.4 }} />
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>No comments yet. Be the first!</p>
          </div>
        )}

        {!loading && comments.map(comment => (
          <CommentItem key={comment.id} comment={comment} postId={postId}
            onDelete={id => setComments(prev => prev.filter(c => c.id !== id))}
            depth={0} />
        ))}
      </div>
    </div>
  );
}