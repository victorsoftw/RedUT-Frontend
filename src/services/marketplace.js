// frontend/src/services/marketplace.js
import api from './api'

/**
 * Obtener todos los productos del mercado
 */
export const getProducts = async (filters = {}) => {
  const response = await api.get('/marketplace', { params: filters })
  return response.data
}

/**
 * Obtener los productos publicados por mí
 */
export const getMyProducts = async () => {
  const response = await api.get('/marketplace/my-products')
  return response.data.data || response.data || []
}

/**
 * Obtener un solo producto
 */
export const getProductDetail = async (id) => {
  const response = await api.get(`/marketplace/${id}`)
  return response.data
}

/**
 * Publicar un producto nuevo
 * @param {FormData} productData - Usa FormData para las imágenes
 */
export const createProduct = async (productData) => {
  const response = await api.post('/marketplace', productData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return response.data
}

/**
 * Actualizar producto (Vendedor)
 */
export const updateProduct = async (id, data) => {
  // Nota: si usas FormData con PUT en Laravel, a menudo requiere enviar un campo `_method: 'PUT'` usando POST.
  // Por precaución apuntamos a PUT, si falla envíalo por POST con append('_method', 'PUT').
  const response = await api.put(`/marketplace/${id}`, data)
  return response.data
}

/**
 * Marcar producto como vendido
 */
export const toggleStatus = async (id) => {
  const response = await api.post(`/marketplace/${id}/status`)
  return response.data
}

/**
 * Eliminar publicación de Marketplace
 */
export const deleteProduct = async (id) => {
  const response = await api.delete(`/marketplace/${id}`)
  return response.data
}

/**
 * Añadir/Quitar pregunta pública
 */
export const askQuestion = async (productId, text) => {
  const response = await api.post(`/marketplace/${productId}/questions`, { text })
  return response.data
}

/**
 * Responder a la pregunta
 */
export const replyQuestion = async (questionId, text) => {
  const response = await api.post(`/marketplace/questions/${questionId}/answer`, { text })
  return response.data
}

/**
 * Añadir a favoritos / Quitar de favoritos
 */
export const toggleFavorite = async (productId) => {
  const response = await api.post(`/marketplace/${productId}/favorite`)
  return response.data
}

/**
 * Obtener productos guardados / favoritos del usuario
 */
export const getSavedProducts = async () => {
  const response = await api.get('/marketplace/favorites')
  return response.data.data || response.data || []
}

/**
 * Calificar vendedor (Reviews)
 */
export const storeReview = async (productId, rating, comment) => {
  const response = await api.post(`/marketplace/${productId}/reviews`, { rating, comment })
  return response.data
}
