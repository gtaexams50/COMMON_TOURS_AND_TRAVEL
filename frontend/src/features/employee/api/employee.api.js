import { api } from '@/config/api';

export const employeeApi = {
  list: () => api.get('/employees'),
  create: (data) => api.post('/employees', data),
  toggleStatus: (id, isActive) => api.patch(`/employees/${id}/status`, { isActive }),
  updatePassword: (id, password) => api.patch(`/employees/${id}/password`, { password }),
};
