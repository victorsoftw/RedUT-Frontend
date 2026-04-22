// frontend/src/services/search.js
import api from './api'

/**
 * Búsqueda predictiva/rápida para el autocompletado en el NavBar
 */
export const quickSearch = async (query) => {
  if (!query) return []
  // Realiza búsquedas puntuales a usuarios para un quicksearch
  const response = await api.get('/search/users', { params: { q: query, limit: 5 } })
  return response.data || []
}

/**
 * Búsqueda detallada para la vista completa de resultados
 */
export const fullSearch = async (query, filters = {}) => {
  const filterType = filters.type || 'all';
  const queryParams = { q: query, carrera: filters.carrera };
  
  try {
    let users = [];
    let posts = [];

    // Si busca personas o todo, usamos la ruta de usuarios (filtrando carrera si fue especificada)
    if (filterType === 'all' || filterType === 'users') {
      const respUsers = await api.get('/search/users', { params: queryParams });
      users = respUsers.data.users || respUsers.data || [];
    }

    // Si busca posts o todo, usamos la ruta de posts
    if (filterType === 'all' || filterType === 'posts') {
      const respPosts = await api.get('/search/posts', { params: { q: query } });
      posts = respPosts.data.posts || respPosts.data || [];
    }

    return { users, posts };
  } catch (error) {
    console.error("Error fetching search results:", error);
    return { users: [], posts: [] };
  }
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
