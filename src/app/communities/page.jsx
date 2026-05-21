'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import CommunityCard from '@/components/CommunityCard';
import { CommunitySkeleton } from '@/components/PostSkeleton';
import { Search, Plus, Layers } from 'lucide-react';

export default function CommunitiesPage() {
  const searchParams = useSearchParams();
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      api.getCommunities({ search: search || undefined, limit: 24 })
        .then(({ communities, total }) => {
          setCommunities(communities);
          setTotal(total);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
            <Layers size={22} className="text-brand-orange" />
            Communities
          </h1>
          <p className="text-sm text-text-muted mt-0.5">
            {loading ? '...' : `${total.toLocaleString()} communities`}
          </p>
        </div>
        <Link href="/create-community" className="btn-primary flex items-center gap-1.5 shrink-0">
          <Plus size={16} />
          Create Community
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search communities..."
          className="input-field pl-10 py-3 text-base"
        />
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, i) => <CommunitySkeleton key={i} />)}
        </div>
      ) : communities.length === 0 ? (
        <div className="text-center py-16 card">
          <Layers size={48} className="mx-auto text-text-muted mb-4 opacity-40" />
          <h3 className="font-semibold text-text-primary mb-2">No communities found</h3>
          <p className="text-sm text-text-muted mb-4">
            {search ? `No results for "${search}"` : 'Be the first to create one!'}
          </p>
          <Link href="/create-community" className="btn-primary inline-flex items-center gap-2">
            <Plus size={15} /> Create Community
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
          {communities.map(community => (
            <CommunityCard key={community.id} community={community} />
          ))}
        </div>
      )}
    </div>
  );
}
