
import axios from 'axios';

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`,
});

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kk_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle errors
export const errMsg = (err) =>
  err?.response?.data?.message ||
  (err?.code === 'ERR_NETWORK'
    ? 'Cannot reach the server. Is the API running?'
    : err?.message) ||
  'Something went wrong';

export default api;
