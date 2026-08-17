const API_URL = import.meta.env.VITE_API_URL || '/api';

/**
 * Configure Axios Client Instance
 */
import axios from 'axios';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request Interceptor: Attach JWT bearer token if it exists in storage
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Catch auth failures
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token and reload to force user redirect if unauthorized
      localStorage.removeItem('token');
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: async (email, password) => {
    const response = await apiClient.post('/auth/login', { email, password });
    return response.data;
  },
  register: async (name, email, password, plan) => {
    const response = await apiClient.post('/auth/register', { name, email, password, plan });
    return response.data;
  },
  getMe: async () => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },
  updatePlan: async (plan) => {
    const response = await apiClient.put('/auth/update-plan', { plan });
    return response.data;
  }
};

export const analyticsAPI = {
  getAnalytics: async () => {
    const response = await apiClient.get('/analytics');
    return response.data;
  },
  resetAnalytics: async () => {
    const response = await apiClient.post('/analytics/reset');
    return response.data;
  }
};

export const configAPI = {
  getAlgorithm: async () => {
    const response = await apiClient.get('/config/algorithm');
    return response.data;
  },
  updateAlgorithm: async (algorithm) => {
    const response = await apiClient.post('/config/algorithm', { algorithm });
    return response.data;
  }
};

export const dataAPI = {
  getProtectedData: async () => {
    const response = await apiClient.get('/data');
    return response.data;
  }
};

export default apiClient;
