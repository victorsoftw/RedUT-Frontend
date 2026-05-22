// frontend/src/services/reports.js
import api from './api'

/**
 * Enviar un nuevo reporte.
 * targetType values (frontend): 'user'|'post'|'comment'|'message'|'chat_global'|'product'
 */
export const submitReport = async (reportData) => {
  // Frontend type → backend tipo_reporte enum
  const typeMap = {
    'user':        'usuario',
    'post':        'post',
    'comment':     'comentario',
    'message':     'mensaje',
    'chat_global': 'chat_global',
    'product':     'producto',
  }

  const payload = {
    tipo_reporte: typeMap[reportData.type] || reportData.type,
    razon:        reportData.reason,
    descripcion:  reportData.description || null,
  }

  // Attach the correct FK field
  if (reportData.type === 'user')        payload.reported_user_id = reportData.target_id
  if (reportData.type === 'post')        payload.post_id           = reportData.target_id
  if (reportData.type === 'comment')     payload.comment_id        = reportData.target_id
  if (reportData.type === 'message')     payload.message_id        = reportData.target_id
  if (reportData.type === 'chat_global') payload.global_message_id = reportData.target_id
  if (reportData.type === 'product')     payload.product_id        = reportData.target_id

  const response = await api.post('/reports', payload)
  return response.data
}
