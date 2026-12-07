import { apiRequest } from './api';

export const adminService = {
  getDashboard: () => apiRequest('/admin/dashboard'),

  listUsers: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.role) qs.set('role', params.role);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest(`/admin/users${suffix}`);
  },

  createUser: (payload) =>
    apiRequest('/admin/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateUser: (id, payload) =>
    apiRequest(`/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  listPlans: () => apiRequest('/admin/plans'),

  updatePlan: (id, payload) =>
    apiRequest(`/admin/plans/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  listSubscriptions: () => apiRequest('/admin/subscriptions'),

  listCoupons: () => apiRequest('/admin/coupons'),

  createCoupon: (payload) =>
    apiRequest('/admin/coupons', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteCoupon: (id) =>
    apiRequest(`/admin/coupons/${id}`, {
      method: 'DELETE',
    }),
};
