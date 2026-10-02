<!-- frontend/src/components/Feed/CommentItem.vue -->
<template>
  <div class="comment-item">
    <!-- Comentario principal -->
    <div class="comment-main">
      <router-link :to="`/perfil/${comment.user.username}`">
        <img :src="userAvatar" alt="Avatar" class="comment-avatar" />
      </router-link>
      
      <div class="comment-content">
        <div class="comment-bubble">
          <router-link :to="`/perfil/${comment.user.username}`" class="comment-username">
            {{ comment.user.nombre }} {{ comment.user.apellidos }}
          </router-link>
          <p class="comment-text">{{ comment.contenido }}</p>
        </div>
        
        <div class="comment-actions">
          <span class="comment-time">{{ formatDate(comment.created_at) }}</span>
          
          <button 
            v-if="canLikeComments"
            :class="['action-btn', { liked: isLiked }]" 
            @click="toggleLike"
          >
            Me gusta{{ likesCount > 0 ? ` (${likesCount})` : '' }}
          </button>
          <span v-else-if="likesCount > 0" class="comment-time" title="Me gusta">
            👍 {{ likesCount }}
          </span>
          
          <button class="action-btn" @click="toggleReplyInput">
            Responder
          </button>
          
          <button 
            v-if="comment.can_delete" 
            class="action-btn delete" 
            @click="handleDelete"
          >
            Eliminar
          </button>
        </div>

        <!-- Input de respuesta -->
        <transition name="fade">
          <div v-if="showReplyInput" class="reply-input-container">
            <div v-if="replyingToUser" class="replying-badge">
              Respondiendo a <span>@{{ replyingToUser }}</span>
              <button class="cancel-replying" @click="cancelReplyingTo">×</button>
            </div>
            <textarea
              v-model="replyText"
              :placeholder="replyingToUser ? `Responde a ${replyingToUser}...` : 'Escribe una respuesta...'"
              class="reply-input"
              :class="{ 'reply-blocked': replyFilterError }"
              rows="2"
              ref="replyInputRef"
              @keydown.enter.exact.prevent="handleReplySubmit"
            />
            <p v-if="replyFilterError" class="reply-filter-error">
              <svg viewBox="0 0 24 24" fill="currentColor" style="width:11px;height:11px"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1 14H9V9h2v6zm0-8H9V5h2v2z"/></svg>
              Lenguaje no permitido en RedUT
            </p>
            <div class="reply-input-actions">
              <button class="emoji-btn" @click="showEmojiPicker = true">😊</button>
              <button class="send-btn" @click="handleReplySubmit" :disabled="!replyText.trim() || replyFilterError">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                </svg>
              </button>
            </div>
          </div>
        </transition>

        <!-- Ver respuestas (colapsadas por defecto) -->
        <button 
          v-if="comment.replies_count > 0 && !showReplies" 
          class="view-replies-btn"
          @click="showReplies = true"
        >
          ━ Ver {{ comment.replies_count }} respuesta{{ comment.replies_count > 1 ? 's' : '' }}
        </button>

        <!-- Respuestas -->
        <transition name="fade">
          <div v-if="showReplies && replies.length > 0" class="replies-container">
            <div v-for="reply in replies" :key="reply.id" class="reply-item">
              <router-link :to="`/perfil/${reply.user.username}`">
                <img :src="getReplyAvatar(reply)" alt="Avatar" class="reply-avatar" />
              </router-link>
              
              <div class="reply-content">
                <div class="reply-bubble">
                  <router-link :to="`/perfil/${reply.user.username}`" class="reply-username">
                    {{ reply.user.nombre }} {{ reply.user.apellidos }}
                  </router-link>
                  <p class="reply-text">{{ reply.contenido }}</p>
                </div>
                
                <div class="reply-actions">
                  <span class="reply-time">{{ formatDate(reply.created_at) }}</span>
                  
                  <!-- ✅ Likes en respuestas -->
                  <button 
                    v-if="canLikeComments"
                    :class="['action-btn', { liked: reply.user_liked }]" 
                    @click="toggleReplyLike(reply)"
                  >
                    Me gusta{{ reply.likes_count > 0 ? ` (${reply.likes_count})` : '' }}
                  </button>
                  <span v-else-if="reply.likes_count > 0" class="reply-time" title="Me gusta">
                    👍 {{ reply.likes_count }}
                  </span>

                  <button class="action-btn" @click="handleReplyToReply(reply.user)">
                    Responder
                  </button>
                  
                  <button 
                    v-if="reply.can_delete" 
                    class="action-btn delete" 
                    @click="handleReplyDelete(reply.id)"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </div>

            <button v-if="comment.replies_count > 0" class="hide-replies-btn" @click="showReplies = false">
              Ocultar respuestas
            </button>
          </div>
        </transition>
      </div>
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
import { ref, computed, watch } from 'vue'
import EmojiPicker from '../Common/EmojiPicker.vue'
import { toggleCommentLike, addReply, deleteReply, toggleReplyLike as apiToggleReplyLike } from '@/services/comments'
import { checkContent } from '@/composables/useContentFilter'

