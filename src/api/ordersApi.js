import { api } from './client';

export const ordersApi = {
  list: () => api.get('/orders'),
  create: (payload) => api.post('/orders', payload),
};
