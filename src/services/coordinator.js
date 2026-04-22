// frontend/src/services/coordinator.js
import api from './api'

/**
 * MOCK SERVICES
 * Estos servicios están preparados para enchufarse al backend cuando los endpoints estén listos.
 */

// ============================================
// DASHBOARD & ESTADÍSTICAS (Módulo 4)
// ============================================

export const getDashboardStats = async () => {
  // TODO: Reemplazar con endpoint real cuando esté listo
  // const response = await api.get('/coordinador/stats')
  // return response.data

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        total_eventos: 15,
        total_noticias: 42,
        vistas_eventos: 3240,
        vistas_noticias: 8900,
        interacciones_eventos: 450,
        interacciones_noticias: 1200
      })
    }, 800)
  })
}

// ============================================
// EVENTOS (Módulo 2)
// ============================================

export const getMisEventos = async () => {
  // TODO: const response = await api.get('/coordinador/eventos')
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          id: 1,
          titulo: 'Torneo de Robótica 2026',
          descripcion: 'Gran torneo interno de la DITI para elegir a nuestros representantes nacionales.',
          fecha: '2026-05-20',
          ubicacion: 'Laboratorio de Sistemas',
          categoria: 'académico',
          estado: 'activo',
          imagenes: []
        }
      ])
    }, 600)
  })
}

export const createEvento = async (formData) => {
  // TODO: const response = await api.post('/coordinador/eventos', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
  console.log('Enviando evento al servidor...', Object.fromEntries(formData))
  return new Promise((resolve) => setTimeout(resolve, 1000))
}

export const deleteEvento = async (id) => {
  // TODO: await api.delete(`/coordinador/eventos/${id}`)
  console.log('Eliminando evento...', id)
  return new Promise((resolve) => setTimeout(resolve, 500))
}

// ============================================
// NOTICIAS Y ANUNCIOS (Módulo 3)
// ============================================

export const getMisNoticias = async () => {
  // TODO: const response = await api.get('/coordinador/noticias')
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          id: 1,
          titulo: 'Becas de Manutención Abiertas',
          descripcion: 'Se ha abierto la convocatoria oficial. Favor de entregar papeles en ventanilla.',
          tipo: 'anuncio', // noticia, anuncio
          estado: 'activo',
          urgente: true
        }
      ])
    }, 600)
  })
}

export const createNoticia = async (formData) => {
  // TODO: const response = await api.post('/coordinador/noticias', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
  console.log('Enviando noticia al servidor...', Object.fromEntries(formData))
  return new Promise((resolve) => setTimeout(resolve, 1000))
}

export const deleteNoticia = async (id) => {
  // TODO: await api.delete(`/coordinador/noticias/${id}`)
  console.log('Eliminando noticia...', id)
  return new Promise((resolve) => setTimeout(resolve, 500))
}

// ============================================
// PERFIL (Módulo 5)
// ============================================

export const updatePerfil = async (data) => {
  // TODO: const response = await api.put('/coordinador/perfil', data)
  console.log('Actualizando perfil...', data)
  return new Promise((resolve) => setTimeout(resolve, 1000))
}

export const changePassword = async (data) => {
  // TODO: const response = await api.post('/coordinador/password', data)
  console.log('Actualizando password...', data)
  return new Promise((resolve) => setTimeout(resolve, 1000))
}
