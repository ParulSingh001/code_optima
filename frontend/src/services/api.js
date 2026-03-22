import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor
apiClient.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error.response?.data || error);
  }
);

export const analyzeCode = async (code, language) => {
  try {
    const response = await apiClient.post('/analyze', {
      code,
      language,
    });
    return response;
  } catch (error) {
    throw error;
  }
};

export const getSupportedLanguages = async () => {
  try {
    const response = await apiClient.get('/languages');
    return response;
  } catch (error) {
    throw error;
  }
};

export const getAnalysisHistory = async () => {
  try {
    const response = await apiClient.get('/history');
    return response;
  } catch (error) {
    throw error;
  }
};

export const getHealthStatus = async () => {
  try {
    const response = await apiClient.get('/health');
    return response;
  } catch (error) {
    throw error;
  }
};

export default apiClient;
