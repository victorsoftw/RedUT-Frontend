// frontend/src/services/reports.js
import api from './api'

/**
 * Enviar un nuevo reporte
 * @param {Object} reportData - { type: 'user'|'post'|'comment'|'message', target_id: Number, reason: String, description: String }
 */
export const submitReport = async (reportData) => {
  const typeMap = {
    'user': 'usuario',
    'post': 'post',
    'comment': 'comentario',
    'message': 'mensaje',
    'global_message': 'global_message',
    'marketplace_product': 'marketplace_product'
  }

  const reasonMap = {
    'spam': 'spam',
    'harassment': 'acoso_bullying',
    'inappropriate': 'contenido_sexual',
    'hate_speech': 'lenguaje_ofensivo',
    'fake_account': 'suplantacion'
  }

  const payload = {
    tipo_reporte: typeMap[reportData.type] || reportData.type,
    razon: reasonMap[reportData.reason] || 'otro',
    descripcion: reportData.description
  }

  if (reportData.type === 'user') payload.reported_user_id = reportData.target_id;
  if (reportData.type === 'post') payload.post_id = reportData.target_id;
  if (reportData.type === 'comment') payload.comment_id = reportData.target_id;
  if (reportData.type === 'message') payload.message_id = reportData.target_id;
  if (reportData.type === 'global_message') payload.global_message_id = reportData.target_id;
  if (reportData.type === 'marketplace_product') payload.marketplace_product_id = reportData.target_id;

  const response = await api.post('/reports', payload)
  return response.data
}
