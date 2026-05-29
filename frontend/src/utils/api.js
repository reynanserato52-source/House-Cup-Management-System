import axios from 'axios';

const API_URL = 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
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

// Handle response errors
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

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  logout: () => api.get('/auth/logout'),
  updateProfile: (data) => api.put('/auth/updateprofile', data),
  updatePassword: (data) => api.put('/auth/updatepassword', data)
};

// Houses APIs
export const housesAPI = {
  getAll: () => api.get('/houses'),
  getOne: (id) => api.get(`/houses/${id}`),
  getMyHouse: () => api.get('/houses/me'),
  create: (data) => api.post('/houses', data),
  update: (id, data) => api.put(`/houses/${id}`, data),
  delete: (id) => api.delete(`/houses/${id}`),
  getRankings: () => api.get('/houses/rankings'),
  addPoints: (id, data) => api.put(`/houses/${id}/points`, data),
  updatePoints: (id, data) => api.patch(`/houses/${id}/points`, data),
  deletePoints: (id, data) => api.delete(`/houses/${id}/points`, { data }),
  initialize: () => api.post('/houses/initialize')
};

// Users APIs
export const usersAPI = {
  getAll: (params) => api.get('/users', { params }),
  getOne: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  getByHouse: (houseId) => api.get(`/users/house/${houseId}`)
};

// Events APIs
export const eventsAPI = {
  getAll: (params) => api.get('/events', { params }),
  getOne: (id) => api.get(`/events/${id}`),
  create: (data) => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  delete: (id) => api.delete(`/events/${id}`),
  setWinner: (id, data) => api.put(`/events/${id}/winner`, data),
  recordAttendance: (id, data) => api.post(`/events/${id}/attendance`, data),
  getAttendanceSummary: (id) => api.get(`/events/${id}/attendance/summary`)
};

// Games APIs
export const gamesAPI = {
  getAll: (params) => api.get('/games', { params }),
  getOne: (id) => api.get(`/games/${id}`),
  create: (data) => api.post('/games', data),
  update: (id, data) => api.put(`/games/${id}`, data),
  delete: (id) => api.delete(`/games/${id}`),
  addTeam: (id, data) => api.post(`/games/${id}/teams`, data),
  updateMatch: (id, matchId, data) => api.put(`/games/${id}/matches/${matchId}`, data),
  recordAttendance: (id, data) => api.post(`/games/${id}/attendance`, data),
  getCategories: () => api.get('/games/categories')
};

// News APIs
export const newsAPI = {
  getAll: (params) => api.get('/news', { params }),
  getOne: (id) => api.get(`/news/${id}`),
  getDashboard: () => api.get('/news/dashboard'),
  create: (data) => api.post('/news', data),
  update: (id, data) => api.put(`/news/${id}`, data),
  delete: (id) => api.delete(`/news/${id}`)
};

// Dashboard APIs
export const dashboardAPI = {
  getOverview: () => api.get('/dashboard/overview'),
  getHouseDashboard: (houseId) => api.get(`/dashboard/house/${houseId}`),
  getAttendance: (params) => api.get('/dashboard/attendance', { params }),
  getActivities: (params) => api.get('/dashboard/activities', { params })
};

export default api;
