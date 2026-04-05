<!-- frontend/src/views/SearchView.vue -->
<template>
  <div class="search-page">
    <div class="search-sidebar">
      <h3 class="sidebar-title">Filtros de Búsqueda</h3>
      
      <div class="filter-group">
        <h4>Tipo de resultado</h4>
        <label class="filter-radio"><input type="radio" v-model="filters.type" value="all" @change="fetchResults"> Todo</label>
        <label class="filter-radio"><input type="radio" v-model="filters.type" value="users" @change="fetchResults"> Personas</label>
        <label class="filter-radio"><input type="radio" v-model="filters.type" value="posts" @change="fetchResults"> Publicaciones</label>
      </div>

      <!-- Filtros específicos para Personas -->
      <div v-if="filters.type === 'users' || filters.type === 'all'" class="filter-group">
        <h4>Carrera (Solo estudiantes)</h4>
        <select v-model="filters.carrera" class="filter-select" @change="fetchResults">
          <option value="">Todas las carreras</option>
          <option value="Ingeniería en Sistemas">Ingeniería en Sistemas</option>
          <option value="Administración">Administración</option>
          <option value="Derecho">Derecho</option>
          <option value="Arquitectura">Arquitectura</option>
          <option value="Medicina">Medicina</option>
        </select>
      </div>
    </div>

    <!-- Resultados -->
    <div class="search-results-area">
      <div class="results-header">
        <h2>Resultados para "{{ query }}"</h2>
        <span class="results-count" v-if="!loading">{{ totalResults }} resultados</span>
      </div>

      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
      </div>

      <div v-else-if="totalResults === 0" class="empty-state">
        <div class="empty-icon">🔍</div>
        <h3>No encontramos nada</h3>
        <p>Intenta buscar con otras palabras clave o cambia los filtros.</p>
      </div>

      <div v-else class="results-content">
        <!-- Personas -->
        <div v-if="users.length > 0 && (filters.type === 'all' || filters.type === 'users')" class="results-section">
          <h3>Personas</h3>
          <div class="users-grid">
            <div v-for="user in users" :key="user.id" class="user-card" @click="goToProfile(user.username)">
              <img :src="user.foto || '/default-avatar.png'" class="user-avatar" />
              <div class="user-info">
                <h4>{{ user.nombre }} {{ user.apellidos }}</h4>
                <p>@{{ user.username }}</p>
                <div v-if="user.carrera" class="user-badge">{{ user.carrera }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Publicaciones -->
        <div v-if="posts.length > 0 && (filters.type === 'all' || filters.type === 'posts')" class="results-section">
          <h3>Publicaciones relacionadas</h3>
          <div class="posts-list">
            <PostCard 
              v-for="post in posts" 
              :key="post.id" 
              :post="post" 
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fullSearch } from '@/services/search'
import PostCard from '@/components/Feed/PostCard.vue'

const route = useRoute()
const router = useRouter()

const query = ref(route.query.q || '')
const users = ref([])
const posts = ref([])
const loading = ref(false)
const filters = ref({
  type: 'all',
  carrera: ''
})
const totalResults = ref(0)

const fetchResults = async () => {
  if (!query.value) return
  
  loading.value = true
  try {
    const data = await fullSearch(query.value, filters.value)
    users.value = data.users || []
    posts.value = data.posts || []
    totalResults.value = users.value.length + posts.value.length
  } catch (error) {
    console.error('Error in search:', error)
  } finally {
    loading.value = false
  }
}

const goToProfile = (username) => {
  router.push(`/perfil/${username}`)
}

// Reaccionar cuando cambie la query en la URL (al presionar Enter en SearchBar nuevamente)
watch(() => route.query.q, (newQ) => {
  query.value = newQ || ''
  fetchResults()
})

onMounted(() => {
  fetchResults()
})
</script>

<style scoped>
.search-page {
  display: flex;
  gap: 1.5rem;
  max-width: 1200px;
  margin: 0 auto;
  align-items: flex-start;
}

/* Sidebar Filtros */
.search-sidebar {
  width: 300px;
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  position: sticky;
  top: 90px;
}

.sidebar-title {
  margin: 0 0 1.5rem 0;
  font-size: 1.25rem;
  color: #050505;
}

.filter-group {
  margin-bottom: 2rem;
}

.filter-group h4 {
  margin: 0 0 0.75rem 0;
  font-size: 1rem;
  color: #050505;
}

.filter-radio {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  cursor: pointer;
  font-size: 0.95rem;
  color: #212121;
}

.filter-radio input[type="radio"] {
  accent-color: #00b49d;
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.filter-select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ccd0d5;
  border-radius: 8px;
  background: white;
  font-family: inherit;
  font-size: 0.95rem;
  cursor: pointer;
}

.filter-select:focus {
  outline: none;
  border-color: #00b49d;
}

/* Resultados */
.search-results-area {
  flex: 1;
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  min-height: 500px;
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  border-bottom: 1px solid #e4e6eb;
  padding-bottom: 1rem;
  margin-bottom: 1.5rem;
}

.results-header h2 {
  margin: 0;
  font-size: 1.5rem;
  word-wrap: break-word;
}

.results-count {
  color: #65676b;
  font-size: 0.9rem;
}

.loading-state {
  display: flex;
  justify-content: center;
  padding: 4rem;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e4e6eb;
  border-top-color: #00b49d;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-state {
  text-align: center;
  padding: 4rem 1rem;
  color: #65676b;
}

.empty-icon {
  font-size: 4rem;
  opacity: 0.5;
  margin-bottom: 1rem;
}

.results-section {
  margin-bottom: 3rem;
}

.results-section h3 {
  margin: 0 0 1rem 0;
  font-size: 1.2rem;
  color: #050505;
}

/* Users Grid */
.users-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
}

.user-card {
  border: 1px solid #e4e6eb;
  border-radius: 12px;
  padding: 1rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.user-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  border-color: #00b49d;
}

.user-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 0.75rem;
  border: 2px solid #f0f2f5;
}

.user-info h4 {
  margin: 0 0 0.25rem 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #050505;
}

.user-info p {
  margin: 0 0 0.75rem 0;
  font-size: 0.85rem;
  color: #65676b;
}

.user-badge {
  background: rgba(0, 180, 157, 0.1);
  color: #00b49d;
  font-size: 0.7rem;
  padding: 0.2rem 0.5rem;
  border-radius: 10px;
  display: inline-block;
}

/* Posts List */
.posts-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  max-width: 680px;
}

@media (max-width: 768px) {
  .search-page {
    flex-direction: column;
  }
  .search-sidebar {
    width: 100%;
    position: static;
  }
}
</style>
