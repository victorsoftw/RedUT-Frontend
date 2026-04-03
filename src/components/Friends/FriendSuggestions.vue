<!-- frontend/src/components/Friends/FriendSuggestions.vue -->
<template>
  <div class="suggestions-container">
    
    <!-- Header -->
    <div class="suggestions-header">
      <h3 class="suggestions-title">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
        </svg>
        Personas que podrían seguirte de vuelta
      </h3>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
    </div>

    <!-- Empty state -->
    <div v-else-if="suggestions.length === 0" class="empty-state">
      <p>No hay sugerencias por ahora</p>
    </div>

    <!-- Lista de sugerencias -->
    <div v-else class="suggestions-list">
      <div 
        v-for="suggestion in suggestions" 
        :key="suggestion.id"
        class="suggestion-card"
      >
        <router-link :to="`/perfil/${suggestion.username}`">
          <img :src="getSuggestionAvatar(suggestion)" :alt="getSuggestionName(suggestion)" class="suggestion-avatar" />
        </router-link>
        
        <div class="suggestion-info">
          <router-link :to="`/perfil/${suggestion.username}`" class="suggestion-name">
            {{ getSuggestionName(suggestion) }}
          </router-link>
          <p class="suggestion-username">@{{ suggestion.username }}</p>
          <p class="suggestion-reason">{{ suggestion.reason }}</p>
        </div>
        
        <button 
          class="btn-view-profile"
          @click="viewProfile(suggestion.username)"
        >
          Ver perfil
        </button>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getFriendSuggestions } from '../../services/friends'

const router = useRouter()

const suggestions = ref([])
const loading = ref(true)

const getSuggestionName = (suggestion) => {
  if (suggestion.show_name === false) {
    return suggestion.username
  }
  const nombre = suggestion.nombre || ''
  const apellidos = suggestion.apellidos || ''
  return `${nombre} ${apellidos}`.trim() || suggestion.username
}

const getSuggestionAvatar = (suggestion) => {
  if (suggestion.foto) {
    if (suggestion.foto.startsWith('http')) {
      return suggestion.foto
    }
    const apiUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
    return `${apiUrl}/storage/${suggestion.foto}`
  }
  
  const genero = suggestion.genero?.toLowerCase()
  if (genero === 'masculino') return '/avatar-male.svg'
  if (genero === 'femenino') return '/avatar-female.svg'
  return '/avatar-default.svg'
}

const viewProfile = (username) => {
  router.push(`/perfil/${username}`)
}

const loadSuggestions = async () => {
  loading.value = true
  try {
    const response = await getFriendSuggestions()
    suggestions.value = response.suggestions || []
  } catch (error) {
    console.error('Error al cargar sugerencias:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadSuggestions()
})
</script>

<style scoped>
.suggestions-container {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.suggestions-header {
  margin-bottom: 1.5rem;
}

.suggestions-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.1rem;
  font-weight: 700;
  color: #050505;
  margin: 0;
}

.suggestions-title svg {
  width: 22px;
  height: 22px;
  color: #00b49d;
}

.loading-state {
  display: flex;
  justify-content: center;
  padding: 2rem;
}

.spinner {
  width: 30px;
  height: 30px;
  border: 3px solid #f0f2f5;
  border-top-color: #00b49d;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-state {
  text-align: center;
  padding: 2rem;
  color: #65676b;
  font-size: 0.9rem;
}

.suggestions-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.suggestion-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid #e4e6eb;
  border-radius: 8px;
  transition: all 0.2s;
}

.suggestion-card:hover {
  background: #f8f9fa;
  border-color: #00b49d;
}

.suggestion-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #e4e6eb;
  flex-shrink: 0;
}

.suggestion-info {
  flex: 1;
  min-width: 0;
}

.suggestion-name {
  font-size: 0.95rem;
  font-weight: 600;
  color: #050505;
  text-decoration: none;
  display: block;
  margin-bottom: 0.25rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.suggestion-name:hover {
  color: #00b49d;
}

.suggestion-username {
  font-size: 0.8rem;
  color: #00b49d;
  margin: 0 0 0.25rem 0;
}

.suggestion-reason {
  font-size: 0.75rem;
  color: #65676b;
  margin: 0;
  font-style: italic;
}

.btn-view-profile {
  padding: 0.5rem 1rem;
  background: #f0f2f5;
  color: #050505;
  border: none;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-view-profile:hover {
  background: #00b49d;
  color: white;
}

@media (max-width: 640px) {
  .suggestion-card {
    flex-direction: column;
    text-align: center;
  }
  
  .suggestion-info {
    width: 100%;
  }
  
  .btn-view-profile {
    width: 100%;
  }
}
</style>