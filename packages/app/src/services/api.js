import axios from 'axios';
import { Platform } from 'react-native';
import { API_BASE_URL, API_BASE_URL_ANDROID } from '../constants';

const getBaseUrl = () => {
  if (Platform.OS === 'android') {
    return API_BASE_URL_ANDROID || 'http://10.0.2.2:3000';
  }
  if (Platform.OS === 'web' || typeof window !== 'undefined') {
    if (typeof window !== 'undefined' && window.location) {
      const hostname = window.location.hostname || 'localhost';
      return `http://${hostname}:3000`;
    }
  }
  return API_BASE_URL || 'http://localhost:3000';
};

const BASE_URL = getBaseUrl();
const TOKEN_STORAGE_KEY = 'botica_auth_token';

const getTokenStorage = () => {
  if (typeof localStorage !== 'undefined') return localStorage;
  return null;
};

const storedToken = getTokenStorage()?.getItem(TOKEN_STORAGE_KEY) || null;

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach JWT token
let currentToken = storedToken;

export const setAuthToken = (token) => {
  currentToken = token;
  const storage = getTokenStorage();
  if (storage) {
    if (token) storage.setItem(TOKEN_STORAGE_KEY, token);
    else storage.removeItem(TOKEN_STORAGE_KEY);
  }
};

export const getAuthToken = () => currentToken;

api.interceptors.request.use(
  (config) => {
    if (currentToken) {
      config.headers.Authorization = `Bearer ${currentToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) setAuthToken(null);
    const customError = {
      message: error.response?.data?.message || (
        error.code === 'ERR_NETWORK'
          ? 'No se pudo conectar con el servidor. Verifique que la API esté iniciada.'
          : error.message || 'Error en el servidor'
      ),
      status: error.response?.status,
      errors: error.response?.data?.errors,
    };
    return Promise.reject(customError);
  }
);

// Auth Service
export const authService = {
  login: (credentials) => api.post('/api/auth/login', credentials).then(res => res.data),
  register: (userData) => api.post('/api/auth/register', userData).then(res => res.data),
  getProfile: () => api.get('/api/auth/me').then(res => res.data),
  updateProfile: (data) => api.put('/api/auth/profile', data).then(res => res.data),
};

// Products Service
export const productsService = {
  getAll: (params = {}) => api.get('/api/products', { params }).then(res => res.data),
  getById: (id) => api.get(`/api/products/${id}`).then(res => res.data),
  create: (product) => api.post('/api/products', product).then(res => res.data),
  update: (id, product) => api.put(`/api/products/${id}`, product).then(res => res.data),
  delete: (id) => api.delete(`/api/products/${id}`).then(res => res.data),
  getCategories: () => api.get('/api/products/categories').then(res => res.data),
  getLowStock: () => api.get('/api/products/alerts/low-stock').then(res => res.data),
};

// Suppliers Service
export const suppliersService = {
  getAll: (params = {}) => api.get('/api/suppliers', { params }).then(res => res.data),
  getById: (id) => api.get(`/api/suppliers/${id}`).then(res => res.data),
  create: (supplier) => api.post('/api/suppliers', supplier).then(res => res.data),
  update: (id, supplier) => api.put(`/api/suppliers/${id}`, supplier).then(res => res.data),
  delete: (id) => api.delete(`/api/suppliers/${id}`).then(res => res.data),
};

// Sales Service
export const salesService = {
  getAll: (params = {}) => api.get('/api/sales', { params }).then(res => res.data),
  getById: (id) => api.get(`/api/sales/${id}`).then(res => res.data),
  create: (saleData) => api.post('/api/sales', saleData).then(res => res.data),
  getSummary: () => api.get('/api/sales/summary').then(res => res.data),
};

// Recipes Service
export const recipesService = {
  getAll: (params = {}) => api.get('/api/recipes', { params }).then(res => res.data),
  getById: (id) => api.get(`/api/recipes/${id}`).then(res => res.data),
  create: (recipe) => api.post('/api/recipes', recipe).then(res => res.data),
  update: (id, recipe) => api.put(`/api/recipes/${id}`, recipe).then(res => res.data),
  dispense: (id) => api.patch(`/api/recipes/${id}/dispense`).then(res => res.data),
  delete: (id) => api.delete(`/api/recipes/${id}`).then(res => res.data),
};

// Users Service
export const usersService = {
  getAll: () => api.get('/api/users').then(res => res.data),
  getById: (id) => api.get(`/api/users/${id}`).then(res => res.data),
  update: (id, data) => api.put(`/api/users/${id}`, data).then(res => res.data),
  delete: (id) => api.delete(`/api/users/${id}`).then(res => res.data),
};

// Reports Service
export const reportsService = {
  getAnalytics: () => api.get('/api/reports/analytics').then(res => res.data),
  exportReport: (type = 'sales', format = 'csv') => {
    const path =
      format === 'excel'
        ? '/api/reports/export/excel'
        : format === 'pdf'
          ? '/api/reports/export/pdf'
          : `/api/reports/export/csv?type=${type}`;
    return api.get(path, { responseType: 'blob' });
  },
  getExportCsvUrl: (type = 'sales') => `${BASE_URL}/api/reports/export/csv?type=${type}`,
  getExportExcelUrl: () => `${BASE_URL}/api/reports/export/excel`,
  getExportPdfUrl: () => `${BASE_URL}/api/reports/export/pdf`,
};

export default api;