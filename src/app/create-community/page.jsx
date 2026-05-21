'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Layers, Loader, AlertCircle } from 'lucide-react';

export default function CreateCommunityPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <AlertCircle size={48} className="mx-auto text-text-muted mb-4 opacity-50" />
        <h2 className="font-semibold text-text-primary mb-2">Login Required</h2>
        <p className="text-sm text-text-muted mb-4">You need to be logged in to create a community.</p>
        <Link href="/login" className="btn-primary">Sign In</Link>
      </div>
    );
  }

  const nameValid = form.name.length >= 3 && form.name.length <= 21 && /^[a-zA-Z0-9_]+$/.test(form.name);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nameValid) return;
    setError('');
    setLoading(true);
    try {
      const { community } = await api.createCommunity(form);
      router.push(`/r/${community.slug}`);
    } catch (err) {
      setError(err.message || 'Failed to create community');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
          <Layers size={22} className="text-brand-orange" />
          Create a Community
        </h1>
        <p className="text-sm text-text-muted mt-1">Build your corner of Threadit</p>
      </div>

      <div className="card p-6">
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
            <AlertCircle size={15} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-text-primary mb-1">
              Community Name <span className="text-brand-orange">*</span>
            </label>
            <p className="text-xs text-text-muted mb-2">
              Community names including capitalization cannot be changed.
            </p>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-sm">r/</span>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value.replace(/\s/g, '_') }))}
                placeholder="community_name"
                className="input-field pl-8"
                maxLength={21}
                required
              />
            </div>
            <div className="flex items-center justify-between mt-1.5">
              <div className="space-y-1">
                {form.name && !nameValid && (
                  <p className="text-xs text-red-400">
                    {form.name.length < 3 ? 'Too short (min 3)' :
                     form.name.length > 21 ? 'Too long (max 21)' :
                     'Only letters, numbers, underscores allowed'}
                  </p>
                )}
              </div>
              <span className="text-xs text-text-muted">
                {form.name.length}/21
              </span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-text-primary mb-1">
              Description <span className="text-text-muted font-normal">(optional)</span>
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Describe your community..."
              rows={4}
              maxLength={500}
              className="textarea-field"
            />
            <div className="flex justify-end mt-1">
              <span className="text-xs text-text-muted">{form.description.length}/500</span>
            </div>
          </div>

          {/* Preview */}
          {form.name && (
            <div className="p-3 rounded-lg bg-dark-bg border border-dark-border animate-fade-in">
              <p className="text-xs text-text-muted mb-1">Preview:</p>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-brand-orange flex items-center justify-center text-white font-bold text-sm">
                  {form.name[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-text-primary">r/{form.name}</p>
                  <p className="text-xs text-text-muted">0 members</p>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Link href="/communities" className="btn-secondary flex-1 text-center">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading || !nameValid}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {loading ? (
                <><Loader size={15} className="animate-spin" /> Creating...</>
              ) : (
                'Create Community'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
