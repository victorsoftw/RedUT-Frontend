// frontend/src/services/globalChat.js
import api from './api'

/**
 * Obtener mensajes (Universitario o Global)
 * scope: 'utc' | 'global'
 */
export const getGlobalMessages = async (scope = 'utc', filters = {}) => {
  const response = await api.get(`/chat/${scope}`, { params: filters })
  return response.data
}

/**
 * Enviar mensaje al chat general
 */
export const sendGlobalMessage = async (scope = 'utc', payload) => {
  // payload: { text: "hola", is_anonymous: true/false }
  const response = await api.post(`/chat/${scope}`, payload)
  return response.data
}

/**
 * Reaccionar a un mensaje del chat global
 */
export const reactToGlobalMessage = async (messageId, emoji) => {
  const response = await api.post(`/chat/messages/${messageId}/react`, { reaction: emoji })
  return response.data
}

/**
 * Consultar cuántos mensajes anónimos le quedan hoy al usuario en ese scope
 */
export const getAnonymousLimit = async (scope = 'utc') => {
  const response = await api.get(`/chat/${scope}/anonymous-limit`)
  // Retorna ej: { unread: 1 } o { remaining: 1 }
  return response.data
}
