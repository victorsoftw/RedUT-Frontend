<!-- frontend/src/components/Common/SearchBar.vue -->
<template>
  <div class="search-bar-container" ref="searchContainerRef">
    <div class="search-input-wrapper" :class="{ 'is-focused': isFocused }">
      <svg class="search-icon" viewBox="0 0 24 24" fill="currentColor">
        <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
      </svg>
      
      <input 
        type="text" 
        v-model="query" 
        placeholder="Buscar" 
        class="search-input"
        @focus="handleFocus"
        @input="handleInput"
        @keydown.enter="submitSearch"
      />

      <button v-if="query" class="clear-btn" @click="clearSearch">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
        </svg>
      </button>
    </div>

    <!-- Dropdown predictivo -->
    <transition name="fade">
      <div v-if="showDropdown" class="search-dropdown">
        
        <!-- Estado de carga -->
        <div v-if="loading" class="dropdown-section loading-state">
          <div class="spinner"></div>
          <span>Buscando...</span>
        </div>

        <!-- Resultados -->
        <div v-else-if="query && results.length > 0" class="dropdown-section">
          <h4 class="section-title">Resultados</h4>
          <div class="results-list">
            <div 
              v-for="item in results" 
              :key="`${item.type}-${item.id}`" 
              class="result-item"
              @click="goToResult(item)"
            >
              <div class="result-avatar-wrapper">
                <img :src="item.foto || '/avatar-default.svg'" class="result-avatar" v-if="item.type === 'user'" />
                <img :src="item.foto" class="result-avatar" v-else-if="(item.type === 'product' || item.type === 'event' || item.type === 'news') && item.foto" />
                <div class="result-icon post-icon" v-else-if="item.type === 'post'">📝</div>
                <div class="result-icon post-icon" v-else-if="item.type === 'event'">📅</div>
                <div class="result-icon post-icon" v-else-if="item.type === 'news'">📰</div>
                <div class="result-icon post-icon" v-else-if="item.type === 'product'">🛍</div>
                <div class="result-icon post-icon" v-else>🔍</div>
              </div>
              <div class="result-info">
                <span class="result-name">{{ item.name }}</span>
                <span class="result-sub">{{ item.description }}</span>
              </div>
              <span class="result-type-badge" :class="`badge-${item.type}`">
                {{ item.type === 'user' ? 'Persona' : item.type === 'post' ? 'Post' : item.type === 'event' ? 'Evento' : item.type === 'news' ? 'Noticia' : 'Marketplace' }}
              </span>
            </div>
          </div>
          <button class="view-all-btn" @click="submitSearch">
            Ver más resultados para "{{ query }}"
          </button>
        </div>

        <!-- Historial Reciente (Si no hay query) -->
        <div v-else-if="!query && history.length > 0" class="dropdown-section">
          <div class="history-header">
            <h4 class="section-title">Búsquedas recientes</h4>
            <button class="clear-history-btn" @click="clearHistory">Borrar todo</button>
          </div>
          <div class="history-list">
            <button 
              v-for="term in history" 
              :key="term.id" 
              class="history-item"
              @click="applyHistoryTerm(term.query)"
            >
              <svg class="history-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
              </svg>
              <span>{{ term.query }}</span>
            </button>
          </div>
        </div>

        <!-- Sin resultados -->
        <div v-else-if="query && results.length === 0 && !loading" class="dropdown-section empty-state">
          <p>No encontramos resultados para "{{ query }}"</p>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { quickSearch, getSearchHistory, clearSearchHistory, saveSearchTerm } from '@/services/search'

const router = useRouter()
const route = useRoute()
const query = ref('')
const isFocused = ref(false)
const showDropdown = ref(false)
const loading = ref(false)
const results = ref([])
const history = ref([])
const searchContainerRef = ref(null)

let timeout = null

// Watch route changes to sync search bar input value or clear it
watch(() => route.path, (newPath) => {
  showDropdown.value = false
  isFocused.value = false
  results.value = []   // ← limpiar resultados al cambiar de ruta
  clearTimeout(timeout)
  if (newPath === '/buscar') {
    query.value = route.query.q || ''
  } else {
    query.value = ''
  }
}, { immediate: true })

watch(() => route.query.q, (newQ) => {
  showDropdown.value = false
  isFocused.value = false
  if (route.path === '/buscar') {
    query.value = newQ || ''
  }
})

const handleFocus = async () => {
  isFocused.value = true
  showDropdown.value = true
  if (!query.value && history.value.length === 0) {
    await loadHistory()
  }
}

const loadHistory = async () => {
  try {
    history.value = await getSearchHistory()
  } catch (error) {
    console.error('Error load history', error)
  }
}

const handleInput = () => {
  showDropdown.value = true
  clearTimeout(timeout)
  
  if (!query.value.trim()) {
    results.value = []
    loading.value = false
    if (route.path === '/buscar') {
      router.push('/dashboard')
    }
    return
  }
  
  loading.value = true
  timeout = setTimeout(async () => {
    try {
      results.value = await quickSearch(query.value)
    } catch (error) {
      console.error('Error predictive search', error)
      results.value = []
    } finally {
      loading.value = false
    }
  }, 400) // 400ms debounce
}

