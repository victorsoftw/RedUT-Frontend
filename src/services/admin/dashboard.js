// src/services/admin/dashboard.js
import api from '../api';

export const adminDashboardService = {
  // Obtener estadísticas del dashboard
  getDashboardStats(days = 30) {
    return api.get(`/admin/dashboard/stats?days=${days}`);
  },

  // Obtener actividad del sistema
  getSystemActivity(params = {}) {
    return api.get('/admin/dashboard/activity', { params });
  },

  // Obtener logs de seguridad
  getSecurityLogs(params = {}) {
    return api.get('/admin/dashboard/security-logs', { params });
  },

  // Obtener estadísticas en tiempo real
  getRealTimeStats() {
    return api.get('/admin/dashboard/real-time-stats');
  }
};