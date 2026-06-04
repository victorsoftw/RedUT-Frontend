<!-- frontend/src/components/Friends/FriendsList.vue -->
<template>
  <div class="friends-list-container">
    
    <!-- Header -->
    <div class="list-header">
      <h3 class="list-title">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
        </svg>
        Mis Amigos ({{ friendsCount }})
      </h3>
      
      <div class="search-box">
        <svg viewBox="0 0 24 24" fill="currentColor" class="search-icon">
          <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
        </svg>
        <input 
          v-model="searchQuery"
          type="text" 
          placeholder="Buscar amigos..."
          class="search-input"
        />
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Cargando amigos...</p>
    </div>

    <!-- Empty state -->
    <div v-else-if="filteredFriends.length === 0 && !searchQuery" class="empty-state">
      <div class="empty-icon">👥</div>
      <h4>Aún no tienes amigos</h4>
      <p>Sigue a otros usuarios y cuando ellos te sigan de vuelta, se volverán amigos automáticamente.</p>
      <router-link to="/inicio" class="btn-primary">
        Explorar usuarios
      </router-link>
    </div>

    <!-- No results -->
    <div v-else-if="filteredFriends.length === 0 && searchQuery" class="empty-state">
      <div class="empty-icon">🔍</div>
      <h4>No se encontraron amigos</h4>
      <p>Intenta con otro término de búsqueda</p>
    </div>

    <!-- Lista de amigos -->
    <div v-else class="friends-grid">
      <FriendCard 
        v-for="friend in filteredFriends" 
        :key="friend.id"
        :friend="friend"
        @unfollowed="handleUnfollowed"
        @blocked="handleBlocked"
        @message="handleMessage"
      />
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getFriends } from '../../services/friends'
import FriendCard from './FriendCard.vue'

const router = useRouter()

const friends = ref([])
const loading = ref(true)
const searchQuery = ref('')

const friendsCount = computed(() => friends.value.length)

const filteredFriends = computed(() => {
  if (!searchQuery.value) return friends.value
  
  const query = searchQuery.value.toLowerCase()
  return friends.value.filter(friend => {
    const nombre = friend.nombre?.toLowerCase() || ''
    const apellidos = friend.apellidos?.toLowerCase() || ''
    const username = friend.username?.toLowerCase() || ''
    const carrera = friend.carrera?.toLowerCase() || ''
    
    return nombre.includes(query) || 
           apellidos.includes(query) || 
           username.includes(query) ||
           carrera.includes(query)
  })
})

const loadFriends = async () => {
  loading.value = true
  try {
    const responseArray = await getFriends()
    friends.value = responseArray || []
  } catch (error) {
    console.error('Error al cargar amigos:', error)
  } finally {
    loading.value = false
  }
}

const handleUnfollowed = (friendId) => {
  friends.value = friends.value.filter(f => f.id !== friendId)
}

const handleBlocked = (friendId) => {
  friends.value = friends.value.filter(f => f.id !== friendId)
}

const handleMessage = (friend) => {
  // Navegar al chat con este amigo
  router.push(`/mensajes/${friend.id}`)
}

onMounted(() => {
  loadFriends()
})
</script>

<style scoped>
.friends-list-container {
  background: var(--bg-card);
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px var(--shadow-color);
  border: 1px solid var(--border-color);
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  gap: 1rem;
  flex-wrap: wrap;
}

.list-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0;
}

.list-title svg {
  width: 24px;
  height: 24px;
  color: var(--primary-color);
}

.search-box {
  position: relative;
  flex: 1;
  max-width: 400px;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  color: var(--text-secondary);
}

.search-input {
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  border: 1px solid var(--border-color);
  background: var(--bg-layout);
  color: var(--text-main);
  border-radius: 20px;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px var(--shadow-color);
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  gap: 1rem;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid var(--hover-bg);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-state p {
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.empty-state {
  text-align: center;
  padding: 3rem 2rem;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.empty-state h4 {
  font-size: 1.25rem;
  color: var(--text-main);
  margin: 0 0 0.5rem 0;
}

.empty-state p {
  color: var(--text-secondary);
  margin: 0 0 1.5rem 0;
}

.btn-primary {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  background: var(--primary-color);
  color: white;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.2s;
}

.btn-primary:hover {
  background: var(--hover-bg);
  transform: translateY(-2px);
}

.friends-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1rem;
}

@media (max-width: 768px) {
  .list-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-box {
    max-width: 100%;
  }
  
  .friends-grid {
    grid-template-columns: 1fr;
  }
}
</style>