const props = defineProps({
  comment: {
    type: Object,
    required: true
  },
  postId: {
    type: Number,
    required: true
  },
  canReact: {
    type: Boolean,
    default: true
  },
  targetType: {
    type: String,
    default: 'post'
  },
  canLikeComments: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['deleted', 'replied', 'replyDeleted'])

const isLiked = ref(props.comment.user_liked || false)
const likesCount = ref(props.comment.likes_count || 0)
const showReplyInput = ref(false)
const showReplies = ref(false)
const showEmojiPicker = ref(false)
const replyText = ref('')
const replies = ref(props.comment.replies || [])
const replyingToUser = ref(null)
const replyInputRef = ref(null)
const replyFilterError = ref(false)

watch(replyText, (val) => {
  if (!val.trim()) { replyFilterError.value = false; return }
  replyFilterError.value = !checkContent(val).clean
})

const getAvatarUrl = (foto, genero) => {
  if (foto) {
    if (foto.startsWith('http')) return foto
    const apiUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
    return `${apiUrl}/media/file?path=${foto}`
  }
  const g = genero?.toLowerCase()
  if (g === 'masculino') return '/avatar-male.svg'
  if (g === 'femenino') return '/avatar-female.svg'
  return '/avatar-default.svg'
}

const userAvatar = computed(() => {
  return getAvatarUrl(props.comment.user?.foto, props.comment.user?.genero)
})

const getReplyAvatar = (reply) => {
  return getAvatarUrl(reply.user?.foto, reply.user?.genero)
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return new Intl.DateTimeFormat('es-MX', {
      day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
    }).format(d)
  } catch(e) {
    return dateStr
  }
}

const toggleLike = async () => {
  try {
    const response = await toggleCommentLike(props.postId, props.comment.id, props.targetType)
    isLiked.value = response.liked
    likesCount.value = response.likes_count
  } catch (error) {
    console.error('Error al dar like:', error)
  }
}

const toggleReplyInput = () => {
  showReplyInput.value = !showReplyInput.value
  if (showReplyInput.value) {
    showReplies.value = true
    replyingToUser.value = null // reset default
    setTimeout(() => {
      if (replyInputRef.value) replyInputRef.value.focus()
    }, 100)
  }
}

const handleReplyToReply = (user) => {
  showReplyInput.value = true
  showReplies.value = true
  replyingToUser.value = user.username
  
  if (!replyText.value.startsWith(`@${user.username} `)) {
    replyText.value = `@${user.username} ` + replyText.value.replace(/^@[\w.]+ /, '')
  }

  setTimeout(() => {
    if (replyInputRef.value) {
      replyInputRef.value.focus()
      // Mover cursor al final
      const length = replyInputRef.value.value.length
      replyInputRef.value.setSelectionRange(length, length)
    }
  }, 100)
}

const cancelReplyingTo = () => {
  replyingToUser.value = null
  replyText.value = replyText.value.replace(/^@[\w.]+ /, '')
}

const handleReplySubmit = async () => {
  if (!replyText.value.trim() || replyFilterError.value) return

  try {
    const response = await addReply(props.postId, props.comment.id, replyText.value, props.targetType)
    
    const newReply = response.reply || response
    
    if (newReply && newReply.id) {
      if (!newReply.user) {
        try {
          const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
          newReply.user = currentUser;
        } catch (e) {
          console.error(e)
        }
      }
      replies.value.push(newReply)
      replyText.value = ''
      showReplyInput.value = false
      showReplies.value = true
      emit('replied')
    }
  } catch (error) {
    console.error('Error al responder:', error)
  }
}

// ✅ NUEVO: Like en respuestas
const toggleReplyLike = async (reply) => {
  try {
    const response = await apiToggleReplyLike(reply.id, props.targetType)
    reply.user_liked = response.liked
    reply.likes_count = response.likes_count
  } catch (error) {
    console.error('Error al dar like a respuesta:', error)
  }
}

const handleDelete = () => {
  emit('deleted', props.comment.id)
}

const handleReplyDelete = async (replyId) => {
  try {
    await deleteReply(props.postId, props.comment.id, replyId, props.targetType)
    replies.value = replies.value.filter(r => r.id !== replyId)
    emit('replyDeleted')
  } catch (error) {
    console.error('Error al eliminar respuesta:', error)
  }
}

