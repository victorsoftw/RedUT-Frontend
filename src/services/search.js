// frontend/src/services/search.js
import api from './api'

/**
 * Búsqueda predictiva/rápida para el autocompletado en el NavBar
 */
export const quickSearch = async (query) => {
  if (!query) return []
  const response = await api.get('/search/quick', { params: { q: query } })
  return response.data.results || []
}

/**
 * Búsqueda detallada para la vista completa de resultados
 */
export const fullSearch = async (query, filters = {}) => {
  const response = await api.get('/search', { 
    params: { q: query, ...filters } 
  })
  return response.data
}

/**
 * Obtener historial de búsqueda reciente
 */
export const getSearchHistory = async () => {
  const response = await api.get('/search/history')
  return response.data.history || []
}

/**
 * Limpiar historial de búsqueda
 */
export const clearSearchHistory = async () => {
  const response = await api.delete('/search/history')
  return response.data
}

/**
 * Guardar un término en el historial
 */
export const saveSearchTerm = async (query) => {
  if (!query) return
  await api.post('/search/history', { query })
}
