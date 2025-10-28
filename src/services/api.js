// src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
    'Accept': 'application/json'
  },
  withCredentials: false, // usamos Bearer tokens, no cookies (ajusta si usas Sanctum CSRF)
});

// Interceptor para añadir Authorization header si hay token en localStorage
api.interceptors.request.use(config => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => Promise.reject(error));

export default api;
