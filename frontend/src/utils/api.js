import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('ascend_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authAPI = {
  register:      (data) => API.post('/auth/register', data),
  login:         (data) => API.post('/auth/login', data),
  getMe:         ()     => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/profile', data),
  updateXP:      (data) => API.put('/auth/xp', data),
  getLeaderboard:()     => API.get('/auth/leaderboard'),
};

export const notesAPI = {
  getAll:  (params)     => API.get('/notes', { params }),
  create:  (data)       => API.post('/notes', data),
  update:  (id, data)   => API.put(`/notes/${id}`, data),
  delete:  (id)         => API.delete(`/notes/${id}`),
};

export const quizAPI = {
  saveResult: (data) => API.post('/quiz/result', data),
  getHistory: ()     => API.get('/quiz/history'),
};

export const flashcardAPI = {
  getAll:  (params)   => API.get('/flashcards', { params }),
  create:  (data)     => API.post('/flashcards', data),
  update:  (id, data) => API.put(`/flashcards/${id}`, data),
  delete:  (id)       => API.delete(`/flashcards/${id}`),
};

export const taskAPI = {
  getAll:  ()         => API.get('/tasks'),
  create:  (data)     => API.post('/tasks', data),
  update:  (id, data) => API.put(`/tasks/${id}`, data),
  delete:  (id)       => API.delete(`/tasks/${id}`),
};

export default API;
