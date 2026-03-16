import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add timestamp to prevent caching
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now(),
      };
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle token expiration
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Try to refresh token or redirect to login
        localStorage.removeItem('token');
        window.location.href = '/login';
        return Promise.reject(error);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }

    // Handle network errors
    if (!error.response) {
      console.error('Network error:', error);
      return Promise.reject({
        response: {
          data: {
            error: 'Network error. Please check your connection.'
          }
        }
      });
    }

    return Promise.reject(error);
  }
);

// API endpoints
export const authAPI = {
  sendOTP: (phone) => api.post('/auth/send-otp', { phone }),
  verifyOTP: (data) => api.post('/auth/verify-otp', data),
  googleLogin: (data) => api.post('/auth/google', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
};

export const userAPI = {
  updateProfile: (data) => api.patch('/users/profile', data),
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return api.post('/users/profile/picture', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getRides: (page = 1) => api.get(`/users/rides?page=${page}`),
  getActiveRide: () => api.get('/users/rides/active'),
  addToWallet: (data) => api.post('/users/wallet/add', data),
  getWalletTransactions: () => api.get('/users/wallet/transactions'),
};

export const bikeAPI = {
  getNearby: (params) => api.get('/bikes/nearby', { params }),
  getById: (id) => api.get(`/bikes/${id}`),
  search: (query) => api.get(`/bikes/search/${query}`),
  checkAvailability: (id, date) => api.get(`/bikes/${id}/availability`, { params: { date } }),
  unlock: (qrData) => api.post('/bikes/unlock', { qrData }),
  reportIssue: (id, data) => api.post(`/bikes/${id}/report`, data),
};

export const bookingAPI = {
  create: (data) => api.post('/bookings', data),
  getMyBookings: (params) => api.get('/bookings/my-bookings', { params }),
  getById: (id) => api.get(`/bookings/${id}`),
  startRide: (id) => api.post(`/bookings/${id}/start`),
  endRide: (id, data) => api.post(`/bookings/${id}/end`, data),
  updateLocation: (id, data) => api.post(`/bookings/${id}/location`, data),
  cancel: (id) => api.post(`/bookings/${id}/cancel`),
  rate: (id, data) => api.post(`/bookings/${id}/rate`, data),
};

export const paymentAPI = {
  createOrder: (data) => api.post('/payments/create-order', data),
  verify: (data) => api.post('/payments/verify', data),
  wallet: (data) => api.post('/payments/wallet', data),
  upi: (data) => api.post('/payments/upi', data),
  getHistory: () => api.get('/payments/history/all'),
  getById: (id) => api.get(`/payments/${id}`),
  requestRefund: (id, reason) => api.post(`/payments/${id}/refund`, { reason }),
};

export default api;