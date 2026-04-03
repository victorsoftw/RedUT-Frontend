// frontend/src/services/friends.js
import api from './api'

/**
 * Obtener lista de amigos
 */
export const getFriends = async (userId = null) => {
  const endpoint = userId ? `/friends/${userId}` : '/friends'
  const response = await api.get(endpoint)
  return response.data
}

/**
 * Verificar estado de amistad con un usuario
 */
export const getFriendshipStatus = async (userId) => {
  const response = await api.get(`/friends/status/${userId}`)
  return response.data
}

/**
 * Obtener sugerencias de amigos
 */
export const getFriendSuggestions = async () => {
  const response = await api.get('/friends/suggestions/list')
  return response.data
}

/**
 * Bloquear usuario
 */
export const blockUser = async (userId) => {
  const response = await api.post(`/friends/block/${userId}`)
  return response.data
}

/**
 * Desbloquear usuario
 */
export const unblockUser = async (userId) => {
  const response = await api.post(`/friends/unblock/${userId}`)
  return response.data
}

/**
 * Obtener usuarios bloqueados
 */
export const getBlockedUsers = async () => {
  const response = await api.get('/friends/blocked/list')
  return response.data
}