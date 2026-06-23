import { api } from './client';

const query = (params = {}) => {
  const search = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== undefined && value !== ''));
  return search.toString() ? `?${search}` : '';
};

export const adminOrdersApi = {
  list: (params) => api.get(`/admin/orders${query(params)}`),
  get: (id) => api.get(`/admin/orders/${id}`),
  updateStatus: (id, data) => api.patch(`/admin/orders/${id}/status`, data),
};
