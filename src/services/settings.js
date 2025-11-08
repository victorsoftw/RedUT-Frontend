// frontend/src/services/settings.js
import api from './api'

// ==================== SETTINGS ====================

// Obtener configuración del usuario
export function getSettings() {
  return api.get('/settings')
}

// Actualizar configuración
export function updateSettings(data) {
  return api.put('/settings', data)
}

// ==================== CONTRASEÑA ====================

// Cambiar contraseña
export function changePassword(data) {
  return api.post('/change-password', data)
}

// ==================== CUENTA ====================

// Desactivar cuenta temporalmente
export function deactivateAccount() {
  return api.post('/desactivar-cuenta')
}

// Reactivar cuenta
export function reactivateAccount() {
  return api.post('/reactivar-cuenta')
}

// Eliminar cuenta permanentemente
export function deleteAccount() {
  return api.delete('/eliminar-cuenta')
}