// frontend/src/services/notifications.js
import api from './api'

/**
 * Obtener listado de notificaciones (Paginado idealmente, aquí lo limitamos al array completo del layout)
 */
export const getNotifications = async () => {
  const response = await api.get('/notifications')
  const list = response.data.data || response.data || []
  
  // Eliminar notificaciones duplicadas que envía el backend
  const unique = new Map()
  list.forEach(notif => {
    // Clave única basada en el contenido y origen
    const key = `${notif.tipo}-${notif.mensaje}-${notif.related_id || ''}`
    if (!unique.has(key)) {
      unique.set(key, notif)
    }
  })
  
  return Array.from(unique.values())
}

/**
 * Obtener el conteo de notificaciones sin leer
 */
export const getUnreadCount = async () => {
  const response = await api.get('/notifications/unread-count')
  return response.data.unread_count || 0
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
