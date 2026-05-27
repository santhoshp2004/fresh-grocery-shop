import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
});

// Request interceptor — attach token from sessionStorage (per browser window)
api.interceptors.request.use(
  (config) => {
    const token =
      sessionStorage.getItem('token') ||
      sessionStorage.getItem('dp_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!navigator.onLine) {
      toast.error('No internet connection. Please check your network.');
      return Promise.reject(error);
    }
    if (error.response?.status === 401) {
      // Clear all tokens from sessionStorage
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
      sessionStorage.removeItem('dp_token');
      sessionStorage.removeItem('dp_user');
      const path = window.location.pathname;
      if (path.startsWith('/delivery-partner')) {
        window.location.href = '/delivery-partner/login';
      } else if (path.startsWith('/admin')) {
        window.location.href = '/admin/login';
      } else if (path !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ── User Auth ──
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data)
};

// ── Delivery Partner Auth ──
export const dpAuthAPI = {
  register: (data) => {
    const token = sessionStorage.getItem('dp_token');
    return api.post('/delivery-partner/register', data, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
  },
  login: (data) => api.post('/delivery-partner/login', data),
  getProfile: () => {
    const token = sessionStorage.getItem('dp_token');
    return api.get('/delivery-partner/profile', { headers: { Authorization: `Bearer ${token}` } });
  },
  updateProfile: (data) => {
    const token = sessionStorage.getItem('dp_token');
    return api.put('/delivery-partner/profile', data, { headers: { Authorization: `Bearer ${token}` } });
  },
  toggleAvailability: () => {
    const token = sessionStorage.getItem('dp_token');
    return api.put('/delivery-partner/availability', {}, { headers: { Authorization: `Bearer ${token}` } });
  },
  getAvailableOrders: () => {
    const token = sessionStorage.getItem('dp_token');
    return api.get('/delivery-partner/orders/available', { headers: { Authorization: `Bearer ${token}` } });
  },
  acceptOrder: (id) => {
    const token = sessionStorage.getItem('dp_token');
    return api.put(`/delivery-partner/orders/${id}/accept`, {}, { headers: { Authorization: `Bearer ${token}` } });
  },
  updateStatus: (id, data) => {
    const token = sessionStorage.getItem('dp_token');
    return api.put(`/delivery-partner/orders/${id}/status`, data, { headers: { Authorization: `Bearer ${token}` } });
  },
  getMyDeliveries: (params) => {
    const token = sessionStorage.getItem('dp_token');
    return api.get('/delivery-partner/my-deliveries', { params, headers: { Authorization: `Bearer ${token}` } });
  },
  getEarnings: () => {
    const token = sessionStorage.getItem('dp_token');
    return api.get('/delivery-partner/earnings', { headers: { Authorization: `Bearer ${token}` } });
  }
};

// ── Products ──
export const productAPI = {
  getAll: (params) => api.get('/products', { params }),
  getOne: (id) => api.get(`/products/${id}`),
  getFeatured: () => api.get('/products/featured'),
  create: (data) => api.post('/products', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, data) => api.put(`/products/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/products/${id}`),
  addReview: (id, data) => api.post(`/products/${id}/reviews`, data)
};

// ── Cart ──
export const cartAPI = {
  get: () => api.get('/cart'),
  add: (data) => api.post('/cart', data),
  update: (productId, data) => api.put(`/cart/${productId}`, data),
  remove: (productId) => api.delete(`/cart/${productId}`),
  clear: () => api.delete('/cart/clear')
};

// ── Wishlist ──
export const wishlistAPI = {
  get: () => api.get('/wishlist'),
  toggle: (productId) => api.post(`/wishlist/${productId}`),
  remove: (productId) => api.delete(`/wishlist/${productId}`)
};

// ── Orders ──
export const orderAPI = {
  create: (data) => api.post('/orders', data),
  getAll: (params) => api.get('/orders', { params }),
  getOne: (id) => api.get(`/orders/${id}`),
  cancel: (id, data) => api.put(`/orders/${id}/cancel`, data),
  adminGetAll: (params) => api.get('/orders/admin/all', { params }),
  adminUpdate: (id, data) => api.put(`/orders/${id}`, data)
};

// ── Payments ──
export const paymentAPI = {
  createOrder: (data) => api.post('/payments/create-order', data),
  verify: (data) => api.post('/payments/verify', data),
  getDetails: (orderId) => api.get(`/payments/${orderId}`)
};

// ── Delivery (radius check) ──
export const deliveryAPI = {
  check: (data) => api.post('/delivery/check', data),
  getShopInfo: () => api.get('/delivery/shop-info')
};

// ── Coupons ──
export const couponAPI = {
  validate: (data) => api.post('/coupons/validate', data),
  getAll: () => api.get('/coupons'),
  create: (data) => api.post('/coupons', data),
  update: (id, data) => api.put(`/coupons/${id}`, data),
  delete: (id) => api.delete(`/coupons/${id}`)
};

// ── Addresses ──
export const addressAPI = {
  getAll: () => api.get('/addresses'),
  create: (data) => api.post('/addresses', data),
  update: (id, data) => api.put(`/addresses/${id}`, data),
  delete: (id) => api.delete(`/addresses/${id}`)
};

// ── Notifications ──
export const notificationAPI = {
  getAll: () => api.get('/notifications'),
  readAll: () => api.put('/notifications/read-all'),
  readOne: (id) => api.put(`/notifications/${id}/read`)
};

// ── Admin ──
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getAnalytics: (params) => api.get('/admin/analytics', { params }),
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleUser: (id) => api.put(`/admin/users/${id}/toggle`),
  getDeliveryPartners: (params) => api.get('/admin/delivery-partners', { params }),
  updateDPStatus: (id, data) => api.put(`/admin/delivery-partners/${id}/status`, data),
  giveTip: (data) => api.post('/admin/delivery-partners/tip', data),
  getAssignments: (params) => api.get('/admin/assignments', { params }),
  assignOrder: (data) => api.post('/admin/assignments/assign', data)
};

export default api;
