<!-- frontend/src/views/EventsView.vue -->
<template>
  <div class="events-page">
    <!-- Header -->
    <div class="events-header">
      <h2>Vida Universitaria</h2>
      <p>Entérate de las últimas noticias y eventos de la institución</p>
    </div>

    <!-- Pestañas de filtrado (Todo | Noticias | Eventos) -->
    <div class="tabs-container">
      <button 
        class="tab-btn" 
        :class="{ active: currentTab === 'all' }" 
        @click="currentTab = 'all'"
      >
        Todo
      </button>
      <button 
        class="tab-btn" 
        :class="{ active: currentTab === 'news' }" 
        @click="currentTab = 'news'"
      >
        Noticias
      </button>
      <button 
        class="tab-btn" 
        :class="{ active: currentTab === 'events' }" 
        @click="currentTab = 'events'"
      >
        Eventos
      </button>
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
        <div class="list-item glass-panel" v-for="item in filteredItems" :key="item.id + '-' + item.type" @click="openDetails(item)">
          <div class="item-image">
            <img v-if="item.imagen_portada" :src="getImageUrl(item.imagen_portada)" alt="Portada" />
            <div v-else class="placeholder-icon">
              <i v-if="item.type === 'event'" class="fas fa-calendar-alt"></i>
              <i v-else class="fas fa-newspaper"></i>
            </div>
          </div>

          <div class="item-content">
            <div class="item-header">
              <h3 class="item-title">{{ item.titulo }}</h3>
              <span class="badge" :class="item.tipo || item.categoria">{{ item.tipo || item.categoria }}</span>
            </div>
            <div class="item-meta" v-if="item.type === 'event'">
              <span><i class="fas fa-clock"></i> {{ formatDateTime(item.fecha_inicio || item.fecha) }}</span>
              <span v-if="item.lugar || item.ubicacion"><i class="fas fa-map-marker-alt"></i> {{ item.lugar || item.ubicacion }}</span>
            </div>
            <div class="item-meta" style="margin-top: 0.25rem; flex-wrap: wrap;">
              <span v-if="item.images && item.images.length > 1" class="meta-pill"><i class="fas fa-images"></i> {{ item.images.length }} fotos</span>
              <span v-if="item.attachments && item.attachments.length > 0" class="meta-pill pdf-pill"><i class="fas fa-file-pdf"></i> PDF adjunto</span>
            </div>
            <p class="item-desc">{{ item.contenido || item.descripcion }}</p>
          </div>
        </div>
      </div>

      <!-- Estado Vacío -->
      <div v-else class="empty-state">
        <div class="empty-icon">🎓</div>
        <h3>No hay publicaciones recientes</h3>
        <p>Tu universidad no ha publicado {{ currentTab === 'events' ? 'eventos' : currentTab === 'news' ? 'noticias' : 'nada' }} recientemente.</p>
      </div>

    </div>

    <!-- Modal Detalles -->
    <div class="modal-overlay" v-if="showDetailsModal" @click.self="closeDetails">
      <div class="modal-content glass-panel details-modal">
        <div class="modal-header">
          <h2>{{ selectedItem?.titulo }}</h2>
          <button class="btn-close" @click="closeDetails"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
          <div class="details-meta-pills">
            <span class="badge" :class="selectedItem?.tipo || selectedItem?.categoria">{{ selectedItem?.tipo || selectedItem?.categoria }}</span>
            <template v-if="selectedItem?.type === 'event'">
              <span class="info-pill"><i class="fas fa-clock"></i> {{ formatDateTime(selectedItem?.fecha_inicio || selectedItem?.fecha) }}</span>
              <span class="info-pill" v-if="selectedItem?.lugar || selectedItem?.ubicacion"><i class="fas fa-map-marker-alt"></i> {{ selectedItem?.lugar || selectedItem?.ubicacion }}</span>
            </template>
          </div>

          <!-- Descripcion con expand -->
          <div class="desc-wrapper">
            <p class="details-desc" :class="{ 'desc-collapsed': !descExpanded }">{{ selectedItem?.contenido || selectedItem?.descripcion }}</p>
            <button v-if="isDescLong" class="btn-expand" @click="descExpanded = !descExpanded">
              {{ descExpanded ? 'Ver menos \u25b2' : 'Ver m\u00e1s \u25bc' }}
            </button>
          </div>

          <!-- Galeria de imagenes -->
          <div v-if="selectedItem?.images && selectedItem.images.length > 0" class="gallery-section">
            <h4 class="section-title"><i class="fas fa-images"></i> Fotos ({{ selectedItem.images.length }})</h4>
            <div class="gallery-grid">
              <img
                v-for="img in selectedItem.images"
                :key="img.id"
                :src="getImageUrl(img.imagen_url)"
                class="gallery-img"
                @click="lightboxSrc = getImageUrl(img.imagen_url)"
                alt="Foto"
              />
            </div>
          </div>
          <div v-else-if="selectedItem?.imagen_portada" class="details-image">
            <img :src="getImageUrl(selectedItem.imagen_portada)" alt="Imagen adjunta" />
          </div>

          <!-- PDF adjunto -->
          <div v-if="selectedItem?.attachments && selectedItem.attachments.length > 0" class="pdf-section">
            <h4 class="section-title"><i class="fas fa-paperclip"></i> Archivos adjuntos</h4>
            <a
              v-for="att in selectedItem.attachments"
              :key="att.id"
              :href="getImageUrl(att.archivo_url)"
              target="_blank"
              class="pdf-link"
            >
              <i class="fas fa-file-pdf"></i>
              <span>{{ att.nombre_archivo }}</span>
              <small>{{ att.tamano_mb }} MB</small>
              <i class="fas fa-external-link-alt pdf-open-icon"></i>
            </a>
          </div>
        </div>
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

