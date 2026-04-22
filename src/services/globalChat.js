// frontend/src/services/globalChat.js
import api from './api'

/**
 * Obtener mensajes (Universitario o Global u Otro)
 * scope: 'utc' | 'global' | 'other'
 * universityId: opcional, requerido si scope es 'other'
 */
export const getGlobalMessages = async (scope = 'utc', universityId = null, filters = {}) => {
  let url = `/global-chat/${scope}`
  if (scope === 'other' && universityId) {
    url = `/global-chat/other/${universityId}`
  }
  const response = await api.get(url, { params: filters })
  return response.data
}

/**
 * Enviar mensaje al chat general o universitario
 */
export const sendGlobalMessage = async (payload) => {
  // payload: { text: "hola", scope: "utc", university_id?: "xx" } 
  // El backend decidirá según el payload
  const response = await api.post(`/global-chat/send`, payload)
  return response.data
}

export const sendGlobalMessageAnonymous = async (payload) => {
  const response = await api.post(`/global-chat/send-anonymous`, payload)
  return response.data
}

/**
 * Reaccionar a un mensaje del chat global o universitario
 */
export const reactToGlobalMessage = async (messageId, emoji) => {
  const response = await api.post(`/global-chat/${messageId}/react`, { reaction: emoji })
  return response.data
}

/**
 * Quitar reacción
 */
export const unreactToGlobalMessage = async (messageId) => {
  const response = await api.delete(`/global-chat/${messageId}/react`)
  return response.data
}

/**
 * Consultar si le quedan cuotas anónimas
 */
export const getAnonymousLimit = async () => {
  const response = await api.get(`/global-chat/anonymous-quota`)
  return response.data
}

/**
 * Usuarios Conectados
 */
export const getOnlineUsers = async () => {
  const response = await api.get('/global-chat/online-users')
  return response.data
}
