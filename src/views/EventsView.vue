<!-- frontend/src/views/EventsView.vue -->
<template>
  <div class="events-page">
    <!-- Header -->
    <div class="events-header">
      <h2>Vida Universitaria</h2>
      <p>Entérate de las últimas noticias y eventos de la institución</p>
    </div>

    <!-- Pestañas de filtrado -->
    <div class="tabs-container">
      <button class="tab-btn" :class="{ active: currentTab === 'all' }" @click="currentTab = 'all'">Todo</button>
      <button class="tab-btn" :class="{ active: currentTab === 'news' }" @click="currentTab = 'news'">Noticias</button>
      <button class="tab-btn" :class="{ active: currentTab === 'events' }" @click="currentTab = 'events'">Eventos</button>
    </div>

    <!-- Contenido Principal -->
    <div class="events-feed">
      <!-- Estado de Carga -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Cargando información...</p>
      </div>

      <!-- Feed de Eventos y Noticias -->
      <div v-else-if="filteredItems.length > 0" class="items-list">
        <div
          class="list-item glass-panel"
          v-for="item in filteredItems"
          :key="item.id + '-' + item.type"
        >
          <!-- Cabecera clickeable: thumbnail izq + info der -->
          <div class="item-header" @click="toggleExpand(item)">
            <!-- Miniatura de portada (solo si tiene imagen Y está colapsado) -->
            <img
              v-if="(item.imagen_portada || (item.images && item.images.length > 0)) && expandedId !== (item.id + '-' + item.type)"
              :src="getImageUrl(item.imagen_portada || item.images[0]?.imagen_url)"
              class="item-thumb"
              alt="portada"
            />

            <div class="item-body">
              <div class="item-title-row">
                <h3 class="item-title">{{ item.titulo }}</h3>
                <span class="badge" :class="(item.tipo || item.categoria || '').toLowerCase()">{{ item.tipo || item.categoria }}</span>
              </div>
              <div class="item-author" v-if="item.author">
                <img :src="getAuthorAvatar(item.author)" @error="$event.target.src='/avatar-default.svg'" class="author-avatar-small" alt="author" />
                <div class="author-details">
                  <span class="author-name">{{ item.author.nombre }} {{ item.author.apellidos }}</span>
                </div>
              </div>
              <div class="item-meta" v-if="item.type === 'event'">
                <span><i class="fas fa-clock"></i> {{ formatDateTime(item.fecha_inicio || item.fecha) }}</span>
                <span v-if="item.lugar || item.ubicacion"><i class="fas fa-map-marker-alt"></i> {{ item.lugar || item.ubicacion }}</span>
              </div>
              <p class="item-desc" :class="{ 'expanded': expandedId === (item.id + '-' + item.type) }">{{ item.contenido || item.descripcion }}</p>
            </div>
          </div>

          <!-- Contenido expandido inline (sin repetir texto) -->
          <div v-if="expandedId === (item.id + '-' + item.type)" class="expanded-content">

            <!-- Galería completa -->
            <div v-if="item.images && item.images.length > 0" class="gallery-section">
              <h4 class="section-title"><i class="fas fa-images"></i> Fotos ({{ item.images.length }})</h4>
              <div class="gallery-grid">
                <img
                  v-for="img in item.images"
                  :key="img.id"
                  :src="getImageUrl(img.imagen_url)"
                  class="gallery-img"
                  @click.stop="lightboxSrc = getImageUrl(img.imagen_url)"
                  alt="Foto"
                />
              </div>
            </div>
            <!-- Portada sola si no hay galería -->
            <div v-else-if="item.imagen_portada" class="details-image">
              <img :src="getImageUrl(item.imagen_portada)" alt="Imagen adjunta" @click.stop="lightboxSrc = getImageUrl(item.imagen_portada)" />
            </div>

            <!-- PDF adjunto -->
            <div v-if="item.attachments && item.attachments.length > 0" class="pdf-section">
              <h4 class="section-title"><i class="fas fa-paperclip"></i> Archivos adjuntos</h4>
              <a
                v-for="att in item.attachments"
                :key="att.id"
                :href="getImageUrl(att.archivo_url)"
                target="_blank"
                class="pdf-link"
                @click.stop
              >
                <i class="fas fa-file-pdf"></i>
                <span>{{ att.nombre_archivo }}</span>
                <small>{{ att.tamano_mb }} MB</small>
                <i class="fas fa-external-link-alt pdf-open-icon"></i>
              </a>
            </div>

            <!-- Interacciones (Reacciones y Comentarios) -->
            <EventInteractions :item="item" />
          </div>
        </div>
      </div>

      <!-- Estado Vacío -->
      <div v-else class="empty-state">
        <div class="empty-icon"><GraduationCap class="w-16 h-16 text-gray-400" /></div>
        <h3>No hay publicaciones recientes</h3>
        <p>Tu universidad no ha publicado {{ currentTab === 'events' ? 'eventos' : currentTab === 'news' ? 'noticias' : 'nada' }} recientemente.</p>
      </div>
    </div>

    <!-- Lightbox -->
    <div class="lightbox-overlay" v-if="lightboxSrc" @click="lightboxSrc = null">
      <img :src="lightboxSrc" class="lightbox-img" @click.stop />
      <button class="lightbox-close" @click="lightboxSrc = null"><i class="fas fa-times"></i></button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getNewsAndEvents, incrementView } from '@/services/events'
