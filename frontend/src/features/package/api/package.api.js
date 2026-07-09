import { api } from '@/config/api';

export const packageApi = {
  getAll: (params) => api.get('/packages', { params }),
  create: (data) => api.post('/packages', data),
  getById: (id) => api.get(`/packages/${id}`),
  getBySlug: (slug) => api.get(`/packages/slug/${slug}`),
  update: (id, data) => api.patch(`/packages/${id}`, data),
  duplicate: (id) => api.post(`/packages/${id}/duplicate`),
  archive: (id) => api.patch(`/packages/${id}/archive`),
  remove: (id) => api.delete(`/packages/${id}`),
  uploadImage: (formData) =>
    api.post('/packages/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),
};
