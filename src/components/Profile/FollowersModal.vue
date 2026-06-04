<!-- frontend/src/components/Profile/FollowersModal.vue -->
<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-container">
      
      <!-- Header -->
      <div class="modal-header">
        <h2>{{ title }}</h2>
        <button @click="$emit('close')" class="close-btn">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </div>

      <!-- Tabs -->
      <div class="tabs">
        <button 
          class="tab" 
          :class="{ active: activeTab === 'followers' }"
          @click="activeTab = 'followers'"
        >
          {{ isOwnProfile ? 'Mis seguidores' : 'Seguidores' }} ({{ followers.length }})
        </button>
        <button 
          class="tab" 
          :class="{ active: activeTab === 'following' }"
          @click="activeTab = 'following'"
        >
          {{ isOwnProfile ? 'Personas que sigo' : 'Siguiendo' }} ({{ following.length }})
        </button>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Cargando...</p>
      </div>

      <!-- Content -->
      <div v-else class="modal-content">
        
        <!-- Lista de seguidores -->
        <div v-if="activeTab === 'followers'">
          <div v-if="followers.length === 0" class="empty-state">
            <p>{{ isOwnProfile ? 'Aún no tienes seguidores' : 'Este usuario no tiene seguidores' }}</p>
          </div>
          <div v-else class="users-list">
            <div 
              v-for="user in followers" 
              :key="user.id" 
              class="user-item"
            >
              <img :src="getUserAvatar(user)" :alt="user.nombre" class="user-avatar" @click.stop="goToProfile(user.username)">
              <div class="user-info" @click.stop="goToProfile(user.username)">
                <h4>{{ getUserDisplayName(user) }}</h4>
                <p>@{{ user.username }}</p>
              </div>
              <button 
                v-if="isOwnProfile" 
                class="btn-remove-follower"
                @click.stop="removeFollower(user)"
                :disabled="removingId === user.id"
                title="Eliminar seguidor"
              >
                {{ removingId === user.id ? '...' : '✕' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Lista de siguiendo -->
        <div v-if="activeTab === 'following'">
          <div v-if="following.length === 0" class="empty-state">
            <p>{{ isOwnProfile ? 'No sigues a nadie aún' : 'Este usuario no sigue a nadie' }}</p>
          </div>
          <div v-else class="users-list">
            <div 
              v-for="user in following" 
              :key="user.id" 
              class="user-item"
              @click="goToProfile(user.username)"
            >
              <img :src="getUserAvatar(user)" :alt="user.nombre" class="user-avatar">
              <div class="user-info">
                <h4>{{ getUserDisplayName(user) }}</h4>
                <p>@{{ user.username }}</p>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getFollowers, getFollowing } from '../../services/users'
import api from '@/services/api'

const props = defineProps({
  userId: {
    type: Number,
    required: true
  },
  isOwnProfile: {
    type: Boolean,
    default: false
  },
  initialTab: {
    type: String,
    default: 'followers'
  }
})

const getUserDisplayName = (user) => {
  if (user.show_name === false) {
    return user.username
  }
  const nombre = user.nombre || ''
  const apellidos = user.apellidos || ''
  return `${nombre} ${apellidos}`.trim() || user.username
}

const emit = defineEmits(['close'])
const router = useRouter()

const activeTab = ref(props.initialTab)
const followers = ref([])
const following = ref([])
const loading = ref(true)
const removingId = ref(null)

const title = computed(() => {
  if (activeTab.value === 'followers') {
    return props.isOwnProfile ? 'Mis seguidores' : 'Seguidores'
  }
  return props.isOwnProfile ? 'Personas que sigo' : 'Siguiendo'
})

const getUserAvatar = (user) => {
  if (user.foto) {
    if (user.foto.startsWith('http')) {
      return user.foto
    }
    const apiUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
    return `${apiUrl}/media/file?path=${user.foto}`
  }
  
  const genero = user.genero?.toLowerCase()
  if (genero === 'masculino') return '/avatar-male.svg'
  if (genero === 'femenino') return '/avatar-female.svg'
  return '/avatar-default.svg'
}

const loadLists = async () => {
  loading.value = true
  try {
    const [followersData, followingData] = await Promise.all([
      getFollowers(props.userId),
      getFollowing(props.userId)
    ])
    
    followers.value = followersData.users || []
    following.value = followingData.users || []
  } catch (error) {
    console.error('Error al cargar listas:', error)
  } finally {
    loading.value = false
  }
}

const removeFollower = async (user) => {
  if (!confirm(`¿Eliminar a @${user.username} de tus seguidores?`)) return
  removingId.value = user.id
  try {
    await api.delete(`/users/${user.id}/remove-follower`)
    followers.value = followers.value.filter(f => f.id !== user.id)
  } catch (error) {
    console.error('Error al eliminar seguidor:', error)
    alert('Error al eliminar el seguidor. Inténtalo de nuevo.')
  } finally {
    removingId.value = null
  }
}

const goToProfile = (username) => {
  emit('close')
  router.push(`/perfil/${username}`)
}

onMounted(() => {
  loadLists()
})
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-container {
  background: var(--bg-card);
  border-radius: 12px;
  width: 100%;
  max-width: 500px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 20px var(--shadow-color);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--border-color);
}

.modal-header h2 {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0;
}

.close-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--hover-bg);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s;
}

.close-btn:hover {
  background: var(--border-color);
}

.close-btn svg {
  width: 20px;
  height: 20px;
  color: var(--text-main);
}

.tabs {
  display: flex;
  border-bottom: 1px solid var(--border-color);
}

.tab {
  flex: 1;
  padding: 1rem;
  background: none;
  border: none;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.tab:hover {
  background: var(--hover-bg);
}

.tab.active {
  color: var(--primary-color);
}

.tab.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--primary-color);
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--border-color);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-state p {
  margin-top: 1rem;
  color: var(--text-secondary);
}

.modal-content {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
}

.empty-state {
  padding: 3rem 1rem;
  text-align: center;
  color: var(--text-secondary);
}

.users-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.user-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 8px;
  cursor: default;
  transition: background 0.2s;
}

.user-item:hover {
  background: var(--hover-bg);
}

.user-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--bg-layout);
  cursor: pointer;
  flex-shrink: 0;
}

.user-info {
  flex: 1;
  cursor: pointer;
  min-width: 0;
}

.user-info h4 {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-main);
  margin: 0 0 0.25rem 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-info p {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0;
}

.btn-remove-follower {
  background: transparent;
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  border-radius: 6px;
  padding: 0.3rem 0.6rem;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;
  white-space: nowrap;
}

.btn-remove-follower:hover:not(:disabled) {
  background: var(--danger-color);
  border-color: var(--danger-color);
  color: white;
}

.btn-remove-follower:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Scrollbar */
.modal-content::-webkit-scrollbar {
  width: 8px;
}

.modal-content::-webkit-scrollbar-track {
  background: var(--bg-layout);
}

.modal-content::-webkit-scrollbar-thumb {
  background: var(--border-color);
  border-radius: 4px;
}

.modal-content::-webkit-scrollbar-thumb:hover {
  background: var(--text-secondary);
}

@media (max-width: 640px) {
  .modal-container {
    max-height: 90vh;
  }
  
  .modal-header {
    padding: 1rem;
  }
  
  .modal-content {
    padding: 0.75rem;
  }
}
</style>