const submitSearch = async () => {
  if (!query.value.trim()) return
  showDropdown.value = false
  isFocused.value = false
  
  // Guardamos término asíncronamente
  saveSearchTerm(query.value)
  history.value.unshift({ id: Date.now(), query: query.value })
  
  router.push({ path: '/buscar', query: { q: query.value } })
}

const clearSearch = () => {
  query.value = ''
  results.value = []
  showDropdown.value = false
  isFocused.value = false
  if (route.path === '/buscar') {
    router.push('/dashboard')
  }
}

const clearHistory = async () => {
  try {
    await clearSearchHistory()
    history.value = []
  } catch(e) {}
}

const applyHistoryTerm = (term) => {
  query.value = term
  submitSearch()
}

const goToResult = (item) => {
  showDropdown.value = false
  isFocused.value = false
  
  if (item.type === 'user') {
    router.push(`/perfil/${item.username}`)
  } else if (item.type === 'product') {
    router.push({ path: '/marketplace', query: { product: item.id } })
  } else {
    router.push(`/post/${item.id}`)
  }
}

const handleClickOutside = (e) => {
  if (searchContainerRef.value && !searchContainerRef.value.contains(e.target)) {
    showDropdown.value = false
    isFocused.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  clearTimeout(timeout)
})
</script>

<style scoped>
.search-bar-container {
  position: relative;
  width: 100%;
  max-width: 450px;
  z-index: 100;
}

.search-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  padding: 0.4rem 1rem;
  transition: all 0.2s;
  border: 1px solid transparent;
}

.search-input-wrapper.is-focused {
  background: var(--bg-card);
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px var(--shadow-color);
}

.search-input-wrapper.is-focused .search-input {
  color: var(--text-main);
}

.search-input-wrapper.is-focused .search-icon {
  color: var(--text-secondary);
}

.search-input-wrapper.is-focused .search-input::placeholder {
  color: var(--text-secondary);
}

.search-icon {
  width: 18px;
  height: 18px;
  color: rgba(255, 255, 255, 0.7);
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  border: none;
  background: transparent;
  padding: 0.2rem 0.5rem;
  font-size: 0.95rem;
  color: white;
  font-family: inherit;
  outline: none;
}

.search-input::placeholder {
  color: rgba(255, 255, 255, 0.7);
}

.clear-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  transition: background 0.2s;
}

.clear-btn:hover {
  background: var(--hover-bg);
}

.clear-btn svg {
  width: 16px;
  height: 16px;
}

/* Dropdown */
.search-dropdown {
  position: absolute;
  top: calc(100% + 5px);
  left: 0;
  width: 100%;
  background: var(--bg-card);
  border-radius: 8px;
  box-shadow: 0 4px 12px var(--shadow-color);
  border: 1px solid var(--border-color);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}

.dropdown-section {
  padding: 0.5rem 0;
}

.section-title {
  margin: 0;
  padding: 0.5rem 1rem;
  font-size: 0.85rem;
  color: var(--text-secondary);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.loading-state {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  color: var(--text-secondary);
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid var(--border-color);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-right: 1rem;
}

.clear-history-btn {
  background: transparent;
  border: none;
  color: #e41e3f;
  font-size: 0.8rem;
  cursor: pointer;
  padding: 0;
}

.clear-history-btn:hover {
  text-decoration: underline;
}

.history-item {
  width: 100%;
  text-align: left;
  background: transparent;
  border: none;
  padding: 0.5rem 1rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  font-size: 0.95rem;
  color: var(--text-main);
  transition: background 0.2s;
}

.history-item:hover {
  background: var(--hover-bg);
}

.history-icon {
  width: 20px;
  height: 20px;
  color: var(--text-secondary);
}

/* Resultados rápidos */
.results-list {
  display: flex;
  flex-direction: column;
}

.result-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 1rem;
  cursor: pointer;
  transition: background 0.2s;
}

.result-item:hover {
  background: var(--hover-bg);
}

.result-avatar-wrapper {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--hover-bg);
}

.result-avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.post-icon {
  font-size: 1.2rem;
}

.result-info {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.result-name {
  font-weight: 600;
  color: var(--text-main);
  font-size: 0.95rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.result-sub {
  font-size: 0.8rem;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.view-all-btn {
  width: 100%;
  padding: 0.75rem;
  background: var(--hover-bg);
  border: none;
  color: var(--primary-color);
  font-weight: 600;
  cursor: pointer;
  border-top: 1px solid var(--border-color);
  transition: background 0.2s;
}
.view-all-btn:hover { background: var(--border-color); }
.result-type-badge { font-size: 0.7rem; padding: 0.15rem 0.45rem; border-radius: 10px; font-weight: 600; margin-left: auto; flex-shrink: 0; white-space: nowrap; }
.badge-user { background: rgba(52,152,219,0.15); color: #3498db; }
.badge-post { background: rgba(39,174,96,0.15); color: #27ae60; }
.badge-product { background: rgba(243,156,18,0.15); color: #f39c12; }
.badge-event { background: rgba(139,92,246,0.15); color: #8B5CF6; }
.badge-news { background: rgba(16,185,129,0.15); color: #10B981; }

.empty-state {
  padding: 1rem;
  text-align: center;
  color: var(--text-secondary);
  font-size: 0.95rem;
}
</style>



