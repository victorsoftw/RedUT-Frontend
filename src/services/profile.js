// frontend/src/services/profile.js
import api from './api'

/**
 * Obtener perfil del usuario autenticado
 */
export const getMyProfile = async () => {
  const response = await api.get('/perfil')
  return response.data
}

/**
 * Obtener perfil de otro usuario por username
 */
export const getUserProfile = async (username) => {
  const response = await api.get(`/perfil/${username}`)
  return response.data
}

/**
 * Actualizar perfil
 */
export const updateProfile = async (data) => {
  const response = await api.put('/perfil', data)
  return response.data
}

/**
 * Actualizar foto de perfil
 */
export const updateProfilePhoto = async (file) => {
  const formData = new FormData()
  formData.append('foto', file)
  
  const response = await api.post('/perfil/foto', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
  return response.data
}

/**
 * Eliminar foto de perfil
 */
export const deleteProfilePhoto = async () => {
  const response = await api.delete('/perfil/foto')
  return response.data
}

/**
 * Subir / cambiar foto de portada (banner). posicion: 0 (arriba) a 100 (abajo)
 */
export const updateCoverPhoto = async (file, posicion = 50) => {
  const formData = new FormData()
  formData.append('foto_portada', file)
  formData.append('posicion', String(Math.round(posicion)))

  const response = await api.post('/perfil/foto-portada', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    timeout: 0
  })
  return response.data
}

/**
 * Ajustar la posición de la portada sin volver a subirla
 */
export const updateCoverPosition = async (posicion) => {
  const response = await api.put('/perfil/foto-portada/posicion', { posicion: Math.round(posicion) })
  return response.data
}

/**
 * Quitar la foto de portada (vuelve el fondo verde)
 */
export const deleteCoverPhoto = async () => {
  const response = await api.delete('/perfil/foto-portada')
  return response.data
}

/**
 * Obtener hobbies del usuario
 */
export const getMyHobbies = async () => {
  const response = await api.get('/hobbies-me')
  return response.data
}

/**
 * Agregar hobby
 */
export const addHobby = async (hobbyId) => {
  const response = await api.post('/hobbies', { hobby_id: hobbyId })
  return response.data
}

/**
 * Eliminar hobby
 */
export const removeHobby = async (hobbyId) => {
  const response = await api.delete(`/hobbies/${hobbyId}`)
  return response.data
}

/**
 * Obtener lista de estados sentimentales
 */
export const getSentimentalStatuses = async () => {
  const response = await api.get('/sentimental-statuses')
  return response.data
}

/**
 * Obtener lista de actividades extracurriculares
 */
export const getExtracurricularActivities = async () => {
  const response = await api.get('/actividades-extracurriculares')
  return response.data
}

/**
 * Obtener lista de todos los hobbies disponibles
 */
export const getAllHobbies = async () => {
  const response = await api.get('/hobbies')
  return response.data
}
// Alias para compatibilidad
export const getAvailableHobbies = getAllHobbies

export default {
  getMyProfile,
  getUserProfile,
  updateProfile,
  updateProfilePhoto,
  deleteProfilePhoto,
  updateCoverPhoto,
  updateCoverPosition,
  deleteCoverPhoto,
  getMyHobbies,
  addHobby,
  removeHobby,
  getSentimentalStatuses,
  getExtracurricularActivities,
  getAllHobbies,
  getAvailableHobbies 
}