import EventInteractions from '@/components/Events/EventInteractions.vue'
import { GraduationCap } from 'lucide-vue-next'

const currentTab = ref('all')
const loading = ref(true)
const items = ref([])
const expandedId = ref(null)
const lightboxSrc = ref(null)
// Track views already sent in this session to avoid double-calls before cache kicks in
const viewedThisSession = new Set()

const getImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/api$/, '') || 'http://localhost:8000';
  return apiUrl + '/media/file?path=' + encodeURI(path);
}

const getAuthorAvatar = (author) => {
  if (!author || !author.foto) return '/avatar-default.svg';
  if (author.foto.startsWith('http')) return author.foto;
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
  return apiUrl.replace('/api', '') + '/media/file?path=' + encodeURIComponent(author.foto);
}

const formatDateTime = (dateStr) => {
  if (!dateStr) return 'Por definir'
  return new Intl.DateTimeFormat('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(dateStr))
}

const toggleExpand = (item) => {
  const key = item.id + '-' + item.type;
  if (expandedId.value === key) {
    expandedId.value = null;
  } else {
    expandedId.value = key;
    lightboxSrc.value = null;
    // Contar vista solo si no la hemos contado ya en esta sesión
    if (item.id && item.type && !viewedThisSession.has(key)) {
      viewedThisSession.add(key);
      incrementView(item.id, item.type);
    }
  }
}

const loadData = async () => {
  loading.value = true
  try {
    const data = await getNewsAndEvents()
    items.value = Array.isArray(data) ? data : (data.data || [])
  } catch (error) {
    console.error('Error fetching university feed', error)
  } finally {
    loading.value = false
  }
}

const filteredItems = computed(() => {
  if (currentTab.value === 'all') return items.value
  return items.value.filter(item => {
    if (currentTab.value === 'news') return item.type === 'news'
    if (currentTab.value === 'events') return item.type === 'event'
    return true
  })
})

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.events-page {
  max-width: 900px;
  margin: 0 auto;
  padding-bottom: 3rem;
}

.events-header {
  background: var(--bg-card);
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 1px 2px var(--shadow-color);
  margin-bottom: 1.5rem;
  text-align: center;
  border: 1px solid var(--border-color);
}
.events-header h2 { margin: 0 0 0.5rem 0; font-size: 1.8rem; color: var(--text-main); }
.events-header p { margin: 0; color: var(--text-secondary); font-size: 1rem; }

.tabs-container {
  background: var(--bg-card);
  padding: 0.5rem;
  border-radius: 12px;
  box-shadow: 0 1px 2px var(--shadow-color);
  margin-bottom: 1.5rem;
  border: 1px solid var(--border-color);
  display: flex;
  gap: 0.25rem;
}
.tab-btn { flex: 1; background: transparent; border: none; padding: 0.75rem; font-weight: 600; font-size: 0.95rem; color: var(--text-secondary); cursor: pointer; border-radius: 8px; transition: all 0.2s; }
.tab-btn:hover { background: var(--hover-bg); }
.tab-btn.active { background: rgba(0, 180, 157, 0.1); color: #03837b; }

.loading-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem 0; color: var(--text-secondary); }
.spinner { width: 40px; height: 40px; border: 4px solid var(--border-color); border-top-color: var(--primary-color, #03837b); border-radius: 50%; animation: spin 1s linear infinite; margin-bottom: 1rem; }
@keyframes spin { to { transform: rotate(360deg); } }

.empty-state { background: var(--bg-card); border-radius: 12px; padding: 4rem 2rem; text-align: center; box-shadow: 0 1px 2px var(--shadow-color); color: var(--text-secondary); border: 1px solid var(--border-color); }
.empty-icon { font-size: 4rem; margin-bottom: 1rem; opacity: 0.8; }
.empty-state h3 { margin: 0 0 0.5rem 0; color: var(--text-main); }

.items-list { display: flex; flex-direction: column; gap: 1rem; }

.list-item {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  transition: box-shadow 0.2s;
}
.list-item:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.1); }

/* Header con thumbnail a la izquierda */
.item-header {
  padding: 1.25rem 1.5rem;
  cursor: pointer;
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.item-thumb {
  width: 72px;
  height: 72px;
  object-fit: cover;
  border-radius: 8px;
  flex-shrink: 0;
  background: var(--bg-layout);
}

.item-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.item-title-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.item-title { font-size: 1.1rem; color: var(--text-main); margin: 0; font-weight: 600; flex: 1; }

.item-author { display: flex; align-items: center; gap: 0.5rem; margin-top: 0.25rem; }
.author-avatar-small { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; }
.author-details { display: flex; flex-direction: column; }
.author-name { font-size: 0.85rem; font-weight: 600; color: var(--text-main); }
.author-email { font-size: 0.75rem; color: var(--text-secondary); }

.item-meta { display: flex; gap: 1rem; color: var(--text-secondary); font-size: 0.82rem; flex-wrap: wrap; margin-top: 0.25rem; }

.item-desc {
  font-size: 0.92rem;
  color: var(--text-secondary);
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.5;
}

.item-desc.expanded {
  display: block;
  -webkit-line-clamp: unset;
}

/* Badge */
.badge { padding: 0.2rem 0.6rem; border-radius: 4px; font-weight: 600; text-transform: uppercase; font-size: 0.72rem; flex-shrink: 0; white-space: nowrap; }
.badge.académico, .badge.academico { background: rgba(16, 185, 129, 0.1); color: #10B981; }
.badge.cultural { background: rgba(139, 92, 246, 0.1); color: #8B5CF6; }
.badge.deportivo { background: rgba(59, 130, 246, 0.1); color: #3B82F6; }
.badge.social { background: rgba(245, 158, 11, 0.1); color: #F59E0B; }
.badge.noticia { background: rgba(59, 130, 246, 0.1); color: #3B82F6; }
.badge.anuncio { background: rgba(245, 158, 11, 0.1); color: #F59E0B; }

/* Expanded content */
.expanded-content {
  border-top: 1px solid var(--border-color);
  padding: 1.25rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  animation: expandDown 0.2s ease-out;
}
@keyframes expandDown { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }

/* Gallery */
.section-title { margin: 0; font-size: 0.88rem; font-weight: 600; color: var(--text-secondary); display: flex; align-items: center; gap: 0.5rem; }
.gallery-section { display: flex; flex-direction: column; gap: 0.75rem; }
.gallery-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 0.5rem; }
.gallery-img { width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 6px; cursor: pointer; transition: transform 0.15s; }
.gallery-img:hover { transform: scale(1.03); }
.details-image img { width: 100%; border-radius: 8px; object-fit: contain; max-height: 400px; background: var(--bg-layout); cursor: pointer; }

/* PDF */
.pdf-section { display: flex; flex-direction: column; gap: 0.75rem; }
.pdf-link { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.2); border-radius: 8px; text-decoration: none; color: var(--text-main); transition: background 0.2s; }
.pdf-link:hover { background: rgba(239, 68, 68, 0.15); }
.pdf-link .fa-file-pdf { color: #F87171; font-size: 1.4rem; flex-shrink: 0; }
.pdf-link span { flex: 1; font-weight: 500; font-size: 0.95rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pdf-link small { color: var(--text-secondary); font-size: 0.75rem; flex-shrink: 0; }
.pdf-open-icon { color: var(--text-secondary); font-size: 0.75rem; }

/* Meta pills */
.meta-pill { background: rgba(96, 165, 250, 0.1); color: #60A5FA; padding: 0.1rem 0.5rem; border-radius: 4px; font-size: 0.75rem; display: inline-flex; align-items: center; gap: 0.3rem; }
.pdf-pill { background: rgba(239, 68, 68, 0.1); color: #F87171; }

/* Lightbox */
.lightbox-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.9); display: flex; align-items: center; justify-content: center; z-index: 99999; }
.lightbox-img { max-width: 90vw; max-height: 90vh; object-fit: contain; border-radius: 8px; }
.lightbox-close { position: absolute; top: 1.5rem; right: 1.5rem; background: rgba(255,255,255,0.15); border: none; color: white; width: 40px; height: 40px; border-radius: 50%; font-size: 1.1rem; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.lightbox-close:hover { background: rgba(255,255,255,0.3); }
</style>
