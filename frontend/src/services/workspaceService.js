import { apiRequest } from './api';

export const workspaceService = {
  // AI Content Studio
  listContents: () => apiRequest('/ai/contents'),
  generateContent: (payload) =>
    apiRequest('/ai/generate-content', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteContent: (id) =>
    apiRequest(`/ai/contents/${id}`, {
      method: 'DELETE',
    }),

  // Hashtag Generator
  generateHashtags: (payload) =>
    apiRequest('/ai/generate-hashtags', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Marketing Assistant
  listConversations: () => apiRequest('/ai/conversations'),
  getMessages: (id) => apiRequest(`/ai/conversations/${id}/messages`),
  sendAssistantMessage: (payload) =>
    apiRequest('/ai/marketing-assistant', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Calendar
  listCalendar: () => apiRequest('/calendar'),
  createCalendarPost: (payload) =>
    apiRequest('/calendar', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateCalendarPost: (id, payload) =>
    apiRequest(`/calendar/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteCalendarPost: (id) =>
    apiRequest(`/calendar/${id}`, {
      method: 'DELETE',
    }),

  // Campaigns
  listCampaigns: () => apiRequest('/campaigns'),
  createCampaign: (payload) =>
    apiRequest('/campaigns', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteCampaign: (id) =>
    apiRequest(`/campaigns/${id}`, {
      method: 'DELETE',
    }),

  // Billing
  listPlans: () => apiRequest('/billing/plans'),
  listPayments: () => apiRequest('/billing/payments'),
};
