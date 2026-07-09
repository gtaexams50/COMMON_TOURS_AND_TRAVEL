import { api } from '@/config/api';

export const customerApi = {
  getAll: (params) => api.get('/customers', { params }),
  getById: (id) => api.get(`/customers/${id}`),
  update: (id, data) => api.patch(`/customers/${id}`, data),
  addNote: (id, data) => api.post(`/customers/${id}/notes`, data),
};
