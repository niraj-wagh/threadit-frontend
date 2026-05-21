const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const getToken = () => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
};

const apiFetch = async (path, options = {}) => {
  const token = getToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    const error = new Error(data.error || data.errors?.[0]?.msg || 'Request failed');
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
};

export const api = {
  // Auth
  signup: (data) => apiFetch('/auth/signup', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => apiFetch('/auth/me'),

  // Communities
  getCommunities: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiFetch(`/communities${query ? `?${query}` : ''}`);
  },
  getCommunity: (slug) => apiFetch(`/communities/${slug}`),
  createCommunity: (data) => apiFetch('/communities', { method: 'POST', body: JSON.stringify(data) }),
  joinCommunity: (slug) => apiFetch(`/communities/${slug}/join`, { method: 'POST' }),

  // Posts
  getPosts: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiFetch(`/posts${query ? `?${query}` : ''}`);
  },
  getPost: (id) => apiFetch(`/posts/${id}`),
  createPost: (data) => apiFetch('/posts', { method: 'POST', body: JSON.stringify(data) }),
  deletePost: (id) => apiFetch(`/posts/${id}`, { method: 'DELETE' }),

  // Comments
  getComments: (postId) => apiFetch(`/comments?postId=${postId}`),
  createComment: (data) => apiFetch('/comments', { method: 'POST', body: JSON.stringify(data) }),
  deleteComment: (id) => apiFetch(`/comments/${id}`, { method: 'DELETE' }),

  // Votes
  vote: (data) => apiFetch('/votes', { method: 'POST', body: JSON.stringify(data) }),

  // Users
  getUser: (username) => apiFetch(`/users/${username}`),
};
