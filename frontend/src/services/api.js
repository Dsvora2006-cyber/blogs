import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Helper to extract a user-friendly error message from Axios responses
export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please check that the backend server is running.';
  }
  if (error.message === 'Network Error') {
    return 'Unable to reach the server. Make sure the backend API is running on port 5000.';
  }
  return fallback;
};

// GET /api/posts (optional title search query)
export const fetchPosts = async (search = '') => {
  const params = search.trim() ? { search: search.trim() } : {};
  const response = await api.get('/posts', { params });
  return response.data;
};

// GET /api/posts/:id
export const fetchPostById = async (id) => {
  const response = await api.get(`/posts/${id}`);
  return response.data;
};

// POST /api/posts
export const createPost = async (postData) => {
  const response = await api.post('/posts', postData);
  return response.data;
};

// PUT /api/posts/:id
export const updatePost = async (id, postData) => {
  const response = await api.put(`/posts/${id}`, postData);
  return response.data;
};

// DELETE /api/posts/:id
export const deletePost = async (id) => {
  const response = await api.delete(`/posts/${id}`);
  return response.data;
};

// PATCH /api/posts/:id/like
export const likePost = async (id) => {
  const response = await api.patch(`/posts/${id}/like`);
  return response.data;
};

export default api;
