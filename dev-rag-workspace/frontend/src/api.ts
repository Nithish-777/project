import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  // Query endpoints
  query: (question: string) => 
    apiClient.post('/query', { question }),

  // Document management
  getDocuments: () => 
    apiClient.get('/documents'),

  uploadDocument: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  deleteDocument: (filename: string) => 
    apiClient.delete(`/documents/${filename}`),

  reindex: () => 
    apiClient.post('/reindex', {}),

  // Configuration
  getConfig: () => 
    apiClient.get('/config'),

  updateConfig: (config: any) => 
    apiClient.post('/config', config),

  // Telemetry
  getTraces: () => 
    apiClient.get('/traces'),

  // Health check
  getHealth: () => 
    apiClient.get('/health'),

  // New Workspace Endpoints
  getDashboard: () => apiClient.get('/dashboard'),
  getSystemStatus: () => apiClient.get('/system-status'),
  getPerformance: () => apiClient.get('/performance'),
  getAnalytics: () => apiClient.get('/analytics'),
  search: (query: string) => apiClient.post('/search', { query }),
  exportData: (data: any[]) => apiClient.post('/export', { data }),
};
