<!-- frontend/src/components/Events/EventInteractions.vue -->
<template>
  <div class="event-interactions">
    <!-- Estadísticas -->
    <div v-if="localReactionsTotal > 0 || totalComments > 0" class="post-stats">
      <!-- Reacciones separadas -->
      <div v-if="localReactionsTotal > 0" class="stat-item reactions-stat" @click="showReactionsModal = true" style="cursor: pointer" title="Ver quién reaccionó">
        <span class="stat-reactions-icons">
          <span v-for="(count, emoji) in localReactions" :key="emoji" class="reaction-badge">
            {{ emoji }} {{ count }}
          </span>
        </span>
      </div>
      
      <!-- Comentarios -->
      <button v-if="totalComments > 0" class="stat-item" @click="toggleComments">
        <span>{{ totalComments }} comentario{{ totalComments !== 1 ? 's' : '' }}</span>
      </button>
    </div>

    <!-- Acciones -->
    <div class="post-actions">
      <div class="action-wrapper" v-if="canReactComputed">
        <button 
          :class="['action-button', { reacted: localUserReaction }]" 
          @click="toggleReactionPicker"
        >
          <span v-if="localUserReaction" class="reaction-display">
            {{ localUserReaction }}
          </span>
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
          </svg>
          <span>{{ getReactionText() }}</span>
        </button>
      </div>
      
      <button class="action-button" @click="toggleComments">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
        </svg>
        <span>Comentar</span>
      </button>
    </div>

    <teleport to="body">
      <ReactionPicker
        v-if="showReactionPicker"
        @react="handleReaction"
        @close="closeReactionPicker"
      />
    </teleport>

    <!-- Modales Telesportados -->
    <Teleport to="body">
      <!-- Modal Reacciones -->
      <ReactionsModal
        v-if="showReactionsModal"
        :postId="item.id"
        :targetType="item.type"
        :totalReactions="localReactionsTotal"
        @close="showReactionsModal = false"
      />
    </Teleport>

    <transition name="slide">
      <CommentSection
        v-if="showComments"
        :post-id="item.id"
        :target-type="item.type"
        :can-react="canReactComputed"
        :can-like-comments="canLikeComments"
        @commented="handleCommented"
        @commentDeleted="handleCommentDeleted"
        @replyAdded="handleReplyAdded"
        @replyDeleted="handleReplyDeleted"
      />
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import CommentSection from '../Feed/CommentSection.vue'
import ReactionPicker from '../Feed/ReactionPicker.vue'
import ReactionsModal from '../Feed/ReactionsModal.vue'
import { reactToEvent, removeReactionFromEvent } from '@/services/events'

const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  canReact: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['update:item'])

const user = JSON.parse(localStorage.getItem('user') || '{}');
const isCoordinator = Number(user.rol_id) === 3 || user.rol === 'coordinador';

const canReactComputed = computed(() => props.canReact && !isCoordinator);
const canLikeComments = computed(() => !isCoordinator);

const showComments = ref(false)
const showReactionPicker = ref(false)
const showReactionsModal = ref(false)
const totalComments = ref(props.item.comments_count || 0)

// Estado local de reacciones
const localUserReaction = ref(props.item.user_reaction)
// Adaptamos event.reactions en caso de que venga como array
const initialReactions = Array.isArray(props.item.reactions) 
  ? {} 
  : { ...(props.item.reactions || {}) };

const localReactions = ref(initialReactions)
const localReactionsTotal = ref(props.item.reactions_total || 0)

const getReactionText = () => {
  if (localUserReaction.value) {
    const reactions = {
      '👍': 'Me gusta',
      '❤️': 'Me encanta',
      '😂': 'Me divierte',
      '😮': 'Me asombra',
      '😢': 'Me entristece',
      '😡': 'Me enoja',
      '👎': 'No me gusta'
    }
    return reactions[localUserReaction.value] || 'Reaccionar'
  }
  return 'Me gusta'
}

const toggleComments = () => {
  showComments.value = !showComments.value
}

const toggleReactionPicker = () => {
  showReactionPicker.value = !showReactionPicker.value
}

const closeReactionPicker = () => {
  showReactionPicker.value = false
}

const handleReaction = async (emoji) => {
  const oldReaction = localUserReaction.value
  try {
    const isRemoving = oldReaction === emoji
    
    // Actualizar INMEDIATAMENTE en el frontend
    if (oldReaction && localReactions.value[oldReaction]) {
      localReactions.value[oldReaction]--
      if (localReactions.value[oldReaction] === 0) {
        delete localReactions.value[oldReaction]
      }
      localReactionsTotal.value--
    }
    
    if (isRemoving) {
      localUserReaction.value = null
      // Enviar al backend
      await removeReactionFromEvent(props.item.id, props.item.type)
    } else {
      // Agregar nueva reacción
      if (!localReactions.value[emoji]) {
        localReactions.value[emoji] = 0
      }
      localReactions.value[emoji]++
      localReactionsTotal.value++
      localUserReaction.value = emoji
      
      // Enviar al backend
      await reactToEvent(props.item.id, props.item.type, emoji)
    }
    
  } catch (error) {
    console.error('Error al reaccionar:', error)
    // Revertir si falla
    if (oldReaction) {
      localUserReaction.value = oldReaction
      localReactions.value[oldReaction] = (localReactions.value[oldReaction] || 0) + 1
      localReactionsTotal.value++
    }
  }
}

const handleCommented = () => {
  totalComments.value++
}

const handleCommentDeleted = (count) => {
  const numCount = typeof count === 'number' ? count : 1;
  if (totalComments.value >= numCount) {
    totalComments.value -= numCount
  } else {
    totalComments.value = 0
  }
}

const handleReplyAdded = () => {
  totalComments.value++
}

const handleReplyDeleted = () => {
  if (totalComments.value > 0) {
    totalComments.value--
  }
}
</script>

<style scoped>
.event-interactions {
  margin-top: 1rem;
  border-top: 1px solid var(--border-color);
  padding-top: 0.5rem;
}

.post-stats {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0.5rem;
  border-bottom: 1px solid var(--border-color);
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.stat-item {
  background: transparent;
  border: none;
  padding: 0;
  display: flex;
  align-items: center;
  gap: 0.3rem;
  color: #65676b;
  font-size: 0.85rem;
  cursor: pointer;
  transition: color 0.2s;
}

.stat-item:hover {
  color: #050505;
}

.stat-reactions-icons {
  display: flex;
  gap: 0.2rem;
}

.reaction-badge {
  font-size: 1rem;
}

.post-actions {
  display: flex;
  padding: 0.25rem 1rem 0.5rem;
  gap: 0.5rem;
}

.action-wrapper {
  flex: 1;
}

.action-button {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  background: transparent;
  border: none;
  padding: 0.6rem;
  border-radius: 8px;
  color: var(--text-secondary);
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.2s;
}

.action-button:hover {
  background: var(--hover-bg);
}

.action-button.reacted {
  color: #03837b;
}

.reaction-display {
  font-size: 1.25rem;
}

.action-button svg {
  width: 20px;
  height: 20px;
}

.slide-enter-active, .slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from, .slide-leave-to {
  opacity: 0;
  max-height: 0;
}

@media (max-width: 480px) {
  .action-button span:not(.reaction-display) {
    display: none;
  }
}
</style>
