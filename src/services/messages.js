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
export const sendMessage = async (conversationId, contenido, file = null) => {
  let response;
  if (file) {
    const formData = new FormData();
    formData.append('contenido', contenido);
    formData.append('media', file);
    response = await api.post(`/conversations/${conversationId}/messages`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  } else {
    response = await api.post(`/conversations/${conversationId}/messages`, { contenido });
  }
  return response.data.message
}

/**
 * Buscar usuarios para iniciar chat
 */
export const searchUsers = async (search = '') => {
  const response = await api.get('/messages/search-users', { params: { search } })
  return response.data.users || []
}

/**
 * Aceptar solicitud de mensaje
 */
export const acceptRequest = async (requestId) => {
  const response = await api.post(`/message-requests/${requestId}/accept`)
  return response.data
}

/**
 * Rechazar solicitud de mensaje
 */
export const rejectRequest = async (requestId) => {
  const response = await api.post(`/message-requests/${requestId}/reject`)
  return response.data
}