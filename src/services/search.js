// frontend/src/services/search.js
import api from './api'

/**
 * Búsqueda predictiva para el NavBar
 */
export const quickSearch = async (query) => {
  if (!query || query.length < 2) return []

  try {
    const [usersRes, postsRes, marketRes, eventsRes, newsRes] = await Promise.allSettled([
      api.get('/search/users', { params: { query, limit: 3 } }),
      api.get('/search/posts', { params: { query, limit: 2 } }),
      api.get('/search/marketplace', { params: { query, limit: 2 } }),
      api.get('/events', { params: { limit: 2 } }),
      api.get('/news', { params: { limit: 2 } })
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
        description: `Por @${p.user?.username || p.author?.username || 'usuario'}`,
        foto: null,
        username: null
      }))
    }

    if (marketRes.status === 'fulfilled') {
      const d = marketRes.value.data.products || marketRes.value.data.data || marketRes.value.data || []
      const arr = Array.isArray(d) ? d : (d?.data || [])
      arr.slice(0, 2).forEach(p => results.push({
        id: p.id,
        type: 'product',
        name: p.titulo || 'Producto',
        description: `$${p.precio} · Marketplace`,
        foto: Array.isArray(p.images) ? p.images[0] : null,
        username: null
      }))
    }

    // Eventos que coincidan con query en título
    if (eventsRes.status === 'fulfilled') {
      const evs = eventsRes.value.data?.data || eventsRes.value.data || []
      evs.filter(e => e.titulo?.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 2).forEach(e => results.push({
          id: e.id,
          type: 'event',
          name: e.titulo,
          description: `Evento · ${e.categoria || ''}`,
          foto: e.imagen_portada ? (import.meta.env.VITE_API_URL.replace('/api', '') + '/media/file?path=' + e.imagen_portada) : null,
          username: null
        }))
    }

    // Noticias/anuncios que coincidan con query en título
    if (newsRes.status === 'fulfilled') {
      const nws = newsRes.value.data?.data || newsRes.value.data || []
      nws.filter(n => n.titulo?.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 2).forEach(n => results.push({
          id: n.id,
          type: 'news',
          name: n.titulo,
          description: `${n.tipo === 'anuncio' ? 'Anuncio' : 'Noticia'}`,
          foto: n.imagen_portada ? (import.meta.env.VITE_API_URL.replace('/api', '') + '/media/file?path=' + n.imagen_portada) : null,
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
 * Búsqueda detallada para SearchView
 */
export const fullSearch = async (query, filters = {}) => {
  const filterType = filters.type || 'all'
  const searchBy = filters.search_by || 'username'
  const results = { users: [], posts: [], products: [], events: [], news: [] }

  if (!query || query.length < 2) return results

  try {
    const requests = []

    if (filterType === 'all' || filterType === 'users') {
      requests.push(
        api.get('/search/users', { params: { query, search_by: searchBy } })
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
            // Backend devuelve { products: [...] }
            const d = r.data.products || r.data.data || r.data
            results.products = Array.isArray(d) ? d : (d?.data || [])
          })
          .catch(() => {})
      )
    }

    if (filterType === 'all' || filterType === 'events') {
      requests.push(
        api.get('/events')
          .then(r => {
            const all = r.data?.data || r.data || []
            results.events = all.filter(e =>
              e.titulo?.toLowerCase().includes(query.toLowerCase()) ||
              e.descripcion?.toLowerCase().includes(query.toLowerCase())
            )
          })
          .catch(() => {})
      )
    }

    if (filterType === 'all' || filterType === 'news') {
      requests.push(
        api.get('/news')
          .then(r => {
            const all = r.data?.data || r.data || []
            results.news = all.filter(n =>
              n.titulo?.toLowerCase().includes(query.toLowerCase()) ||
              n.contenido?.toLowerCase().includes(query.toLowerCase())
            )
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
