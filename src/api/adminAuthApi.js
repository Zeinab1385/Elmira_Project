import { api } from './client';

export const adminAuthApi = {
  login: (data) => api.post('/admin/auth/login', data),
  me: () => api.get('/admin/auth/me'),
  logout: () => api.post('/admin/auth/logout', {}),
};
