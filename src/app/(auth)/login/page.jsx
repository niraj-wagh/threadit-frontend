'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Eye, EyeOff, Flame, Loader2 } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

function OAuthButton({ provider, label, icon }) {
  const handleClick = () => {
    // Direct redirect — no fetch needed, avoids CORS
    window.location.href = `${API_URL}/auth/${provider}`;
  };

  return (
    <button onClick={handleClick} style={{
      width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
      gap: '12px', padding: '10px 16px', borderRadius: '20px', fontWeight: 700,
      fontSize: '14px', cursor: 'pointer', transition: 'background 0.1s',
      border: '1px solid var(--border)', color: 'var(--text-primary)',
      background: 'transparent',
    }}
    onMouseEnter={e => e.currentTarget.style.background = 'var(--hover)'}
    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      {icon}
      {label}
    </button>
  );
}

export default function LoginPage() {
  const { login } = useAuth();
  const router    = useRouter();
  const [form,     setForm]     = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(form.email, form.password);
      router.push('/');
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg)' }}>

      {/* Left decorative panel */}
      <div style={{
        width: '312px', flexShrink: 0, padding: '40px',
        background: 'linear-gradient(160deg,#FF4500 0%,#FF6534 40%,#FF8717 100%)',
        display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      }} className="hidden lg:flex">
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
          <Flame size={28} color="#fff" />
          <span style={{ color: '#fff', fontWeight: 900, fontSize: '20px' }}>threadit</span>
        </Link>
        <div>
          <blockquote style={{ color: '#fff', fontSize: '20px', fontWeight: 700, lineHeight: 1.3, marginBottom: '12px' }}>
            "The front page of the internet — your version."
          </blockquote>
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '14px' }}>
            Join millions sharing ideas, links and opinions.
          </p>
        </div>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '12px' }}>© 2024 Threadit Inc.</p>
      </div>

      {/* Right form panel */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px' }}>
        <div style={{ width: '100%', maxWidth: '380px' }}>

          {/* Mobile logo */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }} className="lg:hidden">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--orange)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Flame size={22} color="#fff" />
              </div>
              <span style={{ fontWeight: 900, fontSize: '20px', color: 'var(--text-primary)' }}>
                thread<span style={{ color: 'var(--orange)' }}>it</span>
              </span>
            </div>
          </div>

          <h1 style={{ fontSize: '24px', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '4px' }}>Log In</h1>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
            By continuing, you agree to our{' '}
            <a href="#" style={{ textDecoration: 'underline', color: 'inherit' }}>User Agreement</a> and{' '}
            <a href="#" style={{ textDecoration: 'underline', color: 'inherit' }}>Privacy Policy</a>.
          </p>

          {/* OAuth Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
            <OAuthButton provider="google" label="Continue with Google"
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
              }
            />
            <OAuthButton provider="github" label="Continue with GitHub"
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
              }
            />
          </div>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>OR</span>
            <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
          </div>

          {/* Error */}
          {error && (
            <div style={{
              marginBottom: '16px', padding: '12px 16px', borderRadius: '4px',
              fontSize: '14px', fontWeight: 500,
              background: 'rgba(255,88,91,0.1)', border: '1px solid rgba(255,88,91,0.3)', color: '#FF585B',
            }}>
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <input type="email" value={form.email} onChange={set('email')}
              placeholder="Email" className="input-field" style={{ padding: '10px 12px' }}
              required autoComplete="email" />

            <div style={{ position: 'relative' }}>
              <input type={showPass ? 'text' : 'password'} value={form.password}
                onChange={set('password')} placeholder="Password"
                className="input-field" style={{ padding: '10px 40px 10px 12px' }}
                required autoComplete="current-password" />
              <button type="button" onClick={() => setShowPass(p => !p)}
                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <a href="#" style={{ fontSize: '13px', fontWeight: 700, color: 'var(--blue)', textDecoration: 'none' }}
               onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
               onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}>
              Forgot password?
            </a>

            <button type="submit" disabled={loading}
              className="btn-primary" style={{ padding: '10px', fontSize: '15px' }}>
              {loading ? <><Loader2 size={16} className="animate-spin" /> Logging in…</> : 'Log In'}
            </button>
          </form>

          <p style={{ fontSize: '14px', marginTop: '20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            New to Threadit?{' '}
            <Link href="/signup" style={{ fontWeight: 700, color: 'var(--blue)', textDecoration: 'none' }}
              onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}>
              Sign Up
            </Link>
          </p>

          <div style={{
            marginTop: '20px', padding: '12px', borderRadius: '4px', fontSize: '13px',
            background: 'var(--hover)', border: '1px solid var(--border)', color: 'var(--text-secondary)',
          }}>
            <strong style={{ color: 'var(--text-primary)' }}>Demo:</strong>{' '}
            alice@example.com / password123
          </div>
        </div>
      </div>
    </div>
  );
}