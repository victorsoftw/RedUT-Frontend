// src/services/admin/users.js
import api from '../api';

export const adminUsersService = {
  // Obtener lista de usuarios
  getUsers(params = {}) {
    return api.get('/admin/users', { params });
  },

  // Obtener usuario específico
  getUser(id) {
    return api.get(`/admin/users/${id}`);
  },

  // Actualizar usuario
  updateUser(id, data) {
    return api.put(`/admin/users/${id}`, data);
  },

  // Eliminar usuario (soft delete)
  deleteUser(id) {
    return api.delete(`/admin/users/${id}`);
  },

  // Restaurar usuario
  restoreUser(id) {
    return api.post(`/admin/users/${id}/restore`);
  },

  // Eliminar permanentemente
  forceDeleteUser(id) {
    return api.post(`/admin/users/${id}/force-delete`);
  },

  // Cambiar contraseña
  changePassword(id, data) {
    return api.post(`/admin/users/${id}/change-password`, data);
  },

  // Activar/Desactivar usuario
  toggleStatus(id) {
    return api.post(`/admin/users/${id}/toggle-status`);
  },

  // Forzar verificación de email
  verifyEmail(id) {
    return api.post(`/admin/users/${id}/verify-email`);
  },

  // Obtener usuarios eliminados
  getTrashedUsers(params = {}) {
    return api.get('/admin/users/trashed', { params });
  }
};