import { api } from '@/config/api';

export const leadApi = {
  // List & stats
  getAll: (params) => api.get('/leads', { params }),
  getStats: (params) => api.get('/leads/stats', { params }),
  getCoupons: () => api.get('/leads/coupons'),
  getFinanceReports: (params) => api.get('/leads/finance-reports', { params }),
  getById: (id) => api.get(`/leads/${id}`),

  // Lead CRUD
  create: (data) => api.post('/leads', data),
  update: (id, data) => api.patch(`/leads/${id}`, data),
  remove: (id) => api.delete(`/leads/${id}`),
  updateStatus: (id, status) => api.patch(`/leads/${id}/status`, { status }),

  // Itinerary days
  addDay: (id, data) => api.post(`/leads/${id}/days`, data),
  updateDay: (id, dayId, data) => api.patch(`/leads/${id}/days/${dayId}`, data),
  deleteDay: (id, dayId) => api.delete(`/leads/${id}/days/${dayId}`),
  duplicateDay: (id, dayId) => api.post(`/leads/${id}/days/${dayId}/duplicate`),

  // Itinerary day items
  addItem: (id, dayId, data) => api.post(`/leads/${id}/days/${dayId}/items`, data),
  updateItem: (id, dayId, itemId, data) => api.patch(`/leads/${id}/days/${dayId}/items/${itemId}`, data),
  deleteItem: (id, dayId, itemId) => api.delete(`/leads/${id}/days/${dayId}/items/${itemId}`),

  // Costing Expenses
  addExpense: (id, data) => api.post(`/leads/${id}/expenses`, data),
  updateExpense: (id, expenseId, data) => api.patch(`/leads/${id}/expenses/${expenseId}`, data),
  deleteExpense: (id, expenseId) => api.delete(`/leads/${id}/expenses/${expenseId}`),

  // Payments
  updatePayment: (id, data) => api.patch(`/leads/${id}/payment`, data),

  // Transactions
  addTransaction: (id, data) => api.post(`/leads/${id}/transactions`, data),
  updateTransaction: (id, transactionId, data) => api.patch(`/leads/${id}/transactions/${transactionId}`, data),
  deleteTransaction: (id, transactionId) => api.delete(`/leads/${id}/transactions/${transactionId}`),
};
