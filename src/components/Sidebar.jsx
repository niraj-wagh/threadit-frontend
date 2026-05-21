'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import {
  Home, TrendingUp, Globe, Compass, Plus,
  ChevronDown, ChevronUp, Gamepad2, Users
} from 'lucide-react';

const NAV = [
  { icon: Home,       label: 'Home',    href: '/' },
  { icon: TrendingUp, label: 'Popular', href: '/popular' },
  { icon: Globe,      label: 'All',     href: '/all' },
  { icon: Compass,    label: 'Explore', href: '/communities' },
];

const GAMES = [
  { label: 'Daily Trivia', icon: '🎯', color: '#FF4500' },
  { label: 'Word Hunt',    icon: '🔤', color: '#0079D3', isNew: true },
  { label: 'Pixel Draw',   icon: '🎨', color: '#7193FF' },
  { label: 'MiniQuiz',     icon: '❓', color: '#46D160' },
];

const PALETTE = ['#FF4500','#0079D3','#7193FF','#46D160','#FFB000','#FF585B'];

function Divider() {
  return <div style={{ margin: '4px 8px', borderTop: '1px solid var(--border)' }} />;
}

function SectionHeader({ label, open, onToggle }) {
  return (
    <button onClick={onToggle} style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      width: '100%', padding: '6px 8px', background: 'none', border: 'none', cursor: 'pointer',
    }}>
      <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
        {label}
      </span>
      {open
        ? <ChevronUp  size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
        : <ChevronDown size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />}
    </button>
  );
}

function NavItem({ href, icon, label, active }) {
  return (
    <Link href={href} style={{
      display: 'flex', alignItems: 'center', gap: '10px', padding: '8px',
      borderRadius: '4px', fontSize: '14px', fontWeight: active ? 700 : 500,
      color: 'var(--text-primary)', textDecoration: 'none',
      background: active ? 'var(--hover)' : 'transparent', transition: 'background 0.1s',
    }}
    onMouseEnter={e => !active && (e.currentTarget.style.background = 'var(--hover)')}
    onMouseLeave={e => !active && (e.currentTarget.style.background = 'transparent')}
    >
      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '20px', height: '20px', flexShrink: 0 }}>
        {icon}
      </span>
      <span>{label}</span>
    </Link>
  );
}

function GameItem({ icon, label, color, isNew }) {
  return (
    <button style={{
      display: 'flex', alignItems: 'center', gap: '10px', padding: '8px',
      borderRadius: '4px', fontSize: '14px', fontWeight: 500, width: '100%',
      color: 'var(--text-primary)', background: 'transparent', border: 'none',
      cursor: 'pointer', textAlign: 'left', transition: 'background 0.1s',
    }}
    onMouseEnter={e => e.currentTarget.style.background = 'var(--hover)'}
    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <span style={{
        width: '24px', height: '24px', borderRadius: '6px', background: color,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '13px', flexShrink: 0,
      }}>
        {icon}
      </span>
      <span style={{ flex: 1 }}>{label}</span>
      {isNew && (
        <span style={{
          fontSize: '9px', fontWeight: 900, padding: '2px 5px',
          borderRadius: '20px', background: '#46D160', color: '#fff', flexShrink: 0,
        }}>NEW</span>
      )}
    </button>
  );
}

