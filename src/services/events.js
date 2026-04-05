// frontend/src/services/events.js
import api from './api'

/**
 * Obtener listado combinado de noticias y eventos
 * o filtrado por `type` (news, event)
 */
export const getNewsAndEvents = async (filters = {}) => {
  const response = await api.get('/events', { params: filters })
  return response.data
}

/**
 * Obtener detalles completos de un evento/noticia
 */
export const getEventDetail = async (id) => {
  const response = await api.get(`/events/${id}`)
  return response.data
}

/**
 * Reaccionar a un evento o noticia
 */
export const reactToEvent = async (id, emoji) => {
  const response = await api.post(`/events/${id}/react`, { reaction: emoji })
  return response.data
}

/**
 * Comentar en un evento/noticia
 */
export const commentOnEvent = async (id, text) => {
  const response = await api.post(`/events/${id}/comments`, { text })
  return response.data
}

/**
 * Asistir/Marcar interés en el evento (Opcional si lo requiere el backend)
 */
export const attendEvent = async (id, status = 'attending') => {
  const response = await api.post(`/events/${id}/attend`, { status })
  return response.data
}
