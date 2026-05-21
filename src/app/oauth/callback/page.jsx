'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Flame, Loader2, CheckCircle2, XCircle } from 'lucide-react';

export default function OAuthCallbackPage() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const { login: _login } = useAuth();

  const [status,  setStatus]  = useState('loading'); // loading | success | error
  const [message, setMessage] = useState('');

  useEffect(() => {
    const provider = searchParams.get('provider');
    const code     = searchParams.get('code');
    const error    = searchParams.get('error');

    if (error) {
      setStatus('error');
      setMessage('Authentication was cancelled or denied.');
      return;
    }

    if (!code || !provider) {
      setStatus('error');
      setMessage('Invalid callback parameters.');
      return;
    }

    setMessage(`Signing you in with ${provider === 'github' ? 'GitHub' : 'Google'}…`);

    const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

    fetch(`${API}/auth/${provider}/callback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    })
      .then(r => r.json())
      .then(data => {
        if (data.error) throw new Error(data.error);
        localStorage.setItem('token', data.token);
        setStatus('success');
        setMessage(`Welcome, u/${data.user.username}! Redirecting…`);
        // Reload to re-hydrate AuthContext
        setTimeout(() => { window.location.href = '/'; }, 1200);
      })
      .catch(err => {
        setStatus('error');
        setMessage(err.message || 'Login failed. Please try again.');
      });
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center px-4"
         style={{ background: 'var(--bg)' }}>
      <div className="text-center max-w-sm w-full">
        {/* Logo */}
        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-6"
             style={{ background: 'var(--orange)' }}>
          <Flame size={28} className="text-white" />
        </div>

        {/* Status icon */}
        <div className="mb-4">
          {status === 'loading' && (
            <Loader2 size={40} className="mx-auto animate-spin" style={{ color: 'var(--orange)' }} />
          )}
          {status === 'success' && (
            <CheckCircle2 size={40} className="mx-auto" style={{ color: '#46D160' }} />
          )}
          {status === 'error' && (
            <XCircle size={40} className="mx-auto" style={{ color: '#FF585B' }} />
          )}
        </div>

        <h2 className="text-lg font-black mb-2" style={{ color: 'var(--text-primary)' }}>
          {status === 'loading' ? 'Authenticating…'
           : status === 'success' ? 'Signed in!'
           : 'Authentication Failed'}
        </h2>

        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {message}
        </p>

        {status === 'error' && (
          <button onClick={() => router.push('/login')}
            className="btn-primary mt-6 px-6 py-2">
            Back to Login
          </button>
        )}
      </div>
    </div>
  );
}