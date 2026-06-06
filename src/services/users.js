// frontend/src/services/users.js
import api from './api'

/**
 * Obtener usuario actual
 */
export const getCurrentUser = async () => {
  const response = await api.get('/user')
  return response.data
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
 * NUEVO: Obtener lista de seguidores de un usuario
 */
export const getFollowers = async (userId) => {
  const response = await api.get(`/users/${userId}/followers`)
  return response.data
}

/**
 * NUEVO: Obtener lista de usuarios que sigue un usuario
 */
export const getFollowing = async (userId) => {
  const response = await api.get(`/users/${userId}/following`)
  return response.data
}

/**
 * Obtener estado de seguimiento con un usuario
 */
export const getFollowStatus = async (userId) => {
  const response = await api.get(`/users/${userId}/follow-status`)
  return response.data
}

/**
 * Buscar usuarios
 */
export const searchUsers = async (query) => {
  const response = await api.get('/users/search', {
    params: { q: query }
  })
  return response.data
}

/**
 * Obtener sugerencias de usuarios
 */
export const getSuggestions = async (limit = 5, filter = 'carrera') => {
  const response = await api.get('/users/suggestions', {
    params: { limit, filter, t: Date.now() }
  })
  return response.data
}

export default {
  getCurrentUser,
  followUser,
  unfollowUser,
  getFollowing,
  getFollowers,
  getFollowStatus,
  getSuggestions
}