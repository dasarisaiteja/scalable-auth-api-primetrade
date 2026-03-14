// src/utils/api.js
// Central Axios instance — all API calls go through here

import axios from 'axios'

const API = axios.create({
  baseURL: '/api/v1',   // Vite proxy forwards this to http://localhost:5000/api/v1
})

// Auto-attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ── Auth ──────────────────────────────────────────────────
export const registerUser = (data) => API.post('/auth/register', data)
export const loginUser    = (data) => API.post('/auth/login', data)
export const getMe        = ()     => API.get('/auth/me')

// ── Tasks ─────────────────────────────────────────────────
export const getTasks    = (params = {}) => API.get('/tasks', { params })
export const getTask     = (id)          => API.get(`/tasks/${id}`)
export const createTask  = (data)        => API.post('/tasks', data)
export const updateTask  = (id, data)    => API.put(`/tasks/${id}`, data)
export const deleteTask  = (id)          => API.delete(`/tasks/${id}`)

// ── Admin ─────────────────────────────────────────────────
export const getAdminStats = () => API.get('/tasks/admin/stats')

export default API