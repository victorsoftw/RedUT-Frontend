// frontend/src/services/admin.js
import api from './api'

// ============================================
// ADMIN - MÓDULO 9: ESTADÍSTICAS / DASHBOARD
// ============================================
export const getDashboardStats = (days = 30) =>
  api.get(`/admin/stats/dashboard?days=${days}`).then(r => r.data)

export const getRealTimeStats = () =>
  api.get('/admin/stats/real-time').then(r => r.data)

export const exportPdfReport = () =>
  api.get('/admin/stats/export-pdf', { responseType: 'blob' }).then(r => r.data)

// ============================================
// ADMIN - MÓDULO 10: LOGS
// ============================================
export const getActivityLogs = (params = {}) =>
  api.get('/admin/logs/activity', { params }).then(r => r.data)

export const getSecurityLogs = (params = {}) =>
  api.get('/admin/logs/security', { params }).then(r => r.data)

// ============================================
// ADMIN - MÓDULO 7: USUARIOS ESTUDIANTES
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
// ADMIN - MÓDULO 2: PUBLICACIONES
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
// ADMIN - MÓDULO 3: COMENTARIOS
// ============================================
export const getComments = (params = {}) =>
  api.get('/admin/comments', { params }).then(r => r.data)

export const getCommentById = (id) =>
  api.get(`/admin/comments/${id}`).then(r => r.data)

export const deleteComment = (id) =>
  api.delete(`/admin/comments/${id}`).then(r => r.data)

export const restoreComment = (id) =>
  api.post(`/admin/comments/${id}/restore`).then(r => r.data)

// ============================================
// ADMIN - MÓDULO 4: CHAT GLOBAL
// ============================================
export const getGlobalChat = (params = {}) =>
  api.get('/admin/global-chat', { params }).then(r => r.data)

export const deleteChatMessage = (id) =>
  api.delete(`/admin/global-chat/${id}`).then(r => r.data)

export const restoreChatMessage = (id) =>
  api.post(`/admin/global-chat/${id}/restore`).then(r => r.data)

// ============================================
// ADMIN - MÓDULO 5: MARKETPLACE
// ============================================
export const getMarketplaceItems = (params = {}) =>
  api.get('/admin/marketplace', { params }).then(r => r.data)

export const deleteMarketplaceItem = (id) =>
  api.delete(`/admin/marketplace/${id}`).then(r => r.data)

export const restoreMarketplaceItem = (id) =>
  api.post(`/admin/marketplace/${id}/restore`).then(r => r.data)

// ============================================
// ADMIN - MÓDULO 6: REPORTES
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
// ADMIN - MÓDULO 8: SANCIONES
// ============================================
export const getSanctions = (params = {}) =>
  api.get('/admin/sanctions', { params }).then(r => r.data)

export const warnUser = (data) =>
  api.post('/admin/sanctions/warn', data).then(r => r.data)

export const suspendUser = (data) =>
  api.post('/admin/sanctions/suspend', data).then(r => r.data)

export const reactivateUser = (id) =>
  api.post(`/admin/sanctions/${id}/reactivate`).then(r => r.data)

export const getAppeals = (params = {}) =>
  api.get('/admin/sanctions/appeals', { params }).then(r => r.data)

export const resolveAppeal = (id, data) =>
  api.post(`/admin/sanctions/appeals/${id}/resolve`, data).then(r => r.data)

// ============================================
// ADMIN - MÓDULO 11: PERFIL DE ADMINISTRADOR
// ============================================
export const getAdminProfile = () =>
  api.get('/admin/profile').then(r => r.data)

export const updateAdminProfile = (data) =>
  api.post('/admin/profile', data).then(r => r.data)

// ============================================================
// SUPERADMIN - MÓDULO 1: GESTIÓN DE COORDINADORES (RF-306–316)
// ============================================================
export const getCoordinators = (params = {}) =>
  api.get('/superadmin/coordinators', { params }).then(r => r.data)

export const createCoordinator = (data) =>
  api.post('/superadmin/coordinators', data).then(r => r.data)

export const updateCoordinator = (id, data) =>
  api.put(`/superadmin/coordinators/${id}`, data).then(r => r.data)

export const changeCoordinatorPassword = (id, data) =>
  api.post(`/superadmin/coordinators/${id}/change-password`, data).then(r => r.data)

export const toggleCoordinatorStatus = (id) =>
  api.post(`/superadmin/coordinators/${id}/toggle-status`).then(r => r.data)

export const getCoordinatorSessions = (id) =>
  api.get(`/superadmin/coordinators/${id}/sessions`).then(r => r.data)

export const revokeCoordinatorSession = (id) =>
  api.delete(`/superadmin/coordinators/${id}/sessions`).then(r => r.data)

export const getCoordinatorStats = (id) =>
  api.get(`/superadmin/coordinators/${id}/stats`).then(r => r.data)

export const getCoordinatorActivityLog = (id) =>
  api.get(`/superadmin/coordinators/${id}/activity-log`).then(r => r.data)

export const getAllCoordinatorActivityLogs = (params = {}) =>
  api.get('/superadmin/coordinators/all-activity-logs', { params }).then(r => r.data)

