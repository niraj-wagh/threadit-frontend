'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Eye, EyeOff, Flame, Loader2, CheckCircle2, XCircle } from 'lucide-react';

function Rule({ ok, text }) {
  return (
    <li className="flex items-center gap-1.5 text-xs"
        style={{ color: ok ? '#46D160' : 'var(--text-muted)' }}>
      {ok ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
      {text}
    </li>
  );
}

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();
  const [form, setForm]         = useState({ email: '', username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const v = {
    len:   form.username.length >= 3 && form.username.length <= 20,
    chars: /^[a-zA-Z0-9_]*$/.test(form.username) && form.username.length > 0,
    pass:  form.password.length >= 6,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email),
  };
  const canSubmit = Object.values(v).every(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError('');
    setLoading(true);
    try {
      await signup(form.email, form.username, form.password);
      router.push('/');
    } catch (err) {
      setError(err.message || 'Sign up failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg)' }}>
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-[312px] shrink-0 p-10"
           style={{ background: 'linear-gradient(160deg, #FF4500 0%, #FF6534 40%, #FF8717 100%)' }}>
        <Link href="/" className="flex items-center gap-2">
          <Flame size={28} className="text-white" />
          <span className="text-white font-black text-xl">threadit</span>
        </Link>
        <div>
          <h2 className="text-white text-2xl font-black mb-3">Join the conversation.</h2>
          <ul className="space-y-2">
            {['Share your thoughts & links', 'Create your own communities', 'Vote on what matters to you', 'Discuss with millions of people'].map(t => (
              <li key={t} className="text-orange-100 text-sm flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-orange-200 text-xs">© 2024 Threadit Inc.</p>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex lg:hidden justify-center mb-8">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full flex items-center justify-center"
                   style={{ background: 'var(--orange)' }}>
                <Flame size={22} className="text-white" />
              </div>
              <span className="font-black text-xl" style={{ color: 'var(--text-primary)' }}>
                thread<span style={{ color: 'var(--orange)' }}>it</span>
              </span>
            </div>
          </div>

          <h1 className="text-2xl font-black mb-1" style={{ color: 'var(--text-primary)' }}>Sign Up</h1>
          <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
            By continuing, you agree to our{' '}
            <a href="#" className="underline">User Agreement</a> and{' '}
            <a href="#" className="underline">Privacy Policy</a>.
          </p>

          {error && (
            <div className="mb-4 px-4 py-3 rounded text-sm font-medium animate-fade-in"
                 style={{ background: 'rgba(255,88,91,0.1)', border: '1px solid rgba(255,88,91,0.3)', color: '#FF585B' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <input type="email" value={form.email} onChange={set('email')}
                placeholder="Email" className="input-field py-2.5" required />
            </div>

            <div>
              <input type="text" value={form.username} onChange={set('username')}
                placeholder="Username" className="input-field py-2.5"
                maxLength={20} required />
              {form.username && (
                <ul className="mt-2 space-y-1 pl-1">
                  <Rule ok={v.len}   text="3–20 characters" />
                  <Rule ok={v.chars} text="Letters, numbers, underscores only" />
                </ul>
              )}
            </div>

            <div className="relative">
              <input type={showPass ? 'text' : 'password'} value={form.password}
                onChange={set('password')} placeholder="Password (min. 6 chars)"
                className="input-field py-2.5 pr-10" required />
              <button type="button" onClick={() => setShowPass(p => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                style={{ color: 'var(--text-muted)' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {form.password && (
              <ul className="space-y-1 pl-1">
                <Rule ok={v.pass} text="At least 6 characters" />
              </ul>
            )}

            {/* Password strength bar */}
            {form.password && (
              <div className="h-1 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: form.password.length >= 12 ? '100%' : form.password.length >= 8 ? '66%' : form.password.length >= 6 ? '33%' : '10%',
                    background: form.password.length >= 12 ? '#46D160' : form.password.length >= 8 ? '#FFB000' : 'var(--orange)',
                  }}
                />
              </div>
            )}

            <button type="submit" disabled={loading || !canSubmit}
              className="btn-primary w-full py-2.5 mt-2">
              {loading
                ? <><Loader2 size={16} className="animate-spin" /> Creating account...</>
                : 'Continue'}
            </button>
          </form>

          <p className="text-sm mt-5 text-center" style={{ color: 'var(--text-secondary)' }}>
            Already a Threaditor?{' '}
            <Link href="/login" className="font-bold" style={{ color: 'var(--blue)' }}>
              Log In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
