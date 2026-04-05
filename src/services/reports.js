// frontend/src/services/reports.js
import api from './api'

/**
 * Enviar un nuevo reporte
 * @param {Object} reportData - { type: 'user'|'post'|'comment'|'message', target_id: Number, reason: String, description: String }
 */
export const submitReport = async (reportData) => {
  const response = await api.post('/reports', reportData)
  return response.data
}
