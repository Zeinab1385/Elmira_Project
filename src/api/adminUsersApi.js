import { api } from './client';

export const adminUsersApi = {
  list: () => api.get('/admin/admin-users'),
  create: (data) => api.post('/admin/admin-users', data),
  updateRole: (id, data) => api.patch(`/admin/admin-users/${id}/role`, data),
  updateActivation: (id, data) => api.patch(`/admin/admin-users/${id}/activation`, data),
};
