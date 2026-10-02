// frontend/src/services/mercadoUT.js
import api from './api'

const BASE = '/mercado-ut'
const COORD = '/coordinator/mercado-ut'

// ─── CATEGORÍAS ────────────────────────────────────────────────

export const getUTCategories = () =>
  api.get(`${BASE}/categorias`).then(r => r.data)

// ─── COORDINADOR ───────────────────────────────────────────────

export const getUTProducts = (params = {}) =>
  api.get(COORD, { params }).then(r => r.data)

export const createUTProduct = (formData) =>
  api.post(COORD, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
    .then(r => r.data)

export const updateUTProduct = (id, formData) => {
  formData.append('_method', 'PUT')
  return api.post(`${COORD}/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
    .then(r => r.data)
}

export const deleteUTProduct = (id) =>
  api.delete(`${COORD}/${id}`).then(r => r.data)

export const getProductQuestions = (id) =>
  api.get(`${COORD}/${id}/preguntas`).then(r => r.data)

export const answerQuestion = (productId, questionId, respuesta) =>
  api.post(`${COORD}/${productId}/preguntas/${questionId}/responder`, { respuesta })
    .then(r => r.data)

// ─── ESTUDIANTES ───────────────────────────────────────────────

export const getPublicUTProducts = (params = {}) =>
  api.get(BASE, { params }).then(r => r.data)

export const getPublicUTProduct = (id) =>
  api.get(`${BASE}/${id}`).then(r => r.data)

export const askUTQuestion = (productId, pregunta) =>
  api.post(`${BASE}/${productId}/preguntar`, { pregunta }).then(r => r.data)
