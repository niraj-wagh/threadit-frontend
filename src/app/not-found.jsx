'use client';

import Link from 'next/link';
import { Home, Search, TrendingUp } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 select-none font-black leading-none"
           style={{ fontSize: '120px', color: 'var(--border)' }}>
        404
      </div>
      <div className="text-6xl mb-4">😞</div>
      <h1 className="text-2xl font-black mb-2" style={{ color: 'var(--text-primary)' }}>
        Page not found
      </h1>
      <p className="text-sm mb-8 max-w-sm" style={{ color: 'var(--text-secondary)' }}>
        The page you requested does not exist. It may have been moved or deleted.
      </p>

      <div className="flex flex-wrap gap-3 justify-center mb-8">
        <Link href="/"            className="btn-primary py-2 px-6 flex items-center gap-2">
          <Home size={16} /> Go Home
        </Link>
        <Link href="/communities" className="outline-btn">
          <Search size={16} /> Explore Communities
        </Link>
      </div>

      <div className="rounded p-4 max-w-xs w-full"
           style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <p className="text-xs font-bold mb-3" style={{ color: 'var(--text-secondary)' }}>
          POPULAR DESTINATIONS
        </p>
        <nav className="space-y-1">
          <Link href="/popular"     className="link-item"><TrendingUp size={15} style={{ color: 'var(--text-secondary)' }} /> Popular Posts</Link>
          <Link href="/all"         className="link-item"><Search     size={15} style={{ color: 'var(--text-secondary)' }} /> All Posts</Link>
          <Link href="/communities" className="link-item"><Home       size={15} style={{ color: 'var(--text-secondary)' }} /> Communities</Link>
        </nav>
      </div>
    </div>
  );
}