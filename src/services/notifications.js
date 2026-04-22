// frontend/src/services/notifications.js
import api from './api'

/**
 * Obtener listado de notificaciones (Paginado idealmente, aquí lo limitamos al array completo del layout)
 */
export const getNotifications = async () => {
  const response = await api.get('/notifications')
  return response.data.notifications || []
}

/**
 * Obtener el conteo de notificaciones sin leer
 */
export const getUnreadCount = async () => {
  const response = await api.get('/notifications/unread-count')
  return response.data.count || 0
}

/**
 * Marcar una notificación específica como leída
 */
export const markAsRead = async (id) => {
  const response = await api.put(`/notifications/${id}/mark-read`)
  return response.data
}

/**
 * Marcar TODAS las notificaciones como leídas
 */
export const markAllAsRead = async () => {
  const response = await api.put('/notifications/mark-all-read')
  return response.data
}

/**
 * Eliminar una notificación
 */
export const deleteNotification = async (id) => {
  const response = await api.delete(`/notifications/${id}`)
  return response.data
}
