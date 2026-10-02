<!-- frontend/src/components/Feed/CommentSection.vue -->
<template>
  <div class="comment-section">
    
    <!-- Input para comentar -->
    <div class="comment-input-container">
      <div class="comment-input-wrapper">
        <textarea
          v-model="newComment"
          placeholder="Escribe un comentario..."
          class="comment-input"
          :class="{ 'input-blocked': commentFilterError }"
          rows="1"
          @input="autoResize"
          @keydown.enter.exact.prevent="handleSubmitComment"
          ref="commentInputRef"
        ></textarea>
        <div class="input-actions">
          <button class="emoji-btn" @click="showEmojiPicker = true" title="Agregar emoji">
            😊
          </button>
          <button 
            class="send-btn"
            @click="handleSubmitComment"
            :disabled="!newComment.trim() || submitting || commentFilterError"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
            </svg>
          </button>
        </div>
      </div>
      <p v-if="commentFilterError" class="comment-filter-error">
        <svg viewBox="0 0 24 24" fill="currentColor" style="width:12px;height:12px;flex-shrink:0"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1 14H9V9h2v6zm0-8H9V5h2v2z"/></svg>
        Lenguaje no permitido en RedUT
      </p>
    </div>

    <!-- Loading inicial -->
    <div v-if="loading" class="loading-state">
      <div class="spinner-small"></div>
      <span>Cargando comentarios...</span>
    </div>

    <!-- Lista de comentarios -->
    <div v-else-if="comments.length > 0" class="comments-list">
      <CommentItem
        v-for="comment in comments"
        :key="comment.id"
        :comment="comment"
        :post-id="postId"
        :target-type="targetType"
        :can-react="canReact"
        :can-like-comments="canLikeComments"
        @deleted="handleDeleteComment"
        @replied="handleReplyAdded"
        @replyDeleted="handleReplyDeleted"
      />
    </div>

    <!-- Empty state -->
    <div v-else class="empty-state">
      <p>Sé el primero en comentar</p>
    </div>

    <!-- Emoji Picker -->
    <teleport to="body">
      <EmojiPicker
        v-if="showEmojiPicker"
        @select="insertEmoji"
        @close="showEmojiPicker = false"
      />
    </teleport>

  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { getComments, addComment, deleteComment } from '@/services/comments'
import CommentItem from './CommentItem.vue'
import EmojiPicker from '../Common/EmojiPicker.vue'
import { checkContent } from '@/composables/useContentFilter'

