import { api } from '@/config/api';

export const vendorApi = {
  getAll: (params) => api.get('/vendors', { params }),
  getById: (id) => api.get(`/vendors/${id}`),
  create: (data) => api.post('/vendors', data),
  update: (id, data) => api.patch(`/vendors/${id}`, data),
  remove: (id) => api.delete(`/vendors/${id}`),
};
