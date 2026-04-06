import axios from 'axios';
import { API_URL } from '../config/env.jsx';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  getUsers: () => api.get('/auth/users'),
  updateUserRole: (userId, role) => api.put(`/auth/users/${userId}/role`, { role })
};

export const patientService = {
  getAll: () => api.get('/patients'),
  getOne: (id) => api.get(`/patients/${id}`),
  create: (data) => api.post('/patients', data),
  update: (id, data) => api.put(`/patients/${id}`, data),
  delete: (id) => api.delete(`/patients/${id}`),
  search: (query) => api.get(`/patients/search?q=${query}`)
};

export const reportService = {
  upload: (formData) => api.post('/reports/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getAll: (patientId) => api.get(`/reports/patient/${patientId}`),
  getOne: (id) => api.get(`/reports/${id}`),
  delete: (id) => api.delete(`/reports/${id}`),
  getTypes: () => api.get('/reports/types')
};

export const aiService = {
  processReport: (reportId) => api.post('/ai/process-report', { report_id: reportId }),
  getSummary: (patientId) => api.get(`/ai/summary/${patientId}`),
  getRiskAnalysis: (patientId) => api.get(`/ai/risk-analysis/${patientId}`),
  classifyReport: (reportId) => api.post('/ai/classify', { report_id: reportId }),
  getAlerts: (patientId) => api.get(`/ai/alerts/${patientId}`)
};

export const dashboardService = {
  getData: () => api.get('/dashboard')
};

export default api;