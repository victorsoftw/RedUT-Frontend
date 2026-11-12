<!-- frontend/src/components/Sidebar/SuggestionsCard.vue -->
<template>
  <div class="suggestions-card">
    <div class="card-header">
      <h3 class="card-title">Sugerencias</h3>
      <button @click="loadSuggestions" class="refresh-btn" :disabled="loading">
        <svg viewBox="0 0 24 24" fill="currentColor" :class="{ 'spinning': loading }">
          <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
        </svg>
      </button>
    </div>
    
    <div class="filter-controls">
      <button 
        :class="['filter-btn', { active: filter === 'todo' }]"
        @click="changeFilter('todo')"
      >Todo</button>
      <button 
        :class="['filter-btn', { active: filter === 'universidad' }]"
        @click="changeFilter('universidad')"
      >Mi Universidad</button>
      <button 
        :class="['filter-btn', { active: filter === 'carrera' }]"
        @click="changeFilter('carrera')"
      >Mi Carrera</button>
    </div>

    <p class="card-subtitle">
      {{ {
        todo: 'Conoce estudiantes de todas las universidades',
        universidad: 'Conoce estudiantes de tu universidad',
        carrera: 'Conoce más estudiantes de tu área',
      }[filter] }}
    </p>

    <!-- Loading state -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Buscando estudiantes...</p>
    </div>

    <!-- Suggestions list -->
    <div v-else-if="suggestions.length > 0" class="suggestions-list">
      <router-link
        v-for="user in suggestions"
        :key="user.id"
        :to="`/perfil/${user.username}`"
        class="suggestion-item"
      >
        <img 
          :src="getAvatarUrl(user.foto, user.genero)" 
          :alt="getUserName(user)"
          class="suggestion-avatar"
        />
        <div class="suggestion-info">
          <p class="suggestion-name">{{ getUserName(user) }}</p>
          <p class="suggestion-connection">{{ user.connection }}</p>
          <p class="suggestion-career">{{ user.carrera }}</p>
        </div>
        <button 
          @click.prevent="handleFollow(user.id)" 
          class="btn-follow"
          :disabled="followingIds.has(user.id)"
        >
          {{ followingIds.has(user.id) ? 'Siguiendo' : 'Seguir' }}
        </button>
      </router-link>
    </div>

    <!-- Empty state -->
    <div v-else class="empty-state">
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
      </svg>
      <p>No hay sugerencias disponibles</p>
      <button @click="loadSuggestions" class="btn-secondary">
        Buscar de nuevo
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getSuggestions, followUser } from '../../services/users' // ✅ IMPORTACIÓN CORRECTA

const suggestions = ref([])
const loading = ref(true)
const followingIds = ref(new Set())
const filter = ref('carrera')

const changeFilter = (newFilter) => {
  filter.value = newFilter
  loadSuggestions()
}

const loadSuggestions = async () => {
  loading.value = true
  try {
    const response = await getSuggestions(3, filter.value)
    
    console.log('📥 Response COMPLETO:', response)
    console.log('📥 response.suggestions:', response.suggestions)
    console.log('📥 response.users:', response.users)
    
    // Extraer lista de usuarios
    let usersList = []
    if (response && response.suggestions) {
      usersList = response.suggestions
    } else if (response && response.users) {
      usersList = response.users
    } else if (Array.isArray(response)) {
      usersList = response
    }
    
    console.log('📋 usersList:', usersList)
    console.log('📋 usersList.length:', usersList.length)
    
    // Limitar a 3
    suggestions.value = usersList.slice(0, 3)
    
    console.log('✅ suggestions.value:', suggestions.value)
    console.log('✅ Cantidad final:', suggestions.value.length)
  } catch (error) {
    console.error('❌ Error:', error)
    suggestions.value = []
  } finally {
    loading.value = false
  }
}

const handleFollow = async (userId) => {
  if (followingIds.value.has(userId)) return
  
  try {
    await followUser(userId)
    followingIds.value.add(userId)
    console.log('✅ Usuario seguido:', userId)
  } catch (error) {
    console.error('❌ Error al seguir:', error)
    alert('Error al seguir al usuario')
  }
}

const getUserName = (user) => {
  const nombre = user.nombre || ''
  const apellidos = user.apellidos || ''
  return `${nombre} ${apellidos}`.trim() || user.username
}

const getAvatarUrl = (foto, genero) => {
  if (!foto) {
    if (genero === 'masculino') return '/avatar-male.svg'
    if (genero === 'femenino') return '/avatar-female.svg'
    return '/avatar-default.svg'
  }
  if (foto.startsWith('http')) return foto
  const apiUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
  return `${apiUrl}/media/file?path=${foto}`
}

onMounted(() => {
  loadSuggestions()
})
</script>

<style scoped>
.suggestions-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.card-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0;
}

.refresh-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--bg-layout);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s;
}

.refresh-btn:hover:not(:disabled) {
  background: var(--hover-bg);
}

.refresh-btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.refresh-btn svg {
  width: 20px;
  height: 20px;
  color: var(--text-main);
}

.refresh-btn svg.spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.card-subtitle {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0 0 1rem 0;
}

.filter-controls {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.filter-controls .filter-btn {
  flex: 1;
  padding: 0.4rem;
  border: 1px solid var(--border-color);
  background: var(--bg-layout);
  color: var(--text-secondary);
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-controls .filter-btn.active {
  background: var(--primary-color);
  color: white;
  border-color: var(--primary-color);
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem 1rem;
  gap: 1rem;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--border-color);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.loading-state p {
  color: var(--text-secondary);
  font-size: 0.9rem;
  margin: 0;
}

.suggestions-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.suggestion-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 8px;
  text-decoration: none;
  color: inherit;
  transition: background 0.2s;
}

.suggestion-item:hover {
  background: var(--hover-bg);
}

.suggestion-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--bg-layout);
  flex-shrink: 0;
}

.suggestion-info {
  flex: 1;
  min-width: 0;
}

.suggestion-name {
  font-weight: 600;
  color: var(--text-main);
  margin: 0 0 0.25rem 0;
  font-size: 0.95rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.suggestion-connection {
  color: var(--primary-color);
  font-size: 0.8rem;
  margin: 0 0 0.25rem 0;
  font-weight: 600;
}

.suggestion-career {
  color: var(--text-secondary);
  font-size: 0.8rem;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.btn-follow {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  background: var(--primary-color);
  color: white;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-follow:hover:not(:disabled) {
  background: #033d3c;
}

.btn-follow:disabled {
  background: var(--bg-layout);
  color: var(--text-secondary);
  cursor: not-allowed;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem 1rem;
  text-align: center;
}

.empty-state svg {
  width: 64px;
  height: 64px;
  color: var(--text-secondary);
  opacity: 0.5;
  margin-bottom: 1rem;
}

.empty-state p {
  color: var(--text-secondary);
  margin: 0 0 1rem 0;
}

.btn-secondary {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  background: #e4e6eb;
  color: #050505;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-secondary:hover {
  background: #d8dadf;
}

/* Responsive */
@media (max-width: 640px) {
  .suggestion-avatar {
    width: 48px;
    height: 48px;
  }
  
  .btn-follow {
    padding: 0.4rem 0.8rem;
    font-size: 0.8rem;
  }
}
</style>


