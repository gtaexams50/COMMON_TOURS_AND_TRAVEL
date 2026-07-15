import { api } from '@/config/api';

export const tripApi = {
  getAll: (params) => api.get('/trips', { params }),
  create: (data) => api.post('/trips', data),
  getById: (id) => api.get(`/trips/${id}`),
  update: (id, data) => api.patch(`/trips/${id}`, data),
  updateStatus: (id, status) => api.patch(`/trips/${id}/status`, { status }),
  updateHotels: (id, hotels) => api.post(`/trips/${id}/hotels`, { hotels }),
  updateCab: (id, cab) => api.post(`/trips/${id}/cab`, { cab }),
  addPayment: (id, payment) => api.post(`/trips/${id}/payments`, payment),
  addNote: (id, text) => api.post(`/trips/${id}/notes`, { text }),
  getStats: (params) => api.get('/trips/stats', { params }),
};
