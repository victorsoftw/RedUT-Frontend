// frontend/src/services/messages.js
import api from './api'

/**
 * Obtener todas las conversaciones
 */
export const getConversations = async () => {
  const response = await api.get('/conversations')
  return response.data.conversations || []
}

/**
 * Obtener o crear conversación con un usuario
 */
export const getOrCreateConversation = async (userId) => {
  const response = await api.get(`/conversations/user/${userId}`)
  return response.data.conversation
}

/**
 * Obtener mensajes de una conversación
 */
export const getMessages = async (conversationId) => {
  const response = await api.get(`/conversations/${conversationId}/messages`)
  return response.data.messages || []
}

/**
 * Enviar mensaje
 */
export const sendMessage = async (conversationId, contenido) => {
  const response = await api.post(`/conversations/${conversationId}/messages`, { contenido })
  return response.data.message
}

/**
 * Buscar usuarios para iniciar chat
 */
export const searchUsers = async (search = '') => {
  const response = await api.get('/messages/search', { params: { search } })
  return response.data.users || []
}