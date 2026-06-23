import { api } from './client';

const query = (params = {}) => {
  const search = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== undefined && value !== '' && value !== 'all'));
  return search.toString() ? `?${search}` : '';
};

export const productsApi = {
  list: (params) => api.get(`/products${query(params)}`),
  get: (slug) => api.get(`/products/${slug}`),
};
