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
        <EventCard 
          v-for="item in filteredItems" 
          :key="item.id" 
          :event="item" 
        />
      </div>

      <!-- Estado Vacío -->
      <div v-else class="empty-state">
        <div class="empty-icon">🎓</div>
        <h3>No hay publicaciones recientes</h3>
        <p>Tu universidad no ha publicado {{ currentTab === 'events' ? 'eventos' : currentTab === 'news' ? 'noticias' : 'nada' }} recientemente.</p>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getNewsAndEvents } from '@/services/events'
import EventCard from '@/components/Events/EventCard.vue'

const currentTab = ref('all')
const loading = ref(true)
const items = ref([])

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

.items-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
</style>
