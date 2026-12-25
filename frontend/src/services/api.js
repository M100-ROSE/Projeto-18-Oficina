import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const loginRequest = async (email, password) => {
  const { data } = await api.post('/api/auth/login', { email, password });
  return data;
};

export function errorMessage(err) {
  if (err && err.response && err.response.data) {
    return err.response.data.error || err.response.data.message || 'Erro na requisição';
  }
  return (err && err.message) || 'Erro inesperado';
}

export default api;
