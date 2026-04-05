// frontend/src/services/marketplace.js
import api from './api'

/**
 * Obtener todos los productos del mercado
 */
export const getProducts = async (filters = {}) => {
  const response = await api.get('/marketplace/products', { params: filters })
  return response.data
}

/**
 * Obtener un solo producto
 */
export const getProductDetail = async (id) => {
  const response = await api.get(`/marketplace/products/${id}`)
  return response.data
}

/**
 * Publicar un producto nuevo
 * @param {FormData} productData - Usa FormData para las imágenes
 */
export const createProduct = async (productData) => {
  const response = await api.post('/marketplace/products', productData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return response.data
}

/**
 * Actualizar producto (Vendedor)
 */
export const updateProduct = async (id, data) => {
  const response = await api.patch(`/marketplace/products/${id}`, data)
  return response.data
}

/**
 * Marcar producto como vendido o eliminar
 */
export const deleteProduct = async (id) => {
  const response = await api.delete(`/marketplace/products/${id}`)
  return response.data
}

/**
 * Añadir/Quitar pregunta pública
 */
export const askQuestion = async (productId, text) => {
  const response = await api.post(`/marketplace/products/${productId}/questions`, { text })
  return response.data
}

export const replyQuestion = async (questionId, text) => {
  const response = await api.post(`/marketplace/questions/${questionId}/reply`, { text })
  return response.data
}

/**
 * Añadir a favoritos
 */
export const toggleFavorite = async (productId) => {
  const response = await api.post(`/marketplace/products/${productId}/favorite`)
  return response.data
}
