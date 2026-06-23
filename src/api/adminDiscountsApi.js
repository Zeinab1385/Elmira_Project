import { api } from './client';

const query = (params = {}) => {
  const search = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== undefined && value !== ''));
  return search.toString() ? `?${search}` : '';
};

export const adminDiscountsApi = {
  list: (params) => api.get(`/admin/discounts${query(params)}`),
  get: (id) => api.get(`/admin/discounts/${id}`),
  create: (data) => api.post('/admin/discounts', data),
  update: (id, data) => api.patch(`/admin/discounts/${id}`, data),
  toggle: (id, data = {}) => api.patch(`/admin/discounts/${id}/toggle`, data),
};
