// frontend/src/services/comments.js
import api from './api'

export const getComments = async (postId) => {
  const response = await api.get(`/posts/${postId}/comments`)
  return response.data.comments || response.data
}

export const addComment = async (postId, contenido) => {
  const response = await api.post(`/posts/${postId}/comments`, { contenido })
  return response.data.comment || response.data
}

export const deleteComment = async (postId, commentId) => {
  const response = await api.delete(`/posts/${postId}/comments/${commentId}`)
  return response.data
}

export const toggleCommentLike = async (postId, commentId) => {
  const response = await api.post(`/posts/${postId}/comments/${commentId}/like`)
  return response.data
}

export const addReply = async (postId, commentId, contenido) => {
  const response = await api.post(`/posts/${postId}/comments/${commentId}/replies`, { contenido })
  return response.data.reply || response.data
}

export const deleteReply = async (postId, commentId, replyId) => {
  const response = await api.delete(`/posts/${postId}/comments/${commentId}/replies/${replyId}`)
  return response.data
}

export const toggleReplyLike = async (replyId) => {
  const response = await api.post(`/comments/replies/${replyId}/like`)
  return response.data
}