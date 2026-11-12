// frontend/src/services/posts.js
import api from './api'

/**
 * Obtener feed de posts
 * @param {string} filter - 'todos', 'siguiendo', 'mi_carrera'
 * @param {number} page - Número de página
 * @param {number} perPage - Items por página
 */
export const getPosts = async (filter = 'todos', page = 1, perPage = 10) => {
  const response = await api.get('/posts', {
    params: {
      filter,
      page,
      per_page: perPage
    }
  })
  return response.data
}

/**
 * Obtener un post específico
 */
export const getPost = async (postId) => {
  const response = await api.get(`/posts/${postId}`)
  return response.data
}

/** * Obtener posts de un usuario específico
 */
export const getUserPosts = async (userId) => {
  const response = await api.get(`/users/${userId}/posts`)
  return response.data
}

/**
 * Crear un nuevo post
 * @param {FormData} formData - Debe contener: texto, imagenes[] o video
 * @param {Function} onProgress - (opcional) recibe el porcentaje subido
 */
export const createPost = async (formData, onProgress = null) => {
  const response = await api.post('/posts', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    // Los videos tardan más en subir: sin límite de tiempo y con porcentaje de avance
    timeout: 0,
    onUploadProgress: (e) => {
      if (onProgress && e.total) onProgress(Math.round((e.loaded * 100) / e.total))
    }
  })
  return response.data
}

/**
 * Actualizar un post
 */
export const updatePost = async (postId, data) => {
  const response = await api.put(`/posts/${postId}`, data)
  return response.data
}

/**
 * Eliminar un post
 */
export const deletePost = async (postId) => {
  const response = await api.delete(`/posts/${postId}`)
  return response.data
}

/**
 * Dar/quitar like a un post
 */
export const toggleLike = async (postId) => {
  const response = await api.post(`/posts/${postId}/like`)
  return response.data
}

/**
 * Agregar reacción a un post (emoji)
 */
export const reactToPost = async (postId, emoji) => {
  const response = await api.post(`/posts/${postId}/react`, { emoji })
  return response.data
}

/**
 * Quitar reacción de un post
 */
export const removeReaction = async (postId) => {
  const response = await api.delete(`/posts/${postId}/react`)
  return response.data
}

// ============================================
// COMENTARIOS
// ============================================

/**
 * Obtener comentarios de un post
 */
export const getComments = async (postId) => {
  const response = await api.get(`/posts/${postId}/comments`)
  return response.data
}

/**
 * Crear un comentario
 */
export const createComment = async (postId, contenido) => {
  const response = await api.post(`/posts/${postId}/comments`, { contenido })
  return response.data
}

/**
 * Actualizar un comentario
 */
export const updateComment = async (postId, commentId, contenido) => {
  const response = await api.put(`/posts/${postId}/comments/${commentId}`, { contenido })
  return response.data
}

/**
 * Eliminar un comentario
 */
export const deleteComment = async (postId, commentId) => {
  const response = await api.delete(`/posts/${postId}/comments/${commentId}`)
  return response.data
}

/**
 * Dar/quitar like a un comentario
 */
export const toggleCommentLike = async (postId, commentId) => {
  const response = await api.post(`/posts/${postId}/comments/${commentId}/like`)
  return response.data
}

// ============================================
// RESPUESTAS A COMENTARIOS (HILOS)
// ============================================

/**
 * Responder a un comentario
 */
export const replyToComment = async (postId, commentId, contenido) => {
  const response = await api.post(`/posts/${postId}/comments/${commentId}/replies`, { contenido })
  return response.data
}

/**
 * Actualizar una respuesta
 */
export const updateReply = async (postId, commentId, replyId, contenido) => {
  const response = await api.put(`/posts/${postId}/comments/${commentId}/replies/${replyId}`, { contenido })
  return response.data
}

/**
 * Eliminar una respuesta
 */
export const deleteReply = async (postId, commentId, replyId) => {
  const response = await api.delete(`/posts/${postId}/comments/${commentId}/replies/${replyId}`)
  return response.data
}

export default {
  getPosts,
  getPost,
  getUserPosts,
  createPost,
  updatePost,
  deletePost,
  toggleLike,
  reactToPost,
  removeReaction,
  getComments,
  createComment,
  updateComment,
  deleteComment,
  toggleCommentLike,
  replyToComment,
  updateReply,
  deleteReply
}