import { apiRequest } from './api';

export const businessService = {
  getOverview: () => apiRequest('/dashboard/overview'),

  list: () => apiRequest('/businesses'),

  create: (payload) =>
    apiRequest('/businesses', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id, payload) =>
    apiRequest(`/businesses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  setDefault: (id) =>
    apiRequest(`/businesses/${id}/default`, {
      method: 'PATCH',
    }),

  remove: (id) =>
    apiRequest(`/businesses/${id}`, {
      method: 'DELETE',
    }),
};
