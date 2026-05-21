'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import PostCard from '@/components/PostCard';
import PostSkeleton from '@/components/PostSkeleton';
import SortBar from '@/components/SortBar';
import { Users, FileText, Calendar, PenSquare, Check, AlertCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function CommunityPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState([]);
  const [sort, setSort] = useState('new');
  const [loadingCommunity, setLoadingCommunity] = useState(true);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [joining, setJoining] = useState(false);
  const [isMember, setIsMember] = useState(false);
  const [memberCount, setMemberCount] = useState(0);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    api.getCommunity(slug)
      .then(({ community }) => {
        setCommunity(community);
        setIsMember(community.isMember);
        setMemberCount(community._count?.members ?? 0);
      })
      .catch((err) => {
        if (err.status === 404) setNotFound(true);
      })
      .finally(() => setLoadingCommunity(false));
  }, [slug]);

  useEffect(() => {
    setLoadingPosts(true);
    api.getPosts({ communitySlug: slug, sort, limit: 20 })
      .then(({ posts }) => setPosts(posts))
      .catch(console.error)
      .finally(() => setLoadingPosts(false));
  }, [slug, sort]);

  const handleJoin = async () => {
    if (!user) { router.push('/login'); return; }
    setJoining(true);
    try {
      const { joined } = await api.joinCommunity(slug);
      setIsMember(joined);
      setMemberCount(prev => joined ? prev + 1 : prev - 1);
    } catch (err) {
      alert(err.message);
    } finally {
      setJoining(false);
    }
  };

  if (notFound) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <AlertCircle size={48} className="mx-auto text-text-muted mb-4 opacity-50" />
        <h2 className="text-xl font-bold text-text-primary mb-2">Community not found</h2>
        <p className="text-text-muted mb-4">r/{slug} doesn't exist.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/communities" className="btn-primary">Browse Communities</Link>
          <Link href="/create-community" className="btn-secondary">Create One</Link>
        </div>
      </div>
    );
  }

  const colors = ['from-orange-500 to-red-500', 'from-blue-500 to-cyan-500', 'from-purple-500 to-pink-500', 'from-green-500 to-teal-500', 'from-yellow-500 to-orange-500'];
  const gradient = community ? colors[community.name.charCodeAt(0) % colors.length] : colors[0];

  return (
    <div>
      {/* Banner */}
      <div className={`h-20 bg-gradient-to-r ${gradient} opacity-80`} />

      <div className="max-w-5xl mx-auto px-4">
        {/* Community header */}
        <div className="bg-dark-surface border-x border-b border-dark-border rounded-b-xl p-4 mb-4 flex flex-wrap items-end gap-4">
          <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${gradient} border-4 border-dark-surface flex items-center justify-center text-white text-2xl font-bold -mt-8 shrink-0`}>
            {loadingCommunity ? '' : community?.name[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            {loadingCommunity ? (
              <div className="space-y-2">
                <div className="skeleton h-6 w-32 rounded" />
                <div className="skeleton h-4 w-20 rounded" />
              </div>
            ) : (
              <>
                <h1 className="text-xl font-bold text-text-primary">{community?.name}</h1>
                <p className="text-sm text-text-muted">r/{community?.slug}</p>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/r/${slug}/submit`}
              className="btn-secondary flex items-center gap-1.5 text-sm"
            >
              <PenSquare size={14} /> Create Post
            </Link>
            <button
              onClick={handleJoin}
              disabled={joining}
              className={`text-sm font-semibold px-5 py-2 rounded-full transition-all ${
                isMember
                  ? 'border border-dark-border text-text-secondary hover:border-red-500/50 hover:text-red-400'
                  : 'bg-brand-orange hover:bg-brand-orange-hover text-white'
              }`}
            >
              {isMember ? <span className="flex items-center gap-1"><Check size={13} /> Joined</span> : 'Join'}
            </button>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Posts */}
          <div className="flex-1 min-w-0">
            <SortBar sort={sort} onSortChange={setSort} />
            <div className="space-y-3">
              {loadingPosts
                ? Array.from({ length: 4 }).map((_, i) => <PostSkeleton key={i} />)
                : posts.length === 0
                  ? (
                    <div className="card p-12 text-center">
                      <FileText size={40} className="mx-auto text-text-muted mb-3 opacity-40" />
                      <h3 className="font-semibold text-text-primary mb-1">No posts yet</h3>
                      <p className="text-sm text-text-muted mb-4">Be the first to post in r/{slug}!</p>
                      <Link href={`/r/${slug}/submit`} className="btn-primary inline-block">Create Post</Link>
                    </div>
                  )
                  : posts.map(post => (
                    <PostCard
                      key={post.id}
                      post={post}
                      onDelete={(id) => setPosts(prev => prev.filter(p => p.id !== id))}
                    />
                  ))
              }
            </div>
          </div>

          {/* Sidebar */}
          <aside className="w-64 shrink-0 hidden lg:block">
            <div className="card p-4 sticky top-18">
              <h3 className="text-sm font-bold text-text-primary mb-3">About r/{slug}</h3>
              {loadingCommunity ? (
                <div className="space-y-2">
                  <div className="skeleton h-3 w-full rounded" />
                  <div className="skeleton h-3 w-3/4 rounded" />
                </div>
              ) : (
                <>
                  {community?.description && (
                    <p className="text-sm text-text-secondary mb-4 leading-relaxed">{community.description}</p>
                  )}
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-text-secondary">
                      <Users size={14} className="text-text-muted" />
                      <span className="font-semibold text-text-primary">{memberCount.toLocaleString()}</span> Members
                    </div>
                    <div className="flex items-center gap-2 text-text-secondary">
                      <FileText size={14} className="text-text-muted" />
                      <span className="font-semibold text-text-primary">{community?._count?.posts ?? 0}</span> Posts
                    </div>
                    {community?.createdAt && (
                      <div className="flex items-center gap-2 text-text-secondary">
                        <Calendar size={14} className="text-text-muted" />
                        Created {formatDistanceToNow(new Date(community.createdAt), { addSuffix: true })}
                      </div>
                    )}
                  </div>
                  <div className="mt-4 pt-4 border-t border-dark-border">
                    <Link href={`/r/${slug}/submit`} className="btn-primary w-full text-center block text-sm">
                      Create Post
                    </Link>
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
