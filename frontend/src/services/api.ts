import axios from 'axios';

// This is where you set your backend URL!
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (email: string, password: string) => 
    api.post('/auth/login', { email, password }),
  register: (userData: any) => 
    api.post('/auth/register', userData),
};

export const storesAPI = {
  getAll: () => api.get('/stores'),
  create: (storeData: any) => api.post('/stores', storeData),
  getById: (id: number) => api.get(`/stores/${id}`),
};

export const ratingsAPI = {
  create: (ratingData: any) => axios.post('/ratings', ratingData),
  getByStore: (storeId: number) => axios.get(`/ratings/store/${storeId}`),
  
  // Add this delete method
  delete: (ratingId: string) => axios.delete(`/ratings/${ratingId}`),
};

export const usersAPI = {
  getProfile: () => api.get('/users/me'),
  updateProfile: (userData: any) => api.patch('/users/profile', userData),
};

export const adminAPI = {
  getUsers: () => api.get('/users'),
  getStores: () => api.get('/stores'),
  createStore: (storeData: any) => api.post('/stores', storeData),
};

export default api;