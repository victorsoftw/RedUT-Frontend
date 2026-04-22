<!-- frontend/src/components/Events/EventCard.vue -->
<template>
  <div class="event-card">
    <div class="event-header">
      <div class="author-info">
        <img :src="event.author?.foto || '/default-avatar.png'" class="author-avatar" />
        <div class="author-meta">
          <span class="author-name">{{ event.author?.nombre || event.author?.username }}</span>
          <span class="event-date">{{ formatDate(event.created_at) }}</span>
        </div>
      </div>
      <!-- Insignia dinàmica -->
      <div class="badge" :class="event.type === 'event' ? 'badge-event' : 'badge-news'">
        {{ event.type === 'event' ? '📅 Evento' : '📰 Noticia' }}
      </div>
    </div>

    <div class="event-content">
      <h3 class="event-title">{{ event.title }}</h3>
      
      <!-- Campos específicos de Eventos -->
      <div v-if="event.type === 'event'" class="event-details">
        <div class="detail-item">
          <span class="detail-icon">📍</span>
          <span><strong>Lugar:</strong> {{ event.location || 'Por definir' }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-icon">⏰</span>
          <span><strong>Fecha/Hora:</strong> {{ formatDateTime(event.event_date) }}</span>
        </div>
      </div>

      <p class="event-description">{{ event.description }}</p>

      <!-- Imágenes -->
      <div v-if="event.images && event.images.length > 0" class="event-images" :class="getImageGridClass()">
        <img v-for="(img, idx) in event.images" :key="idx" :src="img" class="event-image" />
      </div>
    </div>

    <div class="event-actions-bar">
      <!-- Reacciones (Misma lógica que PostCard pero adaptado) -->
      <div class="reactions-wrapper">
         <button class="action-btn" @click="toggleReaction">
           <span class="action-icon">{{ localUserReaction ? localUserReaction : '👍' }}</span>
           <span>{{ getReactionText() }}</span>
         </button>
         <span class="count-text" v-if="localReactionsTotal > 0">{{ localReactionsTotal }}</span>
      </div>

      <button class="action-btn" @click="showComments = !showComments">
        <span class="action-icon">💬</span>
        <span>Comentar ({{ totalComments }})</span>
      </button>

      <!-- Botón de asistencia si es evento -->
      <button v-if="event.type === 'event'" class="action-btn attend-btn" :class="{'attending': isAttending}" @click="toggleAttendance">
        <span class="action-icon">✋</span>
        <span>{{ isAttending ? 'Asistiré' : 'Asistir' }}</span>
      </button>
    </div>

    <!-- Comentarios (Usando el CommentSection ya construido para los Posts) -->
    <transition name="slide">
      <CommentSection 
        v-if="showComments" 
        :postId="event.id"
        target-type="event"
        @commented="handleCommented"
        @deleted="handleCommentDeleted" 
      />
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { reactToEvent, attendEvent } from '@/services/events'
import CommentSection from '@/components/Feed/CommentSection.vue'

const props = defineProps({
  event: {
    type: Object,
    required: true
  }
})

const showComments = ref(false)
const localUserReaction = ref(props.event.user_reaction)
const localReactionsTotal = ref(props.event.reactions_total || 0)
const totalComments = ref(props.event.comments_count || 0)
const isAttending = ref(props.event.is_attending || false)

const formatDate = (dateStr) => {
  if(!dateStr) return ''
  return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(dateStr))
}

const formatDateTime = (dateStr) => {
  if(!dateStr) return 'Por definir'
  return new Intl.DateTimeFormat('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(dateStr))
}

const getReactionText = () => {
  if (localUserReaction.value) return 'Me gusta'
  return 'Reaccionar'
}

const toggleReaction = async () => {
  try {
    const isAdding = !localUserReaction.value
    localUserReaction.value = isAdding ? '👍' : null
    localReactionsTotal.value += isAdding ? 1 : -1
    await reactToEvent(props.event.id, isAdding ? '👍' : null)
  } catch (error) {
    console.error(error)
    // revert
    localUserReaction.value = !localUserReaction.value ? '👍' : null
    localReactionsTotal.value += localUserReaction.value ? 1 : -1
  }
}

const toggleAttendance = async () => {
  const original = isAttending.value
  isAttending.value = !isAttending.value
  try {
    await attendEvent(props.event.id, isAttending.value ? 'attending' : 'none')
  } catch (error) {
    isAttending.value = original
    console.error(error)
  }
}

const handleCommented = () => {
  totalComments.value++
}

const handleCommentDeleted = () => {
  totalComments.value > 0 && totalComments.value--
}

const getImageGridClass = () => {
  const c = props.event.images?.length || 0
  if (c === 1) return 'single'
  if (c === 2) return 'double'
  if (c === 3) return 'triple'
  return 'grid'
}
</script>

<style scoped>
.event-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
  margin-bottom: 1.5rem;
  border: 1px solid #e4e6eb;
  overflow: hidden;
}

.event-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #f0f2f5;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.author-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
}

.author-name {
  display: block;
  font-weight: 600;
  color: #050505;
}

.event-date {
  font-size: 0.8rem;
  color: #65676b;
}

.badge {
  padding: 0.35rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: bold;
}

.badge-event {
  background: #e8f5e9;
  color: #2e7d32;
}

.badge-news {
  background: #e3f2fd;
  color: #1565c0;
}

.event-content {
  padding: 1rem;
}

.event-title {
  margin: 0 0 0.75rem 0;
  color: #050505;
  font-size: 1.25rem;
}

.event-details {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  border-left: 4px solid #03837b;
}

.detail-item {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  margin-bottom: 0.25rem;
  font-size: 0.95rem;
  color: #212121;
}

.event-description {
  color: #050505;
  line-height: 1.5;
  white-space: pre-wrap;
  margin-bottom: 1rem;
}

.event-images {
  display: grid;
  gap: 2px;
  border-radius: 8px;
  overflow: hidden;
}

.event-images.single { grid-template-columns: 1fr; }
.event-images.single img { max-height: 400px; }
.event-images.double { grid-template-columns: 1fr 1fr; }
.event-images.triple { grid-template-columns: 1fr 1fr 1fr; }
.event-images.grid { grid-template-columns: 1fr 1fr; }

.event-image {
  width: 100%;
  height: 100%;
  min-height: 250px;
  object-fit: cover;
  background: #f0f2f5;
}

.event-actions-bar {
  display: flex;
  padding: 0.5rem 1rem;
  border-top: 1px solid #f0f2f5;
  gap: 1rem;
}

.reactions-wrapper {
  display: flex;
  align-items: center;
}

.action-btn {
  flex: 1;
  background: transparent;
  border: none;
  font-weight: 600;
  color: #65676b;
  padding: 0.5rem;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: background 0.2s;
}

.action-btn:hover { background: #f0f2f5; }
.count-text { font-size: 0.85rem; color: #65676b; margin-left: -0.25rem; }

.attend-btn.attending {
  color: #03837b;
}
.attend-btn.attending:hover {
  background: rgba(0, 180, 157, 0.1);
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease-out;
}
.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
