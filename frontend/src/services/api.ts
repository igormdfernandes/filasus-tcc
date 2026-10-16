import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001/api',
});

// Interceptor para injetar o token JWT no header Authorization
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('@FilaSUS:token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
