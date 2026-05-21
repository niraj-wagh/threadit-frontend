'use client';

export default function PostSkeleton() {
  return (
    <div style={{
      display: 'flex', background: 'var(--surface)',
      border: '1px solid var(--border)', borderRadius: '4px', overflow: 'hidden',
    }}>
      {/* Vote rail */}
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: '6px', padding: '12px 8px', width: '40px', flexShrink: 0,
        background: 'var(--surface2)',
      }}>
        <div className="skeleton" style={{ width: '20px', height: '20px', borderRadius: '4px' }} />
        <div className="skeleton" style={{ width: '24px', height: '12px' }} />
        <div className="skeleton" style={{ width: '20px', height: '20px', borderRadius: '4px' }} />
      </div>
      {/* Content */}
      <div style={{ flex: 1, padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <div className="skeleton" style={{ height: '12px', width: '80px', borderRadius: '20px' }} />
          <div className="skeleton" style={{ height: '12px', width: '60px', borderRadius: '20px' }} />
          <div className="skeleton" style={{ height: '12px', width: '70px', borderRadius: '20px' }} />
        </div>
        <div className="skeleton" style={{ height: '18px', width: '75%' }} />
        <div className="skeleton" style={{ height: '14px', width: '100%' }} />
        <div className="skeleton" style={{ height: '14px', width: '60%' }} />
        <div style={{ display: 'flex', gap: '8px', paddingTop: '4px' }}>
          <div className="skeleton" style={{ height: '28px', width: '90px', borderRadius: '4px' }} />
          <div className="skeleton" style={{ height: '28px', width: '70px', borderRadius: '4px' }} />
          <div className="skeleton" style={{ height: '28px', width: '60px', borderRadius: '4px' }} />
        </div>
      </div>
    </div>
  );
}

export function CommunitySkeleton() {
  return (
    <div style={{
      padding: '16px', borderRadius: '4px',
      background: 'var(--surface)', border: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', gap: '12px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div className="skeleton" style={{ width: '40px', height: '40px', borderRadius: '50%', flexShrink: 0 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
          <div className="skeleton" style={{ height: '14px', width: '110px' }} />
          <div className="skeleton" style={{ height: '12px', width: '80px' }} />
        </div>
      </div>
      <div className="skeleton" style={{ height: '12px', width: '100%' }} />
      <div className="skeleton" style={{ height: '12px', width: '70%' }} />
      <div className="skeleton" style={{ height: '32px', width: '100%', borderRadius: '20px' }} />
    </div>
  );
}