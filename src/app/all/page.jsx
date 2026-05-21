'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import PostCard from '@/components/PostCard';
import PostSkeleton from '@/components/PostSkeleton';
import { Globe, Flame, ArrowUp, Clock, TrendingUp } from 'lucide-react';

export default function AllPage() {
  const [posts,   setPosts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort,    setSort]    = useState('new');
  const [hasMore, setHasMore] = useState(true);
  const [total,   setTotal]   = useState(0);
  const [page,    setPage]    = useState(0);
  const LIMIT = 15;

  useEffect(() => {
    setLoading(true); setPosts([]); setPage(0); setHasMore(true);
    api.getPosts({ sort, limit: LIMIT, offset: 0 })
      .then(({ posts, total }) => { setPosts(posts); setTotal(total); setHasMore(posts.length < total); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [sort]);

  const loadMore = async () => {
    const next = page + 1;
    const { posts: more, total: t } = await api.getPosts({ sort, limit: LIMIT, offset: next * LIMIT });
    setPosts(p => [...p, ...more]);
    setHasMore(posts.length + more.length < t);
    setPage(next);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 flex gap-6">
      <div className="flex-1 min-w-0">

        <div className="flex items-center gap-3 mb-4 px-1">
          <div className="w-9 h-9 rounded-full flex items-center justify-center"
               style={{ background: 'var(--blue)' }}>
            <Globe size={18} className="text-white" />
          </div>
          <div>
            <h1 className="font-black text-lg" style={{ color: 'var(--text-primary)' }}>All</h1>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {loading ? 'Loading…' : `${total.toLocaleString()} posts from every community`}
            </p>
          </div>
        </div>

        {/* Sort tabs */}
        <div className="mb-3 rounded" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className="flex px-2" style={{ borderBottom: '1px solid var(--border)' }}>
            <button onClick={() => setSort('top')} className={`sort-tab ${sort==='top'?'active':''}`}><Flame size={16}/> Hot</button>
            <button onClick={() => setSort('new')} className={`sort-tab ${sort==='new'?'active':''}`}><Clock size={16}/> New</button>
            <button onClick={() => setSort('top')} className={`sort-tab ${sort==='top'?'active':''}`}><ArrowUp size={16}/> Top</button>
            <button onClick={() => setSort('new')} className="sort-tab"><TrendingUp size={16}/> Rising</button>
          </div>
        </div>

        <div className="space-y-2.5">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <PostSkeleton key={i} />)
            : posts.length === 0
              ? (
                <div className="py-16 text-center rounded"
                     style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  <Globe size={40} className="mx-auto mb-3 opacity-30" style={{ color: 'var(--text-muted)' }} />
                  <p className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>No posts anywhere yet</p>
                  <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>Be the very first to post on Threadit!</p>
                  <div className="flex gap-3 justify-center">
                    <Link href="/submit"           className="btn-primary py-1.5 px-5">Create Post</Link>
                    <Link href="/create-community" className="outline-btn py-1.5 px-5">Create Community</Link>
                  </div>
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

      <aside className="w-72 shrink-0 hidden xl:block">
        <div className="rounded overflow-hidden sticky top-[56px]"
             style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className="h-8 flex items-center px-3"
               style={{ background: 'linear-gradient(90deg, var(--blue) 0%, #00B4D8 100%)' }}>
            <Globe size={14} className="text-white mr-2" />
            <span className="text-white text-xs font-black">ALL OF THREADIT</span>
          </div>
          <div className="p-3 space-y-2">
            <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
              Every post from every community on Threadit, all in one place.
            </p>
            <Link href="/submit"           className="btn-primary w-full py-1.5 text-sm">Create Post</Link>
            <Link href="/create-community" className="outline-btn w-full py-1.5 text-sm">Create Community</Link>
          </div>
        </div>
      </aside>
    </div>
  );
}