const currentTab = ref('all')
const loading = ref(true)
const items = ref([])
const showDetailsModal = ref(false)
const selectedItem = ref(null)
const descExpanded = ref(false)
const lightboxSrc = ref(null)

const getImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return import.meta.env.VITE_API_URL.replace('/api', '') + '/media/file?path=' + path;
}

const formatDateTime = (dateStr) => {
  if(!dateStr) return 'Por definir'
  return new Intl.DateTimeFormat('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(dateStr))
}

const openDetails = (item) => {
  selectedItem.value = item;
  descExpanded.value = false;
  lightboxSrc.value = null;
  showDetailsModal.value = true;
  if (item.id && item.type) {
    incrementView(item.id, item.type);
  }
}

const closeDetails = () => {
  showDetailsModal.value = false;
  selectedItem.value = null;
}

const loadData = async () => {
  loading.value = true
  try {
    const data = await getNewsAndEvents()
    // Si la API no diferencia, suponemos que ya los trae en formato de array { type, id, title... }
    items.value = data.data || data || []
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

const isDescLong = computed(() => {
  const text = selectedItem.value?.contenido || selectedItem.value?.descripcion || '';
  return text.length > 300;
})

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.events-page {
  max-width: 680px;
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

.events-header h2 {
  margin: 0 0 0.5rem 0;
  font-size: 1.8rem;
  color: var(--text-main);
}

.events-header p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 1rem;
}

.tabs-container {
  background: var(--bg-card);
  padding: 0.5rem;
  border-radius: 12px;
  box-shadow: 0 1px 2px var(--shadow-color);
  margin-bottom: 1.5rem;
  border: 1px solid var(--border-color);
}

.tab-btn {
  flex: 1;
  background: transparent;
  border: none;
  padding: 0.75rem;
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--text-secondary);
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.2s;
}

.tab-btn:hover {
  background: var(--hover-bg);
}

.tab-btn.active {
  background: rgba(0, 180, 157, 0.1);
  color: #03837b;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 0;
  color: var(--text-secondary);
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid var(--border-color);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-state {
  background: var(--bg-card);
  border-radius: 12px;
  padding: 4rem 2rem;
  text-align: center;
  box-shadow: 0 1px 2px var(--shadow-color);
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.8;
}

.empty-state h3 {
  margin: 0 0 0.5rem 0;
  color: var(--text-main);
}

.items-list { display: flex; flex-direction: column; gap: 1rem; }

.list-item { 
  display: flex; 
  gap: 1.5rem; 
  padding: 1rem; 
  cursor: pointer; 
  transition: transform 0.2s, box-shadow 0.2s; 
  background: var(--bg-card);
  align-items: flex-start;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}
.list-item:hover { transform: translateX(4px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }

.item-image {
  width: 120px;
  height: 120px;
  flex-shrink: 0;
  border-radius: 8px;
  overflow: hidden;
  background: var(--bg-layout);
  display: flex;
  align-items: center;
  justify-content: center;
}
.item-image img { width: 100%; height: 100%; object-fit: cover; }
.placeholder-icon { font-size: 3rem; color: var(--text-secondary); opacity: 0.5; }

.item-content { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.item-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem; }
.item-title { font-size: 1.25rem; color: var(--text-main); margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.item-meta { display: flex; gap: 1rem; color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 0.5rem; }

.item-desc { 
  font-size: 0.95rem; 
  color: var(--text-secondary); 
  margin: 0; 
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.5;
}

.badge { padding: 0.2rem 0.6rem; border-radius: 4px; font-weight: 600; text-transform: uppercase; font-size: 0.75rem; }
.badge.académico, .badge.academico { background: var(--badge-academic-bg, rgba(16, 185, 129, 0.1)); color: var(--badge-academic-text, #10B981); }
.badge.cultural { background: var(--badge-cultural-bg, rgba(139, 92, 246, 0.1)); color: var(--badge-cultural-text, #8B5CF6); }
.badge.deportivo { background: var(--badge-sports-bg, rgba(59, 130, 246, 0.1)); color: var(--badge-sports-text, #3B82F6); }
.badge.social { background: var(--badge-social-bg, rgba(245, 158, 11, 0.1)); color: var(--badge-social-text, #F59E0B); }
.badge.noticia { background: var(--badge-sports-bg, rgba(59, 130, 246, 0.1)); color: var(--badge-sports-text, #3B82F6); }
.badge.anuncio { background: var(--badge-social-bg, rgba(245, 158, 11, 0.1)); color: var(--badge-social-text, #F59E0B); }

/* Modal Styles */
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100vh; background: rgba(0,0,0,0.7); backdrop-filter: blur(4px); display: flex; z-index: 9999; padding: 2rem 1rem; overflow-y: auto; }
.modal-content { width: 100%; max-width: 600px; max-height: 90vh; margin: auto; overflow-y: auto; display: flex; flex-direction: column; background: var(--bg-card); border-radius: 12px; }
.modal-header { padding: 1.5rem; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; background: var(--bg-card); z-index: 10; }
.modal-header h2 { margin: 0; color: var(--text-main); font-size: 1.25rem; }
.btn-close { background: none; border: none; color: var(--text-secondary); font-size: 1.25rem; cursor: pointer; }
.modal-body { padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem; }

/* Details Modal Styles */
.details-modal .modal-body { gap: 1.5rem; }
.details-meta-pills { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.info-pill { background: var(--bg-layout); color: var(--text-secondary); padding: 0.2rem 0.6rem; border-radius: 4px; font-size: 0.75rem; display: flex; align-items: center; gap: 0.3rem; }
.details-desc { color: var(--text-main); line-height: 1.6; white-space: pre-wrap; font-size: 1rem; margin: 0; word-break: break-word; }
.details-image img { width: 100%; border-radius: 8px; object-fit: contain; max-height: 400px; background: var(--bg-layout); }

/* Desc expand */
.desc-wrapper { display: flex; flex-direction: column; gap: 0.5rem; }
.desc-collapsed { display: -webkit-box; -webkit-line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden; }
.btn-expand { background: none; border: none; color: #60A5FA; cursor: pointer; font-size: 0.85rem; text-align: left; padding: 0; }
.btn-expand:hover { text-decoration: underline; }

/* Gallery */
.section-title { margin: 0; font-size: 0.9rem; font-weight: 600; color: var(--text-secondary); display: flex; align-items: center; gap: 0.5rem; }
.gallery-section { display: flex; flex-direction: column; gap: 0.75rem; }
.gallery-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 0.5rem; }
.gallery-img { width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 6px; cursor: pointer; transition: transform 0.15s; }
.gallery-img:hover { transform: scale(1.03); }

/* PDF */
.pdf-section { display: flex; flex-direction: column; gap: 0.75rem; }
.pdf-link { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.2); border-radius: 8px; text-decoration: none; color: var(--text-main); transition: background 0.2s; }
.pdf-link:hover { background: rgba(239, 68, 68, 0.15); }
.pdf-link .fa-file-pdf { color: #F87171; font-size: 1.4rem; flex-shrink: 0; }
.pdf-link span { flex: 1; font-weight: 500; font-size: 0.95rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pdf-link small { color: var(--text-secondary); font-size: 0.75rem; flex-shrink: 0; }
.pdf-open-icon { color: var(--text-secondary); font-size: 0.75rem; }

/* Meta pills on list */
.meta-pill { background: rgba(96, 165, 250, 0.1); color: #60A5FA; padding: 0.1rem 0.5rem; border-radius: 4px; font-size: 0.75rem; display: inline-flex; align-items: center; gap: 0.3rem; }
.pdf-pill { background: rgba(239, 68, 68, 0.1); color: #F87171; }

/* Lightbox */
.lightbox-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.9); display: flex; align-items: center; justify-content: center; z-index: 99999; }
.lightbox-img { max-width: 90vw; max-height: 90vh; object-fit: contain; border-radius: 8px; }
.lightbox-close { position: absolute; top: 1.5rem; right: 1.5rem; background: rgba(255,255,255,0.15); border: none; color: white; width: 40px; height: 40px; border-radius: 50%; font-size: 1.1rem; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.lightbox-close:hover { background: rgba(255,255,255,0.3); }
</style>



