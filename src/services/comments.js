// frontend/src/services/comments.js
import api from './api'

const getBaseUrl = (id, type) => {
  if (type === 'event') return `/events/${id}`;
  if (type === 'news') return `/news/${id}`;
  return `/posts/${id}`;
}

export const getComments = async (postId, type = 'post') => {
  const response = await api.get(`${getBaseUrl(postId, type)}/comments`)
  return response.data.comments || response.data
}

export const addComment = async (postId, contenido, type = 'post') => {
  const textPayload = (type === 'event' || type === 'news') ? { text: contenido } : { contenido };
  const response = await api.post(`${getBaseUrl(postId, type)}/comments`, textPayload)
  return response.data.comment || response.data
}

export const deleteComment = async (postId, commentId, type = 'post') => {
  const response = await api.delete(`${getBaseUrl(postId, type)}/comments/${commentId}`)
  return response.data
}

export const toggleCommentLike = async (postId, commentId, type = 'post') => {
  // Try using the generic endpoint or specific if backend supports it
  // Assuming the backend has a generic comment like or event comment like.
  // Actually, let's try calling `${getBaseUrl(postId, type)}/comments/${commentId}/like`
  const response = await api.post(`${getBaseUrl(postId, type)}/comments/${commentId}/like`)
  return response.data
}

export const addReply = async (postId, commentId, contenido, type = 'post') => {
  const response = await api.post(`${getBaseUrl(postId, type)}/comments/${commentId}/replies`, { contenido })
  return response.data.reply || response.data
}

export const deleteReply = async (postId, commentId, replyId, type = 'post') => {
  const response = await api.delete(`${getBaseUrl(postId, type)}/comments/${commentId}/replies/${replyId}`)
  return response.data
}

export const toggleReplyLike = async (replyId, type = 'post') => {
  let endpoint = `/comments/replies/${replyId}/like`;
  if (type === 'event') {
    endpoint = `/events/comments/replies/${replyId}/like`;
  } else if (type === 'news') {
    endpoint = `/news/comments/replies/${replyId}/like`;
  }
  const response = await api.post(endpoint)
  return response.data
}