const props = defineProps({
  postId: {
    type: Number,
    required: true
  },
  targetType: {
    type: String,
    default: 'post'
  },
  canReact: {
    type: Boolean,
    default: true
  },
  canLikeComments: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['commented', 'commentDeleted', 'replyAdded', 'replyDeleted'])

const comments = ref([])
const newComment = ref('')
const loading = ref(false)
const submitting = ref(false)
const showEmojiPicker = ref(false)
const commentInputRef = ref(null)
const commentFilterError = ref(false)

// Filtrar en tiempo real
watch(newComment, (val) => {
  if (!val.trim()) { commentFilterError.value = false; return }
  commentFilterError.value = !checkContent(val).clean
})

onMounted(() => {
  console.log('📌 CommentSection montado, postId:', props.postId)
  loadComments()
})

const loadComments = async () => {
  loading.value = true
  
  try {
    console.log('📥 Cargando comentarios del post:', props.postId)
    const response = await getComments(props.postId, props.targetType)
    
    console.log('📦 Respuesta del backend:', response)
    
    // Manejar diferentes formatos de respuesta
    if (Array.isArray(response)) {
      comments.value = response
    } else if (response.comments && Array.isArray(response.comments)) {
      comments.value = response.comments
    } else if (response.data && Array.isArray(response.data)) {
      comments.value = response.data
    } else {
      console.warn('⚠️ Formato de respuesta inesperado:', response)
      comments.value = []
    }
    
    console.log('✅ Comentarios cargados:', comments.value.length)
    
  } catch (error) {
    console.error('❌ Error al cargar comentarios:', error)
    console.error('Error completo:', error.response?.data || error.message)
    comments.value = []
  } finally {
    loading.value = false
  }
}

const autoResize = (event) => {
  const textarea = event.target
  textarea.style.height = 'auto'
  textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px'
}

const insertEmoji = (emoji) => {
  newComment.value += emoji
  if (commentInputRef.value) {
    commentInputRef.value.focus()
  }
}

const handleSubmitComment = async () => {
  if (!newComment.value.trim() || submitting.value || commentFilterError.value) return

  submitting.value = true

  try {
    console.log('📤 Enviando comentario:', newComment.value.trim())
    const response = await addComment(props.postId, newComment.value.trim(), props.targetType)
    
    console.log('✅ Respuesta crear comentario:', response)
    
    // Manejar diferentes formatos
    const newCommentData = response.comment || response
    
    if (newCommentData && newCommentData.id) {
      if (!newCommentData.user) {
        try {
          const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
          newCommentData.user = currentUser;
        } catch (e) {
          console.error(e)
        }
      }
      comments.value.push(newCommentData)
      emit('commented')
      console.log('✅ Comentario agregado a la lista')
    } else {
      console.warn('⚠️ Respuesta sin comentario válido:', response)
      // Recargar comentarios
      await loadComments()
    }
    
    newComment.value = ''
    if (commentInputRef.value) {
      commentInputRef.value.style.height = 'auto'
    }

  } catch (error) {
    console.error('❌ Error al crear comentario:', error)
    console.error('Error completo:', error.response?.data || error.message)
    alert('No se pudo crear el comentario: ' + (error.response?.data?.message || error.message))
  } finally {
    submitting.value = false
  }
}

const handleDeleteComment = async (commentId) => {
  try {
    const commentToDelete = comments.value.find(c => c.id === commentId)
    const repliesCount = commentToDelete && commentToDelete.replies ? commentToDelete.replies.length : (commentToDelete?.replies_count || 0)
    const totalDeleted = 1 + repliesCount

    await deleteComment(props.postId, commentId, props.targetType)
    comments.value = comments.value.filter(c => c.id !== commentId)
    emit('commentDeleted', totalDeleted)
  } catch (error) {
    console.error('❌ Error al eliminar comentario:', error)
    alert('No se pudo eliminar el comentario: ' + (error.response?.data?.message || error.message))
  }
}

const handleReplyAdded = () => {
  emit('replyAdded')
}

const handleReplyDeleted = () => {
  emit('replyDeleted')
}
</script>

<style scoped>
.comment-section {
  padding: 1rem;
  background: var(--bg-layout);
  border-top: 1px solid var(--border-color);
}

.comment-input-container {
  margin-bottom: 1rem;
  background: var(--bg-card);
  padding: 0.75rem;
  border-radius: 8px;
}

.comment-input-wrapper {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.comment-input {
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 18px;
  background: var(--bg-layout);
  color: var(--text-main);
  font-size: 0.9rem;
  font-family: inherit;
  resize: none;
  min-height: 36px;
  max-height: 120px;
  overflow-y: auto;
}

.input-blocked {
  border-color: #e41e3f !important;
}

.comment-filter-error {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.75rem;
  color: #e41e3f;
  margin: 0.25rem 0 0 0;
  padding: 0 0.25rem;
  animation: fadeInFilter 0.2s ease;
}

@keyframes fadeInFilter {
  from { opacity: 0; transform: translateY(-3px); }
  to   { opacity: 1; transform: translateY(0); }
}

.input-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.emoji-btn {
  background: transparent;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0.25rem 0.5rem;
  border-radius: 8px;
  transition: background 0.2s;
}

.emoji-btn:hover {
  background: var(--hover-bg);
}

.send-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--primary-color);
  color: white;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.send-btn:hover:not(:disabled) {
  background: var(--hover-bg);
  transform: scale(1.05);
}

.send-btn:disabled {
  background: var(--border-color);
  color: var(--text-secondary);
  cursor: not-allowed;
}

.send-btn svg {
  width: 20px;
  height: 20px;
}

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 2rem;
  color: var(--text-secondary);
}

.spinner-small {
  border: 3px solid var(--border-color);
  border-top: 3px solid var(--primary-color);
  border-radius: 50%;
  width: 20px;
  height: 20px;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.empty-state {
  text-align: center;
  padding: 2rem;
  color: var(--text-secondary);
}

.empty-state p {
  margin: 0;
  font-size: 0.9rem;
}
</style>


