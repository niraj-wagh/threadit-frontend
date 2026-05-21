'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Users, FileText, Check } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

const PALETTE = ['#FF4500','#0079D3','#7193FF','#46D160','#FFB000','#FF585B'];

export default function CommunityCard({ community }) {
  const { user }  = useAuth();
  const router    = useRouter();
  const [isMember,    setIsMember]    = useState(community.isMember || false);
  const [memberCount, setMemberCount] = useState(community._count?.members ?? 0);
  const [joining,     setJoining]     = useState(false);

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!user) { router.push('/login'); return; }
    setJoining(true);
    try {
      const { joined } = await api.joinCommunity(community.slug);
      setIsMember(joined);
      setMemberCount(prev => joined ? prev + 1 : prev - 1);
    } catch (err) { alert(err.message); }
    finally { setJoining(false); }
  };

  const color = PALETTE[community.name.charCodeAt(0) % PALETTE.length];

  return (
    <Link href={`/r/${community.slug}`} style={{ textDecoration: 'none', display: 'block' }}>
      <div style={{
        padding: '16px', borderRadius: '4px',
        background: 'var(--surface)', border: '1px solid var(--border)',
        transition: 'border-color 0.1s', cursor: 'pointer',
      }}
      onMouseEnter={e => e.currentTarget.style.borderColor = '#818384'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          {community.icon ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={community.icon} alt={community.name}
              style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
          ) : (
            <div style={{
              width: '40px', height: '40px', borderRadius: '50%', background: color,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontWeight: 900, fontSize: '16px', flexShrink: 0,
            }}>
              {community.name[0].toUpperCase()}
            </div>
          )}
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              r/{community.name}
            </p>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              by u/{community.creator?.username}
            </p>
          </div>
        </div>

        {/* Description */}
        {community.description && (
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '12px',
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {community.description}
          </p>
        )}

        {/* Stats */}
        <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--text-muted)' }}>
            <Users size={11} /> {memberCount.toLocaleString()} members
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--text-muted)' }}>
            <FileText size={11} /> {community._count?.posts ?? 0} posts
          </span>
        </div>

        {/* Join button */}
        <button onClick={handleJoin} disabled={joining}
          style={{
            width: '100%', padding: '6px', borderRadius: '20px', fontSize: '13px',
            fontWeight: 700, cursor: joining ? 'not-allowed' : 'pointer', transition: 'all 0.1s',
            background: isMember ? 'transparent' : 'var(--orange)',
            color: isMember ? 'var(--text-secondary)' : '#fff',
            border: isMember ? '1.5px solid var(--border)' : '1.5px solid var(--orange)',
          }}>
          {isMember ? (
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
              <Check size={12} /> Joined
            </span>
          ) : joining ? 'Joining…' : 'Join'}
        </button>
      </div>
    </Link>
  );
}