function CommunityItem({ community, active }) {
  const color = PALETTE[community.name.charCodeAt(0) % PALETTE.length];
  return (
    <Link href={`/r/${community.slug}`} style={{
      display: 'flex', alignItems: 'center', gap: '10px', padding: '8px',
      borderRadius: '4px', fontSize: '14px', fontWeight: active ? 700 : 500,
      color: 'var(--text-primary)', textDecoration: 'none',
      background: active ? 'var(--hover)' : 'transparent', transition: 'background 0.1s',
    }}
    onMouseEnter={e => e.currentTarget.style.background = 'var(--hover)'}
    onMouseLeave={e => !active && (e.currentTarget.style.background = 'transparent')}
    >
      <span style={{
        width: '20px', height: '20px', borderRadius: '50%', background: color,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '10px', fontWeight: 900, color: '#fff', flexShrink: 0,
      }}>
        {community.name[0].toUpperCase()}
      </span>
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        r/{community.name}
      </span>
    </Link>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  // ALL hooks before any conditional return
  const [communities,     setCommunities]     = useState([]);
  const [showCommunities, setShowCommunities] = useState(true);
  const [showGames,       setShowGames]       = useState(true);
  const [showFeeds,       setShowFeeds]       = useState(true);

  useEffect(() => {
    api.getCommunities({ limit: 8 })
      .then(({ communities }) => setCommunities(communities))
      .catch(() => {});
  }, []);

  const isAuthPage = pathname === '/login' || pathname === '/signup';
  if (isAuthPage) return null;

  return (
    <aside style={{
      width: '270px', flexShrink: 0,
      height: 'calc(100vh - 48px)', position: 'sticky', top: '48px',
      overflowY: 'auto', overflowX: 'hidden',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      paddingTop: '8px', paddingBottom: '8px',
    }}
    className="hidden lg:flex"
    >
      {/* Main Nav */}
      <div style={{ padding: '0 8px 4px' }}>
        {NAV.map(({ icon: Icon, label, href }) => {
          const active = href === '/' ? pathname === '/' : pathname?.startsWith(href);
          return (
            <NavItem key={href} href={href} active={active} label={label}
              icon={<Icon size={18} style={{ color: active ? 'var(--orange)' : 'var(--text-secondary)' }} />}
            />
          );
        })}
      </div>

      <Divider />

      {/* Custom Feeds */}
      <div style={{ padding: '0 8px 4px' }}>
        <SectionHeader label="Custom Feeds" open={showFeeds} onToggle={() => setShowFeeds(p => !p)} />
        {showFeeds && (
          <>
            <NavItem href="/submit"           label="Create a post"    active={false}
              icon={<Plus  size={18} style={{ color: 'var(--text-secondary)' }} />} />
            <NavItem href="/create-community" label="Start a community" active={false}
              icon={<Users size={18} style={{ color: 'var(--text-secondary)' }} />} />
          </>
        )}
      </div>

      <Divider />

      {/* Games */}
      <div style={{ padding: '0 8px 4px' }}>
        <SectionHeader label="Games on Threadit" open={showGames} onToggle={() => setShowGames(p => !p)} />
        {showGames && (
          <>
            {GAMES.map(g => <GameItem key={g.label} {...g} />)}
            <button style={{
              display: 'flex', alignItems: 'center', gap: '10px', padding: '8px',
              borderRadius: '4px', fontSize: '14px', fontWeight: 500, width: '100%',
              color: 'var(--text-primary)', background: 'transparent', border: 'none',
              cursor: 'pointer', textAlign: 'left', transition: 'background 0.1s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--hover)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <Gamepad2 size={18} style={{ color: 'var(--text-secondary)', flexShrink: 0 }} />
              Discover More
            </button>
          </>
        )}
      </div>

      <Divider />

      {/* Communities */}
      <div style={{ padding: '0 8px 4px' }}>
        <SectionHeader
          label={user ? 'Your Communities' : 'Top Communities'}
          open={showCommunities}
          onToggle={() => setShowCommunities(p => !p)}
        />
        {showCommunities && (
          <>
            {user && (
              <NavItem href="/create-community" label="Create a community" active={false}
                icon={<Plus size={18} style={{ color: 'var(--text-secondary)' }} />} />
            )}
            {communities.map(c => (
              <CommunityItem key={c.id} community={c} active={pathname === `/r/${c.slug}`} />
            ))}
            <NavItem href="/communities" label="Browse all" active={false}
              icon={<Compass size={18} style={{ color: 'var(--text-secondary)' }} />} />
          </>
        )}
      </div>

      <Divider />

      {/* Footer */}
      <div style={{ padding: '8px 16px', marginTop: 'auto' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 8px' }}>
          {['Help','About','Careers','Press','Blog','Terms','Privacy'].map(l => (
            <a key={l} href="#"
              style={{ fontSize: '11px', color: 'var(--text-muted)', textDecoration: 'none' }}
              onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}
            >{l}</a>
          ))}
        </div>
        <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px' }}>
          Threadit Inc © 2024. All rights reserved.
        </p>
      </div>
    </aside>
  );
}