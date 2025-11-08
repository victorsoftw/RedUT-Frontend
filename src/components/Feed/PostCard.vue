<!-- frontend/src/components/Feed/PostCard.vue -->
<template>
  <article class="post-card">
    
    <!-- Header del post -->
    <div class="post-header">
      <img :src="post.user.foto || '/default-avatar.png'" alt="Avatar" class="post-avatar" />
      <div class="post-user-info">
        <h4 class="post-user-name">{{ post.user.nombre }}</h4>
        <p class="post-meta">
          <span class="post-career">{{ post.user.carrera }}</span>
          <span class="post-separator">·</span>
          <span class="post-time">{{ formatTime(post.created_at) }}</span>
        </p>
      </div>
      <button class="post-menu-btn">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="5" r="2"/>
          <circle cx="12" cy="12" r="2"/>
          <circle cx="12" cy="19" r="2"/>
        </svg>
      </button>
    </div>

    <!-- Contenido del post -->
    <div class="post-content">
      <p class="post-text">{{ post.texto }}</p>
      
      <!-- Imágenes del post -->
      <div v-if="post.images && post.images.length > 0" class="post-images">
        <img 
          v-for="(image, index) in post.images" 
          :key="index"
          :src="image.imagen_url" 
          :alt="`Imagen ${index + 1}`"
          class="post-image"
        />
      </div>

      <!-- Video del post -->
      <div v-if="post.tiene_video" class="post-video">
        <div class="video-placeholder">
          📹 Video
        </div>
      </div>
    </div>

    <!-- Estadísticas -->
    <div class="post-stats">
      <button class="stat-item">
        <span class="stat-icon">❤️</span>
        <span>{{ post.likes_count }}</span>
      </button>
      <button class="stat-item">
        <span>{{ post.comments_count }} comentarios</span>
      </button>
      <button class="stat-item">
        <span>{{ post.shares_count }} compartidos</span>
      </button>
    </div>

    <!-- Acciones -->
    <div class="post-actions">
      <button 
        :class="['action-button', { liked: post.liked_by_me }]" 
        @click="$emit('like', post.id)"
      >
        <svg viewBox="0 0 24 24" :fill="post.liked_by_me ? '#e41e3f' : 'none'" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
        </svg>
        <span>{{ post.liked_by_me ? 'Me gusta' : 'Me gusta' }}</span>
      </button>
      
      <button class="action-button" @click="$emit('comment', post.id)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
        </svg>
        <span>Comentar</span>
      </button>
      
      <button class="action-button" @click="$emit('share', post.id)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/>
        </svg>
        <span>Compartir</span>
      </button>
    </div>

  </article>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

defineProps({
  post: {
    type: Object,
    required: true
  }
})

defineEmits(['like', 'comment', 'share'])

const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = Math.floor((now - date) / 1000) // diferencia en segundos

  if (diff < 60) return 'Justo ahora'
  if (diff < 3600) return `Hace ${Math.floor(diff / 60)} min`
  if (diff < 86400) return `Hace ${Math.floor(diff / 3600)} h`
  if (diff < 604800) return `Hace ${Math.floor(diff / 86400)} d`
  
  return date.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })
}
</script>

<style scoped>
.post-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

/* === HEADER === */
.post-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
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
  color: #050505;
}

.post-meta {
  font-size: 0.8rem;
  color: #65676b;
  margin: 0.2rem 0 0 0;
}

.post-career {
  color: #00b49d;
  font-weight: 500;
}

.post-separator {
  margin: 0 0.3rem;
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

/* === CONTENT === */
.post-content {
  padding: 0 1rem 1rem;
}

.post-text {
  color: #050505;
  line-height: 1.5;
  margin: 0 0 1rem 0;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.post-images {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 0.5rem;
  margin-top: 0.75rem;
}

.post-image {
  width: 100%;
  border-radius: 8px;
  object-fit: cover;
  cursor: pointer;
  transition: transform 0.2s;
}

.post-image:hover {
  transform: scale(1.02);
}

.post-video {
  margin-top: 0.75rem;
}

.video-placeholder {
  background: #f0f2f5;
  border-radius: 8px;
  padding: 3rem;
  text-align: center;
  color: #65676b;
  font-size: 1.5rem;
}

/* === STATS === */
.post-stats {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.5rem 1rem;
  border-top: 1px solid #e4e6eb;
  border-bottom: 1px solid #e4e6eb;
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

.stat-icon {
  font-size: 1rem;
}

/* === ACTIONS === */
.post-actions {
  display: flex;
  padding: 0.25rem 1rem 0.5rem;
  gap: 0.5rem;
}

.action-button {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.5rem;
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  color: #65676b;
  font-weight: 600;
  font-size: 0.9rem;
  transition: background 0.2s;
}

.action-button:hover {
  background: #f0f2f5;
}

.action-button.liked {
  color: #e41e3f;
}

.action-button svg {
  width: 20px;
  height: 20px;
}

/* === RESPONSIVE === */
@media (max-width: 480px) {
  .post-header {
    padding: 0.75rem;
  }

  .post-content {
    padding: 0 0.75rem 0.75rem;
  }

  .action-button span {
    display: none;
  }
}
</style>