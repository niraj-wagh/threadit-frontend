'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Search, Plus, ChevronDown, LogOut, User, Layers, Bell, X, Flame } from 'lucide-react';

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const [query,    setQuery]    = useState('');
  const [focused,  setFocused]  = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const router   = useRouter();
  const dropRef  = useRef(null);

  useEffect(() => {
    const fn = e => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropdown(false); };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);

  const handleSearch = e => {
    e.preventDefault();
    if (query.trim()) { router.push(`/communities?search=${encodeURIComponent(query.trim())}`); setQuery(''); }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center gap-2 px-4"
         style={{ height:'var(--navbar-h)', background:'var(--surface)', borderBottom:'1px solid var(--border)' }}>

      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 shrink-0 mr-2">
        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background:'var(--orange)' }}>
          <Flame size={18} className="text-white" />
        </div>
        <span className="font-black text-lg hidden sm:block" style={{ color:'var(--text-primary)' }}>
          thread<span style={{ color:'var(--orange)' }}>it</span>
        </span>
      </Link>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex-1 max-w-xl">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color:'var(--text-muted)' }} />
          <input type="text" value={query} onChange={e => setQuery(e.target.value)}
            onFocus={() => setFocused(true)} onBlur={() => setTimeout(() => setFocused(false), 150)}
            placeholder="Search Threadit"
            className="w-full pl-9 pr-9 py-1.5 rounded-full text-sm outline-none transition-all"
            style={{
              background: focused ? 'var(--input-bg)' : 'var(--hover)',
              border: focused ? '1px solid var(--blue)' : '1px solid transparent',
              color: 'var(--text-primary)',
            }}
          />
          {query && (
            <button type="button" onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={{ color:'var(--text-muted)' }}>
              <X size={14} />
            </button>
          )}
        </div>
      </form>

      {/* Right */}
      <div className="flex items-center gap-2 ml-auto shrink-0">
        {loading ? (
          <div className="skeleton w-20 h-8 rounded-full" />
        ) : user ? (
          <>
            <Link href="/submit"
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold transition-colors hover-surface"
              style={{ border:'1px solid var(--border)', color:'var(--text-primary)' }}>
              <Plus size={16} /> Create
            </Link>

            <button className="w-8 h-8 flex items-center justify-center rounded-full hover-surface transition-colors"
                    style={{ color:'var(--text-secondary)' }}>
              <Bell size={20} />
            </button>

            {/* User dropdown */}
            <div className="relative" ref={dropRef}>
              <button onClick={() => setDropdown(!dropdown)}
                className="flex items-center gap-2 px-2 py-1 rounded hover-surface transition-colors"
                style={{ border:'1px solid transparent' }}>
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-black"
                     style={{ background:'var(--orange)' }}>
                  {user.username[0].toUpperCase()}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-xs font-bold leading-none mb-0.5" style={{ color:'var(--text-primary)' }}>
                    {user.username}
                  </p>
                  <p className="text-[10px]" style={{ color:'var(--text-muted)' }}>Karma: 1,024</p>
                </div>
                <ChevronDown size={12} className={`transition-transform ${dropdown?'rotate-180':''}`}
                             style={{ color:'var(--text-muted)' }} />
              </button>

              {dropdown && (
                <div className="absolute right-0 top-full mt-1 w-56 rounded animate-scale-in overflow-hidden z-50"
                     style={{ background:'var(--surface)', border:'1px solid var(--border)', boxShadow:'0 4px 24px rgba(0,0,0,0.4)' }}>
                  <div className="px-4 py-3" style={{ borderBottom:'1px solid var(--border)' }}>
                    <p className="text-sm font-bold" style={{ color:'var(--text-primary)' }}>u/{user.username}</p>
                    <p className="text-xs mt-0.5" style={{ color:'var(--text-muted)' }}>{user.email}</p>
                  </div>
                  <div className="py-1">
                    <Link href={`/user/${user.username}`} onClick={() => setDropdown(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm hover-surface transition-colors"
                      style={{ color:'var(--text-secondary)' }}>
                      <User size={16} /> Profile
                    </Link>
                    <Link href="/communities" onClick={() => setDropdown(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm hover-surface transition-colors"
                      style={{ color:'var(--text-secondary)' }}>
                      <Layers size={16} /> Communities
                    </Link>
                    <div style={{ borderTop:'1px solid var(--border)', margin:'4px 0' }} />
                    <button onClick={() => { logout(); setDropdown(false); router.push('/'); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors"
                      style={{ color:'#FF585B' }}
                      onMouseEnter={e => e.currentTarget.style.background='rgba(255,88,91,0.08)'}
                      onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                      <LogOut size={16} /> Log Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link href="/login"  className="outline-btn py-1 px-4 text-sm">Log In</Link>
            <Link href="/signup" className="btn-primary py-1 px-4 text-sm">Sign Up</Link>
          </div>
        )}
      </div>
    </nav>
  );
}