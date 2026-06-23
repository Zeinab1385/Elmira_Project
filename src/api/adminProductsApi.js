import { api } from './client';

const query = (params = {}) => {
  const search = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== undefined && value !== ''));
  return search.toString() ? `?${search}` : '';
};

export const adminProductsApi = {
  list: (params) => api.get(`/admin/products${query(params)}`),
  get: (id) => api.get(`/admin/products/${id}`),
  create: (data) => api.post('/admin/products', data),
  update: (id, data) => api.patch(`/admin/products/${id}`, data),
  updateStatus: (id, data) => api.patch(`/admin/products/${id}/status`, data),
};
