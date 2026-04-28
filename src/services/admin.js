// frontend/src/services/admin.js
import api from './api'

// ============================================
// MÓDULO 9: ESTADÍSTICAS / DASHBOARD
// ============================================
export const getDashboardStats = (days = 30) =>
  api.get(`/admin/stats/dashboard?days=${days}`).then(r => r.data)

export const getRealTimeStats = () =>
  api.get('/admin/stats/real-time').then(r => r.data)

// ============================================
// MÓDULO 10: LOGS
// ============================================
export const getActivityLogs = (params = {}) =>
  api.get('/admin/logs/activity', { params }).then(r => r.data)

export const getSecurityLogs = (params = {}) =>
  api.get('/admin/logs/security', { params }).then(r => r.data)

// ============================================
// MÓDULO 7: USUARIOS ESTUDIANTES
// ============================================
export const getUsers = (params = {}) =>
  api.get('/admin/users', { params }).then(r => r.data)

export const getTrashedUsers = (params = {}) =>
  api.get('/admin/users/trashed', { params }).then(r => r.data)

export const getUserById = (id) =>
  api.get(`/admin/users/${id}`).then(r => r.data)

export const updateUser = (id, data) =>
  api.put(`/admin/users/${id}`, data).then(r => r.data)

export const deleteUser = (id) =>
  api.delete(`/admin/users/${id}`).then(r => r.data)

export const restoreUser = (id) =>
  api.post(`/admin/users/${id}/restore`).then(r => r.data)

export const forceDeleteUser = (id) =>
  api.post(`/admin/users/${id}/force-delete`).then(r => r.data)

export const changeUserPassword = (id, data) =>
  api.post(`/admin/users/${id}/change-password`, data).then(r => r.data)

export const toggleUserStatus = (id) =>
  api.post(`/admin/users/${id}/toggle-status`).then(r => r.data)

export const verifyUserEmail = (id) =>
  api.post(`/admin/users/${id}/verify-email`).then(r => r.data)

// ============================================
// MÓDULO 2: PUBLICACIONES
// ============================================
export const getPosts = (params = {}) =>
  api.get('/admin/posts', { params }).then(r => r.data)

export const getPostById = (id) =>
  api.get(`/admin/posts/${id}`).then(r => r.data)

export const hidePost = (id, data = {}) =>
  api.post(`/admin/posts/${id}/hide`, data).then(r => r.data)

export const restorePost = (id) =>
  api.post(`/admin/posts/${id}/restore`).then(r => r.data)

export const deletePost = (id) =>
  api.delete(`/admin/posts/${id}`).then(r => r.data)

// ============================================
// MÓDULO 3: COMENTARIOS
// ============================================
export const getComments = (params = {}) =>
  api.get('/admin/comments', { params }).then(r => r.data)

export const deleteComment = (id) =>
  api.delete(`/admin/comments/${id}`).then(r => r.data)

export const restoreComment = (id) =>
  api.post(`/admin/comments/${id}/restore`).then(r => r.data)

// ============================================
// MÓDULO 4: CHAT GLOBAL
// ============================================
export const getGlobalChat = (params = {}) =>
  api.get('/admin/global-chat', { params }).then(r => r.data)

export const deleteChatMessage = (id) =>
  api.delete(`/admin/global-chat/${id}`).then(r => r.data)

export const restoreChatMessage = (id) =>
  api.post(`/admin/global-chat/${id}/restore`).then(r => r.data)

// ============================================
// MÓDULO 5: MARKETPLACE
// ============================================
export const getMarketplaceItems = (params = {}) =>
  api.get('/admin/marketplace', { params }).then(r => r.data)

export const deleteMarketplaceItem = (id) =>
  api.delete(`/admin/marketplace/${id}`).then(r => r.data)

export const restoreMarketplaceItem = (id) =>
  api.post(`/admin/marketplace/${id}/restore`).then(r => r.data)

// ============================================
// MÓDULO 6: REPORTES
// ============================================
export const getReports = (params = {}) =>
  api.get('/admin/reports', { params }).then(r => r.data)

export const getReportById = (id) =>
  api.get(`/admin/reports/${id}`).then(r => r.data)

export const updateReportStatus = (id, data) =>
  api.put(`/admin/reports/${id}/status`, data).then(r => r.data)

export const addReportNote = (id, data) =>
  api.put(`/admin/reports/${id}/note`, data).then(r => r.data)

// ============================================
// MÓDULO 8: SANCIONES
// ============================================
export const getSanctions = (params = {}) =>
  api.get('/admin/sanctions', { params }).then(r => r.data)

export const warnUser = (data) =>
  api.post('/admin/sanctions/warn', data).then(r => r.data)

export const suspendUser = (data) =>
  api.post('/admin/sanctions/suspend', data).then(r => r.data)

export const reactivateUser = (id) =>
  api.post(`/admin/sanctions/${id}/reactivate`).then(r => r.data)

// ============================================
// MÓDULO 11: PERFIL DE ADMINISTRADOR
// ============================================
export const getAdminProfile = () =>
  api.get('/admin/profile').then(r => r.data)

export const updateAdminProfile = (data) =>
  api.post('/admin/profile', data).then(r => r.data)
