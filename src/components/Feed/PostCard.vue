<!-- frontend/src/components/Feed/PostCard.vue -->
<template>
  <article class="post-card">
    
    <!-- Header -->
    <div class="post-header">
      <router-link :to="`/perfil/${post.author.username}`" @click.prevent="lightboxSrc = authorAvatar">
        <img :src="authorAvatar" alt="Avatar" class="post-avatar" style="cursor: pointer;" />
      </router-link>
      <div class="post-user-info">
        <router-link :to="`/perfil/${post.author.username}`" class="post-user-name">
          {{ getAuthorDisplayName() }}
        </router-link>
        <p class="post-meta">
          <span v-if="post.author.universidad" class="post-uni">{{ post.author.universidad }}</span>
          <span v-if="post.alcance === 'universidad'" class="post-alcance" :title="`Solo la ven estudiantes de ${post.author.universidad || 'su universidad'}`">🏫 Solo {{ post.author.universidad || 'su universidad' }}</span>
          <span class="post-career">{{ post.author.carrera }}</span>
          <span class="post-separator">·</span>
          <span class="post-time">{{ post.created_at }}</span>
        </p>
      </div>
      
      <!-- Menú 3 puntos: siempre visible (eliminar si es mío, reportar si es ajeno) -->
      <div class="post-menu">
        <button class="post-menu-btn" @click="toggleMenu" :title="post.can_delete ? 'Opciones' : 'Reportar'">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="5" r="2"/>
            <circle cx="12" cy="12" r="2"/>
            <circle cx="12" cy="19" r="2"/>
          </svg>
        </button>
        
        <transition name="dropdown">
          <div v-if="showMenu" class="dropdown-menu">
            <button v-if="post.can_delete" class="dropdown-item delete" @click="handleDelete">
              🗑️ Eliminar publicación
            </button>
            <button v-if="!post.can_delete" class="dropdown-item report" @click="handleReport">
              🚩 Reportar publicación
            </button>
          </div>
        </transition>
      </div>
    </div>

    <!-- Contenido -->
    <div class="post-content">
      <p v-if="post.texto" class="post-text">{{ post.texto }}</p>
      
      <div v-if="post.images && post.images.length > 0" :class="getImageGridClass()">
        <img 
          v-for="(image, index) in post.images" 
          :key="index"
          :src="image.url || image" 
          :alt="`Imagen ${index + 1}`"
          class="post-image"
          @click="lightboxSrc = image.url || image"
          style="cursor: pointer;"
        />
      </div>

      <!-- Video corto (máximo 15 s) -->
      <div v-if="post.video?.url" class="post-video-wrapper" @click="togglePlay">
        <video
          ref="videoRef"
          :src="post.video.url"
          class="post-video"
          muted
          loop
          playsinline
          preload="metadata"
          disablepictureinpicture
        ></video>
        <span v-if="!playing" class="video-play-icon">▶</span>
        <button
          type="button"
          class="video-mute-btn"
          :aria-label="muted ? 'Activar sonido' : 'Silenciar'"
          @click.stop="toggleMute"
        >
          <VolumeX v-if="muted" :size="18" />
          <Volume2 v-else :size="18" />
        </button>
      </div>
    </div>

    <!-- Estadísticas -->
<div v-if="localReactionsTotal > 0 || totalComments > 0" class="post-stats">
  <!-- Reacciones separadas -->
  <div v-if="localReactionsTotal > 0" class="stat-item reactions-stat" @click="showReactionsModal = true" style="cursor: pointer" title="Ver quién reaccionó">
    <span class="stat-reactions-icons">
      <!-- CAMBIO: Mostrar emoji + contador -->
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
      <div class="action-wrapper">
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
        :postId="post.id"
        :totalReactions="localReactionsTotal"
        @close="showReactionsModal = false"
      />

      <!-- Modal Reporte -->
      <ReportModal
        v-if="showReportModal"
        target-type="post"
        :target-id="post.id"
        @close="showReportModal = false"
      />
    </Teleport>

    <transition name="slide">
      <CommentSection
        v-if="showComments"
        :post-id="post.id"
        @commented="handleCommented"
        @commentDeleted="handleCommentDeleted"
        @replyAdded="handleReplyAdded"
        @replyDeleted="handleReplyDeleted"
      />
    </transition>

    <!-- Lightbox -->
    <Teleport to="body">
      <div v-if="lightboxSrc" class="lightbox" @click="lightboxSrc = null">
        <div class="lightbox-close" @click="lightboxSrc = null">✕</div>
        <img :src="lightboxSrc" alt="Fullscreen Image" @click.stop />
      </div>
    </Teleport>

  </article>
