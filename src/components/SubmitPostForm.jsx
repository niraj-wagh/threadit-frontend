'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import {
  Type, Image, Link2, ChevronDown, Loader,
  AlertCircle, PenSquare
} from 'lucide-react';

const POST_TYPES = [
  { value: 'TEXT', label: 'Text', icon: Type },
  { value: 'IMAGE', label: 'Image', icon: Image },
  { value: 'LINK', label: 'Link', icon: Link2 },
];

export default function SubmitPostForm({ defaultCommunity = '' }) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [postType, setPostType] = useState('TEXT');
  const [form, setForm] = useState({
    title: '',
    content: '',
    imageUrl: '',
    linkUrl: '',
    communitySlug: defaultCommunity,
  });
  const [communities, setCommunities] = useState([]);
  const [communityDropOpen, setCommunityDropOpen] = useState(false);
  const [communitySearch, setCommunitySearch] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getCommunities({ limit: 50 })
      .then(({ communities }) => setCommunities(communities))
      .catch(console.error);
  }, []);

  const filteredCommunities = communities.filter(c =>
    c.slug.toLowerCase().includes(communitySearch.toLowerCase())
  );

  const selectedCommunity = communities.find(c => c.slug === form.communitySlug);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) { router.push('/login'); return; }
    if (!form.communitySlug) { setError('Please select a community'); return; }
    if (!form.title.trim()) { setError('Title is required'); return; }

    setError('');
    setSubmitting(true);
    try {
      const payload = {
        title: form.title,
        communitySlug: form.communitySlug,
        type: postType,
        ...(postType === 'TEXT' && { content: form.content }),
        ...(postType === 'IMAGE' && { imageUrl: form.imageUrl }),
        ...(postType === 'LINK' && { linkUrl: form.linkUrl, content: form.content }),
      };

      const { post } = await api.createPost(payload);
      router.push(`/post/${post.id}`);
    } catch (err) {
      setError(err.message || 'Failed to create post');
    } finally {
      setSubmitting(false);
    }
  };

  if (!authLoading && !user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <AlertCircle size={48} className="mx-auto text-text-muted mb-4 opacity-50" />
        <h2 className="font-semibold text-text-primary text-xl mb-2">Login Required</h2>
        <p className="text-sm text-text-muted mb-4">You need to be signed in to create a post.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/login" className="btn-primary">Sign In</Link>
          <Link href="/signup" className="btn-secondary">Sign Up</Link>
        </div>
      </div>
    );
  }

  const canSubmit = form.title.trim() && form.communitySlug &&
    (postType === 'TEXT' ? true :
     postType === 'IMAGE' ? form.imageUrl.trim() :
     form.linkUrl.trim());

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-text-primary mb-6 flex items-center gap-2">
        <PenSquare size={22} className="text-brand-orange" />
        Create a Post
      </h1>

      <div className="flex gap-6">
        <div className="flex-1 min-w-0 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2 animate-fade-in">
              <AlertCircle size={15} /> {error}
            </div>
          )}

          {/* Community Selector */}
          <div className="card p-4">
            <label className="block text-xs font-semibold text-text-muted uppercase tracking-wide mb-2">
              Choose a Community
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setCommunityDropOpen(!communityDropOpen)}
                className="w-full flex items-center gap-2 input-field justify-between text-left"
              >
                {selectedCommunity ? (
                  <span className="flex items-center gap-2 text-text-primary">
                    <span className="w-5 h-5 rounded-full bg-brand-orange flex items-center justify-center text-white text-[10px] font-bold">
                      {selectedCommunity.name[0].toUpperCase()}
                    </span>
                    r/{selectedCommunity.slug}
                  </span>
                ) : (
                  <span className="text-text-muted">Select a community...</span>
                )}
                <ChevronDown size={16} className={`text-text-muted transition-transform shrink-0 ${communityDropOpen ? 'rotate-180' : ''}`} />
              </button>

              {communityDropOpen && (
                <div className="absolute z-20 top-full mt-1 left-0 right-0 bg-dark-elevated border border-dark-border rounded-xl shadow-2xl animate-fade-in overflow-hidden">
                  <div className="p-2 border-b border-dark-border">
                    <input
                      type="text"
                      value={communitySearch}
                      onChange={(e) => setCommunitySearch(e.target.value)}
                      placeholder="Search communities..."
                      className="input-field py-2 text-xs"
                      autoFocus
                    />
                  </div>
                  <div className="max-h-48 overflow-y-auto py-1">
                    {filteredCommunities.length === 0 ? (
                      <p className="text-xs text-text-muted text-center py-4">No communities found</p>
                    ) : (
                      filteredCommunities.map(c => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setForm(prev => ({ ...prev, communitySlug: c.slug }));
                            setCommunityDropOpen(false);
                            setCommunitySearch('');
                          }}
                          className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-dark-hover transition-colors text-left ${
                            form.communitySlug === c.slug ? 'bg-dark-hover' : ''
                          }`}
                        >
                          <span className="w-6 h-6 rounded-full bg-brand-orange flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {c.name[0].toUpperCase()}
                          </span>
                          <div>
                            <p className="text-text-primary font-medium">r/{c.name}</p>
                            <p className="text-xs text-text-muted">{c._count?.members ?? 0} members</p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Post Type Tabs */}
          <div className="card overflow-hidden">
            <div className="flex border-b border-dark-border">
              {POST_TYPES.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setPostType(value)}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
                    postType === value
                      ? 'border-brand-blue text-brand-blue bg-brand-blue/5'
                      : 'border-transparent text-text-muted hover:text-text-primary hover:bg-dark-hover'
                  }`}
                >
                  <Icon size={15} /> {label}
                </button>
              ))}
            </div>

            <div className="p-4 space-y-4">
              {/* Title */}
              <div>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Title *"
                  maxLength={300}
                  className="input-field text-base font-medium"
                />
                <div className="flex justify-end mt-1">
                  <span className="text-xs text-text-muted">{form.title.length}/300</span>
                </div>
              </div>

              {/* Content based on type */}
              {postType === 'TEXT' && (
                <textarea
                  value={form.content}
                  onChange={(e) => setForm(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="Text (optional) — share your thoughts..."
                  rows={6}
                  className="textarea-field"
                />
              )}

              {postType === 'IMAGE' && (
                <div className="space-y-3">
                  <input
                    type="url"
                    value={form.imageUrl}
                    onChange={(e) => setForm(prev => ({ ...prev, imageUrl: e.target.value }))}
                    placeholder="Image URL (e.g. https://example.com/image.jpg)"
                    className="input-field"
                  />
                  {form.imageUrl && (
                    <div className="rounded-lg overflow-hidden bg-dark-bg border border-dark-border max-h-64">
                      <img
                        src={form.imageUrl}
                        alt="Preview"
                        className="w-full object-contain max-h-64"
                        onError={(e) => e.target.style.display = 'none'}
                      />
                    </div>
                  )}
                </div>
              )}

              {postType === 'LINK' && (
                <div className="space-y-3">
                  <input
                    type="url"
                    value={form.linkUrl}
                    onChange={(e) => setForm(prev => ({ ...prev, linkUrl: e.target.value }))}
                    placeholder="URL *"
                    className="input-field"
                  />
                  <textarea
                    value={form.content}
                    onChange={(e) => setForm(prev => ({ ...prev, content: e.target.value }))}
                    placeholder="Description (optional)"
                    rows={3}
                    className="textarea-field"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={() => router.back()}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!canSubmit || submitting}
              className="btn-primary flex items-center gap-2"
            >
              {submitting ? (
                <><Loader size={15} className="animate-spin" /> Posting...</>
              ) : (
                'Post'
              )}
            </button>
          </div>
        </div>

        {/* Sidebar tips */}
        <aside className="w-60 shrink-0 hidden lg:block">
          <div className="card p-4 space-y-3 sticky top-18">
            <h3 className="text-sm font-bold text-text-primary border-b border-dark-border pb-2">
              Posting Tips
            </h3>
            {[
              'Remember to select a relevant community',
              'Give your post a clear, descriptive title',
              'Be kind and respectful to others',
              'Check for duplicate posts before submitting',
              'Use flairs if the community supports them',
            ].map((tip, i) => (
              <p key={i} className="text-xs text-text-secondary flex gap-2 leading-relaxed">
                <span className="text-brand-orange font-bold shrink-0">{i + 1}.</span>
                {tip}
              </p>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
