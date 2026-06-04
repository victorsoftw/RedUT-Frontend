<!-- frontend/src/components/SearchBar.vue -->
<template>
  <div class="search-container" ref="searchContainer">
    <div class="search-input-wrapper">
      <svg class="search-icon" viewBox="0 0 24 24" fill="currentColor">
        <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
      </svg>
      <input
        type="text"
        v-model="searchQuery"
        @input="handleSearch"
        @focus="showResults = true"
        placeholder="Buscar personas..."
        class="search-input"
      />
      <button 
        v-if="searchQuery" 
        @click="clearSearch" 
        class="clear-btn"
      >
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
        </svg>
      </button>
    </div>

    <!-- Results dropdown -->
    <div v-if="showResults && searchQuery" class="search-results">
      <!-- Loading -->
      <div v-if="loading" class="search-loading">
        <div class="spinner-small"></div>
        <span>Buscando...</span>
      </div>

      <!-- Results -->
      <div v-else-if="results.length > 0" class="results-list">
        <router-link
          v-for="user in results"
          :key="user.id"
          :to="`/perfil/${user.username}`"
          class="result-item"
          @click="closeResults"
        >
          <img 
            :src="user.foto || getDefaultAvatar(user.genero)" 
            alt="Avatar"
            class="result-avatar"
          />
          <div class="result-info">
            <p class="result-name">{{ getUserName(user) }}</p>
            <p class="result-username">@{{ user.username }}</p>
            <p class="result-career">{{ user.carrera }}</p>
          </div>
        </router-link>
      </div>

      <!-- No results -->
      <div v-else class="no-results">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
        </svg>
        <p>No se encontraron resultados</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { searchUsers } from '../services/users'

const searchQuery = ref('')
const results = ref([])
const loading = ref(false)
const showResults = ref(false)
const searchContainer = ref(null)
let searchTimeout = null

const handleSearch = async () => {
  // Clear previous timeout
  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }

  // If query is empty, clear results
  if (!searchQuery.value.trim()) {
    results.value = []
    return
  }

  // Debounce search
  searchTimeout = setTimeout(async () => {
    loading.value = true
    try {
      const response = await searchUsers(searchQuery.value)
      results.value = response.users || []
    } catch (error) {
      console.error('Error al buscar usuarios:', error)
      results.value = []
    } finally {
      loading.value = false
    }
  }, 300) // Wait 300ms after user stops typing
}

const clearSearch = () => {
  searchQuery.value = ''
  results.value = []
  showResults.value = false
}

const closeResults = () => {
  showResults.value = false
  searchQuery.value = ''
  results.value = []
}

const getUserName = (user) => {
  const nombre = user.nombre || ''
  const apellidos = user.apellidos || ''
  return `${nombre} ${apellidos}`.trim() || user.username
}

const getDefaultAvatar = (genero) => {
  if (genero === 'masculino') return '/avatar-male.svg'
  if (genero === 'femenino') return '/avatar-female.svg'
  return '/avatar-default.svg'
}

// Close dropdown when clicking outside
const handleClickOutside = (event) => {
  if (searchContainer.value && !searchContainer.value.contains(event.target)) {
    showResults.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }
})
</script>

<style scoped>
.search-container {
  position: relative;
  width: 100%;
  max-width: 500px;
}

.search-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 1rem;
  width: 20px;
  height: 20px;
  color: var(--text-secondary);
  pointer-events: none;
}

.search-input {
  width: 100%;
  padding: 0.75rem 3rem 0.75rem 3rem;
  border: 1px solid var(--border-color);
  border-radius: 50px;
  background: var(--bg-layout);
  color: var(--text-main);
  font-size: 0.95rem;
  transition: all 0.2s;
}

.search-input:focus {
  outline: none;
  background: var(--bg-card);
  border-color: var(--primary-color);
}

.search-input::placeholder {
  color: var(--text-secondary);
}

.clear-btn {
  position: absolute;
  right: 1rem;
  width: 24px;
  height: 24px;
  border: none;
  background: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  border-radius: 50%;
  transition: background 0.2s;
  padding: 0;
}

.clear-btn:hover {
  background: rgba(0, 0, 0, 0.05);
}

.clear-btn svg {
  width: 18px;
  height: 18px;
}

.search-results {
  position: absolute;
  top: calc(100% + 0.5rem);
  left: 0;
  right: 0;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  max-height: 400px;
  overflow-y: auto;
  z-index: 1000;
}

.search-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 1.5rem;
  color: var(--text-secondary);
}

.spinner-small {
  width: 20px;
  height: 20px;
  border: 2px solid var(--border-color);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.results-list {
  padding: 0.5rem 0;
}

.result-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  text-decoration: none;
  color: inherit;
  transition: background 0.2s;
  cursor: pointer;
}

.result-item:hover {
  background: var(--hover-bg);
}

.result-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--bg-layout);
  flex-shrink: 0;
}

.result-info {
  flex: 1;
  min-width: 0;
}

.result-name {
  font-weight: 600;
  color: var(--text-main);
  margin: 0 0 0.25rem 0;
  font-size: 0.95rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.result-username {
  color: var(--text-secondary);
  font-size: 0.85rem;
  margin: 0 0 0.25rem 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.result-career {
  color: var(--primary-color);
  font-size: 0.8rem;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.no-results {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: 2rem 1rem;
  color: var(--text-secondary);
}

.no-results svg {
  width: 48px;
  height: 48px;
  opacity: 0.5;
}

.no-results p {
  margin: 0;
  font-size: 0.9rem;
}

/* Mobile responsive */
@media (max-width: 768px) {
  .search-container {
    max-width: 100%;
  }

  .search-input {
    font-size: 16px; /* Prevent zoom on iOS */
  }
}
</style>


