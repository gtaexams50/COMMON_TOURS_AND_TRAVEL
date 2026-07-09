import { api } from '@/config/api';

export const whatsappApi = {
  getConfig: () => api.get('/whatsapp/config'),
  getLink: (message) => api.get('/whatsapp/link', { params: message ? { message } : {} }),
};
