import { api } from './client';

export const authApi = {
  me: () => api.get('/auth/me'),
  checkPhone: (phone) => api.post('/auth/check-phone', { phone }),
  registerStart: (data) => api.post('/auth/register/start', data),
  registerVerify: (data) => api.post('/auth/register/verify', data),
  resendOtp: (data) => api.post('/auth/otp/resend', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout', {}),
  passwordResetStart: (phone) => api.post('/auth/password-reset/start', { phone }),
  passwordResetVerify: (data) => api.post('/auth/password-reset/verify', data),
  passwordResetComplete: (data) => api.post('/auth/password-reset/complete', data),
};
