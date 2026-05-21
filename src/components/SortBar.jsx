'use client';

import { Flame, Clock, ArrowUp, TrendingUp } from 'lucide-react';

const SORTS = [
  { value: 'top', label: 'Hot',    Icon: Flame },
  { value: 'new', label: 'New',    Icon: Clock },
  { value: 'top', label: 'Top',    Icon: ArrowUp },
  { value: 'new', label: 'Rising', Icon: TrendingUp },
];

export default function SortBar({ sort, onSortChange }) {
  return (
    <div style={{ marginBottom: '12px', borderRadius: '4px', overflow: 'hidden', background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', padding: '0 8px', borderBottom: '1px solid var(--border)' }}>
        {SORTS.map(({ value, label, Icon }, i) => {
          const active = sort === value && (label === 'Hot' || label === 'New') ? true
            : sort === value ? true : false;
          const isActive = (sort === 'top' && (label === 'Hot' || label === 'Top'))
            || (sort === 'new' && (label === 'New' || label === 'Rising'));
          return (
            <button key={i} onClick={() => onSortChange(value)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '6px',
                padding: '10px 16px', fontSize: '14px', fontWeight: 700,
                borderBottom: `2px solid ${isActive ? 'var(--orange)' : 'transparent'}`,
                borderTop: 'none', borderLeft: 'none', borderRight: 'none',
                color: isActive ? 'var(--orange)' : 'var(--text-muted)',
                background: 'transparent', cursor: 'pointer',
                marginBottom: '-1px', transition: 'color 0.1s',
              }}
              onMouseEnter={e => !isActive && (e.currentTarget.style.color = 'var(--text-primary)')}
              onMouseLeave={e => !isActive && (e.currentTarget.style.color = 'var(--text-muted)')}
            >
              <Icon size={15} /> {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}