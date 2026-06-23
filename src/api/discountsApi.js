import { api } from './client';

export const discountsApi = {
  validate: ({ code, subtotal }) => api.post('/discounts/validate', { code, subtotal }),
};
