import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('qc_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('qc_token')) {
      const path = window.location.pathname;
      if (path !== '/login' && path !== '/signup') {
        localStorage.removeItem('qc_token');
        localStorage.removeItem('qc_user');
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

export const userAPI = {
  updateProfile: (data) => api.put('/users/profile', data),
  addAddress: (data) => api.post('/users/addresses', data),
  removeAddress: (id) => api.delete(`/users/addresses/${id}`),
};

export const vendorAPI = {
  getAll: (params) => api.get('/vendors', { params }),
  getFilters: () => api.get('/vendors/filters'),
  getById: (id) => api.get(`/vendors/${id}`),
  getMyProfile: () => api.get('/vendors/me'),
  updateMyProfile: (data) => api.put('/vendors/me', data),
};

export const itemAPI = {
  getByVendor: (vendorId) => api.get(`/items/vendor/${vendorId}`),
  getMyItems: () => api.get('/items/my'),
  create: (data) => api.post('/items', data),
  update: (id, data) => api.put(`/items/${id}`, data),
  remove: (id) => api.delete(`/items/${id}`),
};

export const orderAPI = {
  create: (data) => api.post('/orders', data),
  getMyOrders: () => api.get('/orders/my'),
  cancelMyOrder: (id) => api.patch(`/orders/${id}/cancel`),
  getVendorOrders: () => api.get('/orders/vendor'),
  updateStatus: (id, data) => api.patch(`/orders/${id}/status`, data),
};

export const reviewAPI = {
  create: (data) => api.post('/reviews', data),
  getByVendor: (vendorId) => api.get(`/reviews/vendor/${vendorId}`),
};

export const adminAPI = {
  getAnalytics: () => api.get('/admin/analytics'),
  getVendors: (params) => api.get('/admin/vendors', { params }),
  toggleVendorVerify: (id) => api.patch(`/admin/vendors/${id}/verify`),
  getCustomers: () => api.get('/admin/customers'),
  toggleUserActive: (userId) => api.patch(`/admin/users/${userId}/toggle-active`),
  getOrders: (params) => api.get('/admin/orders', { params }),
};

export default api;
