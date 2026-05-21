'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { formatDistanceToNow, format } from 'date-fns';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import PostCard from '@/components/PostCard';
import PostSkeleton from '@/components/PostSkeleton';
import { Calendar, FileText, MessageSquare, AlertCircle, Award } from 'lucide-react';

export default function UserProfilePage() {
  const { username } = useParams();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.getUser(username)
      .then(({ user }) => setUser(user))
      .catch((err) => {
        if (err.status === 404) setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [username]);

  if (notFound) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <AlertCircle size={48} className="mx-auto text-text-muted mb-4 opacity-50" />
        <h2 className="text-xl font-bold text-text-primary mb-2">User not found</h2>
        <p className="text-text-muted">u/{username} doesn't exist.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          <div className="flex-1 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => <PostSkeleton key={i} />)}
          </div>
          <aside className="w-72 hidden lg:block">
            <div className="card p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="skeleton w-16 h-16 rounded-full" />
                <div className="space-y-2">
                  <div className="skeleton h-5 w-24 rounded" />
                  <div className="skeleton h-3 w-16 rounded" />
                </div>
              </div>
              <div className="skeleton h-3 w-full rounded" />
              <div className="skeleton h-3 w-3/4 rounded" />
            </div>
          </aside>
        </div>
      </div>
    );
  }

  const isOwnProfile = currentUser?.username === username;
  const joinDate = user?.createdAt ? format(new Date(user.createdAt), 'MMM d, yyyy') : '';
  const accountAge = user?.createdAt
    ? formatDistanceToNow(new Date(user.createdAt), { addSuffix: false })
    : '';

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* Mobile profile header */}
      <div className="card p-4 mb-4 lg:hidden">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-brand-orange to-amber-500 rounded-full flex items-center justify-center text-white text-xl font-bold shrink-0">
            {user?.username[0]?.toUpperCase()}
          </div>
          <div>
            <h1 className="text-lg font-bold text-text-primary">u/{user?.username}</h1>
            <p className="text-xs text-text-muted">Member for {accountAge}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Posts feed */}
        <div className="flex-1 min-w-0">
          <h2 className="text-sm font-bold text-text-secondary uppercase tracking-wide mb-3">
            Posts
          </h2>
          {user?.posts?.length === 0 ? (
            <div className="card p-10 text-center">
              <FileText size={36} className="mx-auto text-text-muted mb-3 opacity-40" />
              <p className="text-sm text-text-muted">
                {isOwnProfile ? "You haven't posted anything yet." : `u/${username} hasn't posted yet.`}
              </p>
              {isOwnProfile && (
                <Link href="/submit" className="btn-primary inline-block mt-3 text-sm">
                  Create a Post
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {user?.posts?.map(post => (
                <PostCard key={post.id} post={post} compact />
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="w-72 shrink-0 hidden lg:block">
          <div className="card overflow-hidden sticky top-18">
            {/* Banner */}
            <div className="h-12 bg-gradient-to-r from-brand-orange/40 to-amber-500/20" />

            <div className="p-4 -mt-6">
              <div className="w-14 h-14 bg-gradient-to-br from-brand-orange to-amber-500 rounded-full flex items-center justify-center text-white text-xl font-bold border-4 border-dark-surface mb-3">
                {user?.username[0]?.toUpperCase()}
              </div>

              <h1 className="text-lg font-bold text-text-primary">u/{user?.username}</h1>

              {user?.bio && (
                <p className="text-sm text-text-secondary mt-2 leading-relaxed">{user.bio}</p>
              )}

              <div className="mt-4 space-y-2.5">
                <div className="flex items-center gap-2.5 text-sm text-text-secondary">
                  <Calendar size={14} className="text-text-muted shrink-0" />
                  <span>Joined {joinDate}</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm text-text-secondary">
                  <FileText size={14} className="text-text-muted shrink-0" />
                  <span>{user?._count?.posts ?? 0} posts</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm text-text-secondary">
                  <MessageSquare size={14} className="text-text-muted shrink-0" />
                  <span>{user?._count?.comments ?? 0} comments</span>
                </div>
              </div>

              {/* Cake day info */}
              <div className="mt-4 p-3 rounded-lg bg-dark-bg border border-dark-border">
                <div className="flex items-center gap-2 text-xs text-text-muted">
                  <Award size={12} className="text-brand-orange" />
                  <span>Account age: <span className="text-text-secondary font-medium">{accountAge}</span></span>
                </div>
              </div>

              {isOwnProfile && (
                <div className="mt-4">
                  <Link href="/submit" className="btn-primary w-full text-center block text-sm">
                    New Post
                  </Link>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
