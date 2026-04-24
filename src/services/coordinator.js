// frontend/src/services/coordinator.js
import api from './api'

// ============================================
// DASHBOARD & ESTADÍSTICAS (Módulo 4)
// ============================================

export const getDashboardStats = async () => {
  const response = await api.get('/coordinator/stats')
  return response.data
}

// ============================================
// EVENTOS (Módulo 2)
// ============================================

export const getMisEventos = async () => {
  const response = await api.get('/coordinator/events')
  return response.data
}

export const createEvento = async (formData) => {
  const response = await api.post('/coordinator/events', formData, { 
    headers: { 'Content-Type': 'multipart/form-data' } 
  })
  return response.data
}

export const deleteEvento = async (id) => {
  const response = await api.delete(`/coordinator/events/${id}`)
  return response.data
}

// ============================================
// NOTICIAS Y ANUNCIOS (Módulo 3)
// ============================================

export const getMisNoticias = async () => {
  const response = await api.get('/coordinator/news')
  return response.data
}

export const createNoticia = async (formData) => {
  const response = await api.post('/coordinator/news', formData, { 
    headers: { 'Content-Type': 'multipart/form-data' } 
  })
  return response.data
}

export const deleteNoticia = async (id) => {
  const response = await api.delete(`/coordinator/news/${id}`)
  return response.data
}

// ============================================
// PERFIL (Módulo 5)
// ============================================
// NOTA: Usa los endpoints de perfil estándar de Laravel/Sanctum o adáptalo a lo requerido
export const updatePerfil = async (data) => {
  const response = await api.put('/user/profile-information', data)
  return response.data
}

export const changePassword = async (data) => {
  const response = await api.put('/user/password', {
    current_password: data.current,
    password: data.new,
    password_confirmation: data.confirm
  })
  return response.data
}
