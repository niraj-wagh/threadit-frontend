'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import PostCard from '@/components/PostCard';
import PostSkeleton from '@/components/PostSkeleton';
import { TrendingUp, Flame, ArrowUp, Clock } from 'lucide-react';

export default function PopularPage() {
  const [posts,   setPosts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort,    setSort]    = useState('top');
  const [hasMore, setHasMore] = useState(true);
  const [page,    setPage]    = useState(0);
  const LIMIT = 15;

  useEffect(() => {
    setLoading(true); setPosts([]); setPage(0); setHasMore(true);
    api.getPosts({ sort, limit: LIMIT, offset: 0 })
      .then(({ posts, total }) => { setPosts(posts); setHasMore(posts.length < total); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [sort]);

  const loadMore = async () => {
    const next = page + 1;
    const { posts: more, total } = await api.getPosts({ sort, limit: LIMIT, offset: next * LIMIT });
    setPosts(p => [...p, ...more]);
    setHasMore(posts.length + more.length < total);
    setPage(next);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 flex gap-6">
      <div className="flex-1 min-w-0">

        {/* Header */}
        <div className="flex items-center gap-3 mb-4 px-1">
          <div className="w-9 h-9 rounded-full flex items-center justify-center"
               style={{ background: 'var(--orange)' }}>
            <TrendingUp size={18} className="text-white" />
          </div>
          <div>
            <h1 className="font-black text-lg" style={{ color: 'var(--text-primary)' }}>Popular</h1>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              The most upvoted posts across all communities
            </p>
          </div>
        </div>

        {/* Sort tabs */}
        <div className="mb-3 rounded" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className="flex px-2" style={{ borderBottom: '1px solid var(--border)' }}>
            {[
              { value: 'top', label: 'Hot',    Icon: Flame },
              { value: 'top', label: 'Top',    Icon: ArrowUp },
              { value: 'new', label: 'New',    Icon: Clock },
              { value: 'new', label: 'Rising', Icon: TrendingUp },
            ].map(({ value, label, Icon }, i) => (
              <button key={i} onClick={() => setSort(value)}
                className={`sort-tab ${sort === value && (label === 'Hot' || label === 'Top') ? 'active' : sort === value && label === 'New' ? 'active' : ''}`}
              >
                <Icon size={16} /> {label}
              </button>
            ))}
          </div>
        </div>

        {/* Posts */}
        <div className="space-y-2.5">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <PostSkeleton key={i} />)
            : posts.length === 0
              ? (
                <div className="py-16 text-center rounded"
                     style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  <TrendingUp size={40} className="mx-auto mb-3 opacity-30" style={{ color: 'var(--text-muted)' }} />
                  <p className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Nothing trending yet</p>
                  <p className="text-sm mb-4"  style={{ color: 'var(--text-muted)' }}>Posts appear here once people start voting!</p>
                  <Link href="/submit" className="btn-primary py-1.5 px-5">Create a Post</Link>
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

      {/* Sidebar */}
      <aside className="w-72 shrink-0 hidden xl:block">
        <div className="rounded overflow-hidden sticky top-[56px]"
             style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className="h-8 flex items-center px-3"
               style={{ background: 'linear-gradient(90deg, var(--orange) 0%, #FF8717 100%)' }}>
            <TrendingUp size={14} className="text-white mr-2" />
            <span className="text-white text-xs font-black">POPULAR POSTS</span>
          </div>
          <div className="p-3">
            <p className="text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
              The best posts from across Threadit, ranked by community upvotes.
            </p>
            <Link href="/" className="outline-btn w-full text-sm">Go to Home Feed</Link>
          </div>
        </div>
      </aside>
    </div>
  );
}