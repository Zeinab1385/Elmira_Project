import { api, apiRequest } from './client';

const query = (params = {}) => {
  const search = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== undefined && value !== ''));
  return search.toString() ? `?${search}` : '';
};

export const adminReviewsApi = {
  list: (params) => api.get(`/admin/reviews${query(params)}`),
  get: (id) => api.get(`/admin/reviews/${id}`),
  update: (id, data) => api.patch(`/admin/reviews/${id}`, data),
  reply: (id, data) => api.post(`/admin/reviews/${id}/replies`, data),
  updateReply: (replyId, data) => api.patch(`/admin/reviews/replies/${replyId}`, data),
  deleteReply: (replyId) => apiRequest(`/admin/reviews/replies/${replyId}`, { method: 'DELETE' }),
};