// ============================================================
// SUPERADMIN - MÓDULO 2: GESTIÓN DE ADMINISTRADORES (RF-317–327)
// ============================================================
export const getAdmins = (params = {}) =>
  api.get('/superadmin/admins', { params }).then(r => r.data)

export const createAdmin = (data) =>
  api.post('/superadmin/admins', data).then(r => r.data)

export const updateAdmin = (id, data) =>
  api.put(`/superadmin/admins/${id}`, data).then(r => r.data)

export const changeAdminPassword = (id, data) =>
  api.post(`/superadmin/admins/${id}/change-password`, data).then(r => r.data)

export const toggleAdminStatus = (id) =>
  api.post(`/superadmin/admins/${id}/toggle-status`).then(r => r.data)

export const getAllAdminSessions = () =>
  api.get('/superadmin/admins/sessions').then(r => r.data)

export const revokeAdminSession = (id) =>
  api.delete(`/superadmin/admins/${id}/sessions`).then(r => r.data)

export const getAdminStats = (id) =>
  api.get(`/superadmin/admins/${id}/stats`).then(r => r.data)

export const getAdminActivityLog = (id) =>
  api.get(`/superadmin/admins/${id}/activity-log`).then(r => r.data)

export const getAllAdminActivityLogs = (params = {}) =>
  api.get('/superadmin/admins/all-activity-logs', { params }).then(r => r.data)

// ============================================================
// SUPERADMIN - MÓDULO 3: MANTENIMIENTO (RF-328–332)
// ============================================================
export const getStorageInfo = () =>
  api.get('/superadmin/maintenance/storage').then(r => r.data)

export const getMaintenanceStatus = () =>
  api.get('/superadmin/maintenance/status').then(r => r.data)

export const toggleMaintenance = (data) =>
  api.post('/superadmin/maintenance/toggle', data).then(r => r.data)

export const clearCache = () =>
  api.post('/superadmin/maintenance/clear-cache').then(r => r.data)

// ============================================================
// SUPERADMIN - MÓDULO 4: LOGS Y DEPURACIÓN (RF-333–338)
// ============================================================
export const getErrorLogs = (params = {}) =>
  api.get('/superadmin/logs/errors', { params }).then(r => r.data)

export const getSuperAdminSecurityLogs = (params = {}) =>
  api.get('/superadmin/logs/security', { params }).then(r => r.data)

export const getFailedLogins = (params = {}) =>
  api.get('/superadmin/logs/failed-logins', { params }).then(r => r.data)

export const cleanOldLogs = () =>
  api.delete('/superadmin/logs/clean').then(r => r.data)

// GESTIÓN DE IPs BLOQUEADAS (RF-367)
export const getBlockedIps = (params = {}) =>
  api.get('/superadmin/blocked-ips', { params }).then(r => r.data)

export const blockIp = (data) =>
  api.post('/superadmin/blocked-ips', data).then(r => r.data)

export const unblockIp = (id) =>
  api.post(`/superadmin/blocked-ips/${id}/unblock`).then(r => r.data)

export const getIpAttempts = (ip) =>
  api.get(`/superadmin/blocked-ips/ip/${ip}/attempts`).then(r => r.data)

export const cleanupExpiredBlocks = () =>
  api.post('/superadmin/blocked-ips/cleanup-expired').then(r => r.data)

// ============================================================
// SUPERADMIN - MÓDULO 5: ESTADÍSTICAS AVANZADAS (RF-339–347)
// ============================================================
export const getAdvancedStats = () =>
  api.get('/superadmin/stats/advanced').then(r => r.data)

// ============================================================
// SUPERADMIN - MÓDULO 6: NOTIFICACIONES MASIVAS (RF-348–361)
// ============================================================
export const sendMassNotification = (data) =>
  api.post('/superadmin/notifications/massive', data).then(r => r.data)

export const getMassNotificationHistory = (params = {}) =>
  api.get('/superadmin/notifications/history', { params }).then(r => r.data)

export const getNotificationPreferences = () =>
  api.get('/superadmin/notifications/preferences').then(r => r.data)

export const updateNotificationPreferences = (data) =>
  api.put('/superadmin/notifications/preferences', data).then(r => r.data)

// ============================================================
// SUPERADMIN - MÓDULO 7: PERFIL Y SEGURIDAD (RF-362–366)
// ============================================================
export const getSuperAdminProfile = () =>
  api.get('/superadmin/profile').then(r => r.data)

export const updateSuperAdminProfile = (data) =>
  api.put('/superadmin/profile', data).then(r => r.data)

export const changeSuperAdminPassword = (data) =>
  api.post('/superadmin/profile/change-password', data).then(r => r.data)

export const getMySessions = () =>
  api.get('/superadmin/profile/my-sessions').then(r => r.data)

export const revokeMyOtherSessions = () =>
  api.delete('/superadmin/profile/my-sessions').then(r => r.data)

export const revokeUserSession = (userId) =>
  api.delete(`/superadmin/profile/users/${userId}/sessions`).then(r => r.data)
