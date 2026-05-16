// frontend/src/services/search.js
import api from './api'

/**
 * Búsqueda predictiva/rápida para el autocompletado en el NavBar
 * Busca usuarios + posts + marketplace simultáneamente
 */
export const quickSearch = async (query) => {
  if (!query || query.length < 2) return []

  try {
    const [usersRes, postsRes, marketRes] = await Promise.allSettled([
      api.get('/search/users', { params: { query, limit: 3 } }),
      api.get('/search/posts', { params: { query, limit: 2 } }),
      api.get('/search/marketplace', { params: { query, limit: 2 } })
    ])

    const results = []

    if (usersRes.status === 'fulfilled') {
      const users = usersRes.value.data.users || usersRes.value.data || []
      users.slice(0, 3).forEach(u => results.push({
        id: u.id,
        type: 'user',
        name: `${u.nombre} ${u.apellidos || ''}`.trim(),
        description: `@${u.username}`,
        foto: u.foto,
        username: u.username
      }))
    }

    if (postsRes.status === 'fulfilled') {
      const posts = postsRes.value.data.posts || postsRes.value.data || []
      posts.slice(0, 2).forEach(p => results.push({
        id: p.id,
        type: 'post',
        name: p.texto ? p.texto.slice(0, 60) + (p.texto.length > 60 ? '…' : '') : '(Publicación sin texto)',
        description: `Por @${p.author?.username || 'usuario'}`,
        foto: null,
        username: null
      }))
    }

    if (marketRes.status === 'fulfilled') {
      const products = marketRes.value.data.data || marketRes.value.data || []
      const arr = Array.isArray(products) ? products : (products.data || [])
      arr.slice(0, 2).forEach(p => results.push({
        id: p.id,
        type: 'product',
        name: p.titulo || 'Producto',
        description: `$${p.precio} · Marketplace`,
        foto: p.images?.[0] || null,
        username: null
      }))
    }

    return results
  } catch (error) {
    console.error('Error en quickSearch:', error)
    return []
  }
}

/**
 * Búsqueda detallada para la vista completa de resultados
 */
export const fullSearch = async (query, filters = {}) => {
  const filterType = filters.type || 'all'
  const results = { users: [], posts: [], products: [] }

  if (!query || query.length < 2) return results

  try {
    const requests = []

    if (filterType === 'all' || filterType === 'users') {
      requests.push(
        api.get('/search/users', { params: { query, search_by: 'username' } })
          .then(r => { results.users = r.data.users || r.data || [] })
          .catch(() => {})
      )
    }

    if (filterType === 'all' || filterType === 'posts') {
      requests.push(
        api.get('/search/posts', { params: { query } })
          .then(r => { results.posts = r.data.posts || r.data || [] })
          .catch(() => {})
      )
    }

    if (filterType === 'all' || filterType === 'marketplace') {
      requests.push(
        api.get('/search/marketplace', { params: { query } })
          .then(r => {
            const d = r.data.data || r.data
            results.products = Array.isArray(d) ? d : (d?.data || [])
          })
          .catch(() => {})
      )
    }

    await Promise.all(requests)
    return results
  } catch (error) {
    console.error('Error en fullSearch:', error)
    return results
  }
}

/**
 * Obtener historial de búsqueda reciente
 */
export const getSearchHistory = async () => {
  try {
    const response = await api.get('/search/history')
    return response.data.history || []
  } catch {
    return []
  }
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
  try {
    await api.post('/search/history', { query })
  } catch {}
}
