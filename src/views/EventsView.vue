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
          
          <p class="details-desc">{{ selectedItem?.contenido || selectedItem?.descripcion }}</p>

          <div v-if="selectedItem?.imagen_portada" class="details-image">
            <img :src="getImageUrl(selectedItem.imagen_portada)" alt="Imagen adjunta" />
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getNewsAndEvents } from '@/services/events'

const currentTab = ref('all')
const loading = ref(true)
const items = ref([])
const showDetailsModal = ref(false)
const selectedItem = ref(null)

const getImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return import.meta.env.VITE_API_URL.replace('/api', '') + '/storage/' + path;
}

const formatDateTime = (dateStr) => {
  if(!dateStr) return 'Por definir'
  return new Intl.DateTimeFormat('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(dateStr))
}

const openDetails = (item) => {
  selectedItem.value = item;
  showDetailsModal.value = true;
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
  // 'news' o 'events' filter
  return items.value.filter(item => {
    // Si backend tira news como un `type: 'news'`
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
.details-desc { color: var(--text-main); line-height: 1.6; white-space: pre-wrap; font-size: 1rem; margin: 0; }
.details-image img { width: 100%; border-radius: 8px; object-fit: contain; max-height: 400px; background: var(--bg-layout); }
</style>
