<!-- frontend/src/components/Events/EventCard.vue -->
<template>
  <div class="event-card" @click="isExpanded = !isExpanded">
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
      
      <!-- Imágenes siempre visibles -->
      <div v-if="event.images && event.images.length > 0" class="event-images" :class="getImageGridClass()">
        <img v-for="(img, idx) in event.images" :key="idx" :src="img" class="event-image" />
      </div>

      <!-- Contenido expandible -->
      <transition name="slide">
        <div v-if="isExpanded" class="expanded-content">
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

          <!-- PDF Adicional si existe -->
          <div v-if="event.pdf" class="pdf-container">
            <a :href="getPdfUrl(event.pdf)" target="_blank" class="pdf-link" @click.stop>
              <i class="fas fa-file-pdf"></i> Ver documento adjunto
            </a>
          </div>
        </div>
      </transition>
      
      <div class="expand-hint">
        <span class="hint-icon">{{ isExpanded ? '▲' : '▼' }}</span>
        <span class="hint-text">{{ isExpanded ? 'Ocultar detalles' : 'Ver más información' }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  event: {
    type: Object,
    required: true
  }
})

const isExpanded = ref(false)

const formatDate = (dateStr) => {
  if(!dateStr) return ''
  return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(dateStr))
}

const formatDateTime = (dateStr) => {
  if(!dateStr) return 'Por definir'
  return new Intl.DateTimeFormat('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(dateStr))
}

const getPdfUrl = (pdfPath) => {
  if (!pdfPath) return '#'
  if (pdfPath.startsWith('http')) return pdfPath
  const apiUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
  return `${apiUrl}/media/file?path=${pdfPath}`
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
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.event-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(0,0,0,0.08);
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
  margin-bottom: 0.5rem;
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

.expand-hint {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  color: #65676b;
  font-size: 0.85rem;
  padding-top: 0.75rem;
  margin-top: 0.5rem;
  border-top: 1px solid #f0f2f5;
}

.pdf-container {
  margin-top: 1rem;
  padding: 0.75rem;
  background: rgba(239, 68, 68, 0.05);
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 8px;
}

.pdf-link {
  color: #EF4444;
  text-decoration: none;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.pdf-link:hover { text-decoration: underline; }

.expanded-content {
  margin-top: 1rem;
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



