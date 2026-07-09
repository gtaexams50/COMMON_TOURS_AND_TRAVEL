import { api } from '@/config/api';

export const adminApi = {
  list: () => api.get('/admins'),
  create: (data) => api.post('/admins', data),
  toggleStatus: (id, isActive) => api.patch(`/admins/${id}/status`, { isActive }),
};