</template>

<script setup>
import { ref, computed } from 'vue'
import CommentSection from './CommentSection.vue'
import CommentItem from './CommentItem.vue'
import ReactionPicker from './ReactionPicker.vue'
import ReactionsModal from './ReactionsModal.vue'
import ReportModal from '../Common/ReportModal.vue'
import { reactToPost, removeReaction } from '@/services/posts'
import { Volume2, VolumeX } from 'lucide-vue-next'
import { useAutoplayVideo } from '@/composables/useAutoplayVideo'

const props = defineProps({
  post: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['delete', 'updated', 'report'])

const showMenu = ref(false)
const showComments = ref(false)
const showReactionPicker = ref(false)
const showReactionsModal = ref(false)
const showReportModal = ref(false)
// Video estilo TikTok/Facebook: se reproduce solo al verse en pantalla
const { videoRef, playing, muted, togglePlay, toggleMute } = useAutoplayVideo()
const lightboxSrc = ref(null)
const totalComments = ref(props.post.comments_count || 0)

// Estado local de reacciones
const localUserReaction = ref(props.post.user_reaction)
const localReactions = ref({ ...props.post.reactions })
const localReactionsTotal = ref(props.post.reactions_total || 0)

const authorAvatar = computed(() => {
  if (!props.post.author?.foto) {
    const genero = props.post.author?.genero?.toLowerCase()
    if (genero === 'masculino') return '/avatar-male.svg'
    if (genero === 'femenino') return '/avatar-female.svg'
    return '/avatar-default.svg'
  }
  if (props.post.author.foto.startsWith('http')) return props.post.author.foto
  const apiUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
  return `${apiUrl}/media/file?path=${props.post.author.foto}`
})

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

const getImageGridClass = () => {
  const count = props.post.images?.length || 0
  if (count === 1) return 'post-images single'
  if (count === 2) return 'post-images double'
  if (count === 3) return 'post-images triple'
  return 'post-images grid'
}

const toggleMenu = () => {
  showMenu.value = !showMenu.value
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

const getAuthorDisplayName = () => {
  if (props.post.author?.show_name === false) {
    return props.post.author.username
  }
  const nombre = props.post.author?.nombre || ''
  const apellidos = props.post.author?.apellidos || ''
  return `${nombre} ${apellidos}`.trim() || props.post.author.username
}

const handleReaction = async (emoji) => {
  const oldReaction = localUserReaction.value
  try {
    const isRemoving = oldReaction === emoji
    
    // Actualizar INMEDIATAMENTE en el frontend
    // Si tenía reacción anterior, restarla
    if (oldReaction && localReactions.value[oldReaction]) {
      localReactions.value[oldReaction]--
      if (localReactions.value[oldReaction] === 0) {
        delete localReactions.value[oldReaction]
      }
      localReactionsTotal.value--
    }
    
    if (isRemoving) {
      localUserReaction.value = null
      // Enviar al backend (en background) para quitar la reacción
      await removeReaction(props.post.id)
    } else {
      // Agregar nueva reacción
      if (!localReactions.value[emoji]) {
        localReactions.value[emoji] = 0
      }
      localReactions.value[emoji]++
      localReactionsTotal.value++
      localUserReaction.value = emoji
      
      // Enviar al backend (en background)
      await reactToPost(props.post.id, emoji)
    }
    
  } catch (error) {
    console.error('Error al reaccionar:', error)
    
    // Revertir si falla
    if (oldReaction) {
      localUserReaction.value = oldReaction
      localReactions.value[oldReaction] = (localReactions.value[oldReaction] || 0) + 1
      localReactionsTotal.value++
    }
    if (localReactions.value[emoji]) {
      localReactions.value[emoji]--
      if (localReactions.value[emoji] === 0) {
        delete localReactions.value[emoji]
      }
      localReactionsTotal.value--
    }
  }
}

const handleDelete = () => {
  showMenu.value = false
  emit('delete', props.post.id)
}

const handleReport = () => {
  showMenu.value = false
  showReportModal.value = true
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
.post-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 1rem;
  margin-bottom: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.post-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  position: relative;
}

.post-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.post-user-info {
  flex: 1;
}

.post-user-name {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-main);
  text-decoration: none;
}

.post-user-name:hover {
  text-decoration: underline;
}

.post-meta {
  font-size: 0.8rem;
  color: var(--text-secondary);
  margin: 0.2rem 0 0 0;
}

.post-career {
  color: #03837b;
  font-weight: 500;
}

.post-alcance {
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  padding: 0 0.35rem;
  margin-right: 0.35rem;
  line-height: 1.4;
  vertical-align: 1px;
}

/* Universidad del autor (el feed "Todo" mezcla publicaciones de todas las UTs) */
.post-uni {
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 700;
  color: #fff;
  background: #03837b;
  border-radius: 4px;
  padding: 0 0.35rem;
  margin-right: 0.35rem;
  line-height: 1.4;
  vertical-align: 1px;
}

.post-separator {
  margin: 0 0.3rem;
}

.post-menu {
  position: relative;
}

.post-menu-btn {
  background: transparent;
  border: none;
  padding: 0.5rem;
  border-radius: 50%;
  cursor: pointer;
  color: #65676b;
  transition: background 0.2s;
}

.post-menu-btn:hover {
  background: #f0f2f5;
}

.post-menu-btn svg {
  width: 20px;
  height: 20px;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 0.5rem;
  background: white;
  border: 1px solid #e4e6eb;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  min-width: 200px;
  overflow: hidden;
  z-index: 10;
}

.dropdown-item {
  display: block;
  width: 100%;
  padding: 0.75rem 1rem;
  background: white;
  border: none;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s;
  font-size: 0.9rem;
  color: #050505;
}

.dropdown-item:hover {
  background: #f0f2f5;
}

.dropdown-item.delete {
  color: #e41e3f;
}

.dropdown-item.report {
  color: #f59e0b;
}

.post-content {
  padding: 0 1rem 1rem;
}

.post-text {
  font-size: 1rem;
  color: var(--text-main);
  margin-bottom: 0.75rem;
  white-space: pre-wrap;
  word-break: break-word;
}

.post-images {
  display: grid;
  gap: 0.25rem;
  margin-top: 0.75rem;
}

.post-images.single {
  grid-template-columns: 1fr;
}

.post-images.single .post-image {
  max-height: 500px;
}

.post-images.double {
  grid-template-columns: repeat(2, 1fr);
}

.post-images.triple {
  grid-template-columns: repeat(3, 1fr);
}

.post-images.grid {
  grid-template-columns: repeat(2, 1fr);
}

.post-image {
  width: 100%;
  height: 100%;
  min-height: 200px;
  max-height: 400px;
  object-fit: cover;
  border-radius: 4px;
  background: #f0f2f5;
}

.post-video-wrapper {
  position: relative;
  margin-top: 0.75rem;
  border-radius: 8px;
  overflow: hidden;
  background: #000;
  display: flex;
  justify-content: center;
  cursor: pointer;
}

.post-video {
  width: 100%;
  max-height: 560px;
  object-fit: contain;   /* videos verticales (celular) se ven completos */
  display: block;
  background: #000;
}

.video-play-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  font-size: 1.4rem;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-left: 4px;
  pointer-events: none;
}

.video-mute-btn {
  position: absolute;
  right: 0.6rem;
  bottom: 0.6rem;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: none;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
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

.dropdown-enter-active, .dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from, .dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.slide-enter-active, .slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from {
  opacity: 0;
  max-height: 0;
}

.slide-leave-to {
  opacity: 0;
  max-height: 0;
}

@media (max-width: 480px) {
  .action-button span:not(.reaction-display) {
    display: none;
  }
  
  .post-images.triple {
    grid-template-columns: repeat(2, 1fr);
  }
}

.lightbox {
  position: fixed;
  top: 0; left: 0; width: 100vw; height: 100vh;
  background: rgba(0,0,0,0.85);
  display: flex; align-items: center; justify-content: center;
  z-index: 9999;
}
.lightbox-close {
  position: absolute; top: 20px; right: 20px;
  color: white; font-size: 2rem; cursor: pointer;
}
.lightbox img {
  max-width: 90%; max-height: 90%;
  object-fit: contain; border-radius: 8px;
}
</style>