const insertEmoji = (emoji) => {
  replyText.value += emoji
}
</script>

<style scoped>
.comment-item {
  margin-bottom: 1rem;
}

.comment-main {
  display: flex;
  gap: 0.75rem;
}

.comment-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.comment-content {
  flex: 1;
  min-width: 0;
}

.comment-bubble {
  background: var(--bg-layout);
  border-radius: 18px;
  padding: 0.5rem 0.75rem;
  display: inline-block;
  max-width: 100%;
}

.comment-username {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-main);
  text-decoration: none;
  display: block;
  margin-bottom: 0.2rem;
}

.comment-username:hover {
  text-decoration: underline;
}

.comment-text {
  margin: 0;
  font-size: 0.9rem;
  color: var(--text-main);
  word-wrap: break-word;
  white-space: pre-wrap;
}

.comment-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 0.25rem;
  padding-left: 0.75rem;
}

.comment-time {
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.action-btn {
  background: transparent;
  border: none;
  padding: 0;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  transition: color 0.2s;
}

.action-btn:hover {
  text-decoration: underline;
}

.action-btn.liked {
  color: var(--primary-color);
}

.action-btn.delete {
  color: var(--danger-color);
}

.reply-input-container {
  margin-top: 0.5rem;
  background: var(--bg-layout);
  border-radius: 18px;
  padding: 0.5rem;
  display: flex;
  flex-direction: column;
}

.replying-badge {
  font-size: 0.75rem;
  color: var(--text-secondary);
  margin-bottom: 0.3rem;
  padding: 0 0.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.replying-badge span {
  font-weight: 600;
  color: var(--primary-color);
}

.cancel-replying {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  font-size: 1rem;
  cursor: pointer;
  line-height: 1;
  padding: 0 4px;
}

.cancel-replying:hover {
  color: var(--danger-color);
}

.reply-input {
  width: 100%;
  border: none;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--text-main);
  resize: none;
  font-size: 0.9rem;
  font-family: inherit;
  outline: none;
  padding: 0.25rem 0.5rem;
  transition: border-color 0.2s;
}

.reply-blocked {
  border-bottom-color: #e41e3f !important;
}

.reply-filter-error {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.72rem;
  color: #e41e3f;
  margin: 0.1rem 0 0.25rem 0.5rem;
  animation: fadeInReplyFilter 0.2s ease;
}

@keyframes fadeInReplyFilter {
  from { opacity: 0; transform: translateY(-2px); }
  to   { opacity: 1; transform: translateY(0); }
}

.reply-input-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 0.25rem;
}

.emoji-btn {
  background: transparent;
  border: none;
  font-size: 1.25rem;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 50%;
  transition: background 0.2s;
}

.emoji-btn:hover {
  background: rgba(0, 0, 0, 0.05);
}

.send-btn {
  background: var(--primary-color);
  border: none;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s;
  color: white;
}

.send-btn:hover:not(:disabled) {
  background: var(--hover-bg);
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.send-btn svg {
  width: 18px;
  height: 18px;
}

.view-replies-btn {
  background: transparent;
  border: none;
  padding: 0.5rem 0.75rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  margin-top: 0.5rem;
  transition: color 0.2s;
}

.view-replies-btn:hover {
  color: var(--text-main);
}

.replies-container {
  margin-top: 0.75rem;
  padding-left: 1rem;
  border-left: 2px solid var(--border-color);
}

.reply-item {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.reply-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.reply-content {
  flex: 1;
  min-width: 0;
}

.reply-bubble {
  background: var(--bg-layout);
  border-radius: 14px;
  padding: 0.4rem 0.6rem;
  display: inline-block;
  max-width: 100%;
}

.reply-username {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-main);
  text-decoration: none;
  display: block;
  margin-bottom: 0.15rem;
}

.reply-username:hover {
  text-decoration: underline;
}

.reply-text {
  margin: 0;
  font-size: 0.85rem;
  color: var(--text-main);
  word-wrap: break-word;
  white-space: pre-wrap;
}

.reply-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 0.2rem;
  padding-left: 0.6rem;
}

.reply-time {
  font-size: 0.7rem;
  color: var(--text-secondary);
}

.hide-replies-btn {
  background: transparent;
  border: none;
  padding: 0.5rem 0.75rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  margin-top: 0.5rem;
  transition: color 0.2s;
}

.hide-replies-btn:hover {
  color: var(--text-main);
}

.fade-enter-active, .fade-leave-active {
  transition: all 0.3s ease;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>


