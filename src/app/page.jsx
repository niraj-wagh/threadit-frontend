'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import PostCard from '@/components/PostCard';
import PostSkeleton from '@/components/PostSkeleton';
import { Home, TrendingUp, Clock, ArrowUp, Flame, PenSquare } from 'lucide-react';

const PALETTE = ['#FF4500','#0079D3','#7193FF','#46D160','#FFB000','#FF585B'];

export default function HomePage() {
  const { user } = useAuth();
  const [posts,       setPosts]       = useState([]);
  const [communities, setCommunities] = useState([]);
  const [sort,        setSort]        = useState('new');
  const [loading,     setLoading]     = useState(true);
  const [loadingComm, setLoadingComm] = useState(true);
  const [hasMore,     setHasMore]     = useState(true);
  const [page,        setPage]        = useState(0);
  const LIMIT = 10;

  useEffect(() => {
    setLoading(true); setPosts([]); setPage(0); setHasMore(true);
    api.getPosts({ sort, limit: LIMIT, offset: 0 })
      .then(({ posts, total }) => { setPosts(posts); setHasMore(posts.length < total); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [sort]);

  useEffect(() => {
    api.getCommunities({ limit: 5 })
      .then(({ communities }) => setCommunities(communities))
      .catch(console.error)
      .finally(() => setLoadingComm(false));
  }, []);

  const loadMore = async () => {
    const next = page + 1;
    const { posts: more, total } = await api.getPosts({ sort, limit: LIMIT, offset: next * LIMIT });
    setPosts(p => [...p, ...more]);
    setHasMore(posts.length + more.length < total);
    setPage(next);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 flex gap-6">

      {/* ── Feed ── */}
      <div className="flex-1 min-w-0">

        {/* Welcome banner (logged out) */}
        {!user && (
          <div className="mb-3 p-4 rounded animate-fade-in"
               style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <div className="flex items-center gap-2 mb-2">
              <Flame size={20} style={{ color: 'var(--orange)' }} />
              <span className="font-black text-base" style={{ color: 'var(--text-primary)' }}>
                Welcome to <span style={{ color: 'var(--orange)' }}>Threadit</span>
              </span>
            </div>
            <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>
              The front page of the internet. Dive into communities, share content, and join the conversation.
            </p>
            <div className="flex gap-2">
              <Link href="/signup" className="btn-primary py-1.5 px-5 text-sm">Get Started</Link>
              <Link href="/login"  className="outline-btn py-1.5 px-5 text-sm">Log In</Link>
            </div>
          </div>
        )}

        {/* Create post box */}
        {user && (
          <div className="mb-3 flex items-center gap-2 p-2 rounded"
               style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-black text-sm shrink-0"
                 style={{ background: 'var(--orange)' }}>
              {user.username[0].toUpperCase()}
            </div>
            <Link href="/submit"
              className="flex-1 px-3 py-1.5 rounded text-sm cursor-text"
              style={{ background: 'var(--input-bg)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
              Create post…
            </Link>
            <Link href="/submit" className="action-btn border rounded"
                  style={{ borderColor: 'var(--border)' }}>
              <PenSquare size={16} />
            </Link>
          </div>
        )}

        {/* Sort tabs */}
        <div className="mb-3 rounded overflow-hidden"
             style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className="flex px-2" style={{ borderBottom: '1px solid var(--border)' }}>
            <button onClick={() => setSort('top')} className={`sort-tab ${sort==='top'?'active':''}`}><Flame size={16}/> Hot</button>
            <button onClick={() => setSort('new')} className={`sort-tab ${sort==='new'?'active':''}`}><Clock size={16}/> New</button>
            <button onClick={() => setSort('top')} className={`sort-tab ${sort==='top'?'active':''}`}><ArrowUp size={16}/> Top</button>
            <button onClick={() => setSort('new')} className="sort-tab"><TrendingUp size={16}/> Rising</button>
          </div>
        </div>

        {/* Posts */}
        <div className="space-y-2.5">
          {loading
            ? Array.from({ length: 5 }).map((_, i) => <PostSkeleton key={i} />)
            : posts.length === 0
              ? (
                <div className="py-16 text-center rounded"
                     style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  <TrendingUp size={40} className="mx-auto mb-3 opacity-30" style={{ color: 'var(--text-muted)' }} />
                  <p className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>No posts yet</p>
                  <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>Be the first to share something!</p>
                  <Link href="/submit" className="btn-primary py-1.5 px-5">Create Post</Link>
                </div>
              )
              : posts.map(post => (
                <PostCard key={post.id} post={post}
                  onDelete={id => setPosts(p => p.filter(x => x.id !== id))} />
              ))
          }
          {!loading && hasMore && (
            <button onClick={loadMore} className="load-more-btn">View more</button>
          )}
        </div>
      </div>

      {/* ── Right Sidebar ── */}
      <aside className="w-72 shrink-0 hidden xl:block">

        {/* Home widget */}
        <div className="rounded mb-3 overflow-hidden"
             style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className="h-12 relative"
               style={{ background: 'linear-gradient(90deg, var(--orange) 0%, #FF8717 100%)' }}>
            <Home size={20} className="absolute bottom-2 left-3 text-white" />
          </div>
          <div className="p-3">
            <p className="font-black text-sm mb-1" style={{ color: 'var(--text-primary)' }}>Home</p>
            <p className="text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
              Your personal Threadit front page. Come here to check in with your favourite communities.
            </p>
            <div className="space-y-2">
              <Link href="/submit"           className="btn-primary w-full py-1.5">Create Post</Link>
              <Link href="/create-community" className="outline-btn w-full py-1.5">Create Community</Link>
            </div>
          </div>
        </div>

        {/* Top Communities */}
        <div className="rounded overflow-hidden"
             style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className="px-3 pt-3 pb-2">
            <p className="font-black text-sm mb-3" style={{ color: 'var(--text-primary)' }}>Top Communities</p>
            {loadingComm
              ? Array.from({length:5}).map((_,i) => (
                  <div key={i} className="flex items-center gap-2 py-2">
                    <div className="skeleton w-6 h-6 rounded-full" />
                    <div className="skeleton h-3 flex-1 rounded" />
                  </div>
                ))
              : communities.map((c, i) => (
                  <Link key={c.id} href={`/r/${c.slug}`} className="community-row">
                    <span className="text-xs font-bold w-4 shrink-0" style={{ color: 'var(--text-muted)' }}>{i+1}</span>
                    <span className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-black shrink-0"
                          style={{ background: PALETTE[c.name.charCodeAt(0) % PALETTE.length] }}>
                      {c.name[0].toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">r/{c.name}</p>
                      <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {c._count?.members?.toLocaleString()} members
                      </p>
                    </div>
                  </Link>
                ))
            }
          </div>
          <div style={{ borderTop: '1px solid var(--border)' }}>
            <Link href="/communities"
              className="block px-3 py-2.5 text-xs font-bold text-center"
              style={{ color: 'var(--blue)' }}>
              View All Communities
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}