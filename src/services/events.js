// frontend/src/services/events.js
import api from './api'

/**
 * Obtener listado combinado de noticias y eventos
 * o filtrado por `type` (news, event)
 */
export const getNewsAndEvents = async (filters = {}) => {
  try {
    const [eventsRes, newsRes] = await Promise.all([
      api.get('/events', { params: filters }),
      api.get('/news', { params: filters })
    ]);
    
    let events = eventsRes.data?.data || eventsRes.data || [];
    let news = newsRes.data?.data || newsRes.data || [];
    
    events = events.map(e => ({ ...e, type: 'event', event_date: e.fecha_inicio, title: e.titulo, description: e.descripcion, location: e.lugar, author: e.created_by_user || e.created_by_name || e.created_by }));
    news = news.map(n => ({ ...n, type: 'news', title: n.titulo, description: n.contenido, author: n.created_by_user || n.created_by_name || n.created_by }));
    
    const combined = [...events, ...news].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    return combined;
  } catch (error) {
    console.error("Error fetching news and events:", error);
    return [];
  }
}

/**
 * Obtener detalles completos de un evento/noticia
 */
export const getEventDetail = async (id) => {
  const response = await api.get(`/events/${id}`)
  return response.data
}

/**
 * Reaccionar a un evento o noticia
 */
export const reactToEvent = async (id, type = 'event', emoji) => {
  const endpoint = type === 'news' ? `/news/${id}/react` : `/events/${id}/react`;
  const response = await api.post(endpoint, { reaction: emoji })
  return response.data
}

/**
 * Quitar reacción de un evento o noticia
 */
export const removeReactionFromEvent = async (id, type = 'event') => {
  const endpoint = type === 'news' ? `/news/${id}/react` : `/events/${id}/react`;
  const response = await api.post(endpoint, { reaction: null })
  return response.data
}

/**
 * Comentar en un evento/noticia
 */
export const commentOnEvent = async (id, text) => {
  const response = await api.post(`/events/${id}/comments`, { text })
  return response.data
}

/**
 * Asistir/Marcar interés en el evento (Opcional si lo requiere el backend)
 */
export const attendEvent = async (id, status = 'attending') => {
  const response = await api.post(`/events/${id}/attend`, { status })
  return response.data
}

/**
 * Incrementar la vista de un evento o noticia
 */
export const incrementView = async (id, type) => {
  // Asumiendo que el backend crea /events/{id}/increment-view y /news/{id}/increment-view
  const endpoint = type === 'news' ? `/news/${id}/increment-view` : `/events/${id}/increment-view`;
  try {
    const response = await api.post(endpoint)
    return response.data
  } catch (e) {
    console.error("Error incrementando vistas", e)
  }
}
