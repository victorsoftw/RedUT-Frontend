// frontend/src/services/friends.js
import api from './api'

/**
 * Obtener seguidores de un usuario
 */
export const getFollowers = async (userId = null) => {
  const endpoint = userId ? `/users/${userId}/followers` : '/followers'
  const response = await api.get(endpoint)
  return response.data.users || response.data // Retornamos el array desestructurado si existe
}

/**
 * Obtener a quién sigue un usuario
 */
export const getFollowing = async (userId = null) => {
  const endpoint = userId ? `/users/${userId}/following` : '/following'
  const response = await api.get(endpoint)
  return response.data.users || response.data
}

/**
 * Obtener amigos mutuos (Opcional, puede usar endpoint nativo si existe)
 */
export const getFriends = async () => {
  const response = await api.get('/users/friends')
  return response.data.users || response.data
}

/**
 * Seguir a un usuario
 */
export const followUser = async (userId) => {
  const response = await api.post(`/users/${userId}/follow`)
  return response.data
}

/**
 * Dejar de seguir a un usuario
 */
export const unfollowUser = async (userId) => {
  const response = await api.delete(`/users/${userId}/follow`)
  return response.data
}

/**
 * Verificar estado de amistad/follow con un usuario
 */
export const getFriendshipStatus = async (userId) => {
  const response = await api.get(`/users/${userId}/follow-status`)
  return response.data
}

/**
 * Obtener sugerencias de amigos
 */
export const getFriendSuggestions = async () => {
  const response = await api.get('/users/suggestions')
  return response.data.users || response.data
}

/**
 * Bloquear usuario
 */
export const blockUser = async (userId) => {
  const response = await api.post(`/users/${userId}/block`)
  return response.data
}

/**
 * Desbloquear usuario
 */
export const unblockUser = async (userId) => {
  const response = await api.delete(`/users/${userId}/unblock`)
  return response.data
}

/**
 * Obtener usuarios bloqueados
 */
export const getBlockedUsers = async () => {
  const response = await api.get('/users/blocked')
  return response.data.users || response.data
}