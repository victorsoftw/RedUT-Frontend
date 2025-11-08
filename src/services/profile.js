// frontend/src/services/profile.js
import api from './api'

// ==================== PERFIL ====================

// Obtener perfil del usuario autenticado
export function getMyProfile() {
  return api.get('/perfil')
}

// Obtener perfil de otro usuario
export function getUserProfile(userId) {
  return api.get(`/perfil/${userId}`)
}

// Actualizar perfil
export function updateProfile(data) {
  return api.put('/perfil', data)
}

// Actualizar foto de perfil
export function updateProfilePhoto(formData) {
  return api.post('/perfil/foto', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// ==================== HOBBIES ====================

// Obtener todos los hobbies disponibles (públicos)
export function getAllHobbies() {
  return api.get('/hobbies')
}

// Obtener hobbies disponibles
export function getAvailableHobbies() {
  return api.get('/hobbies')
}

// Obtener mis hobbies
export function getMyHobbies() {
  return api.get('/hobbies-me')
}

// Agregar hobby
export function addHobby(hobbyId) {
  return api.post('/hobbies', { hobby_id: hobbyId })
}

// Eliminar hobby
export function removeHobby(hobbyId) {
  return api.delete(`/hobbies/${hobbyId}`)
}

// ==================== ESTADOS SENTIMENTALES ====================

// Obtener estados sentimentales disponibles
export function getSentimentalStatuses() {
  return api.get('/sentimental-statuses')
}

// ==================== ACTIVIDADES EXTRACURRICULARES ====================

// Obtener actividades disponibles
export function getExtracurricularActivities() {
  return api.get('/actividades-extracurriculares')
}
