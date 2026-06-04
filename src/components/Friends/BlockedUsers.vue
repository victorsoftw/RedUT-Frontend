<!-- frontend/src/components/Friends/BlockedUsers.vue -->
<template>
  <div class="blocked-container">
    
    <!-- Header -->
    <div class="blocked-header">
      <h3 class="blocked-title">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/>
        </svg>
        Usuarios bloqueados
      </h3>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Cargando...</p>
    </div>

    <!-- Empty state -->
    <div v-else-if="blockedUsers.length === 0" class="empty-state">
      <div class="empty-icon">🔓</div>
      <h4>No has bloqueado a nadie</h4>
      <p>Los usuarios que bloquees aparecerán aquí</p>
    </div>

    <!-- Lista de bloqueados -->
    <div v-else class="blocked-list">
      <div 
        v-for="user in blockedUsers" 
        :key="user.id"
        class="blocked-card"
      >
        <img :src="getBlockedAvatar(user)" :alt="getBlockedName(user)" class="blocked-avatar" />
        
        <div class="blocked-info">
          <h4 class="blocked-name">{{ getBlockedName(user) }}</h4>
          <p class="blocked-username">@{{ user.username }}</p>
          <p class="blocked-career">{{ user.carrera }}</p>
        </div>
        
        <button 
          class="btn-unblock"
          @click="handleUnblock(user)"
          :disabled="unblocking === user.id"
        >
          {{ unblocking === user.id ? 'Desbloqueando...' : 'Desbloquear' }}
        </button>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getBlockedUsers, unblockUser } from '../../services/friends'

const blockedUsers = ref([])
const loading = ref(true)
const unblocking = ref(null)

const getBlockedName = (user) => {
  if (user.show_name === false) {
    return user.username
  }
  const nombre = user.nombre || ''
  const apellidos = user.apellidos || ''
  return `${nombre} ${apellidos}`.trim() || user.username
}

const getBlockedAvatar = (user) => {
  if (user.foto) {
    if (user.foto.startsWith('http')) {
      return user.foto
    }
    const apiUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
    return `${apiUrl}/media/file?path=${user.foto}`
  }
  return '/avatar-default.svg'
}

const loadBlockedUsers = async () => {
  loading.value = true
  try {
    const responseArray = await getBlockedUsers()
    blockedUsers.value = responseArray || []
  } catch (error) {
    console.error('Error al cargar bloqueados:', error)
  } finally {
    loading.value = false
  }
}

const handleUnblock = async (user) => {
  if (!confirm(`¿Desbloquear a ${getBlockedName(user)}?`)) return
  
  unblocking.value = user.id
  try {
    await unblockUser(user.id)
    blockedUsers.value = blockedUsers.value.filter(u => u.id !== user.id)
  } catch (error) {
    console.error('Error al desbloquear:', error)
    alert('Error al desbloquear usuario')
  } finally {
    unblocking.value = null
  }
}

onMounted(() => {
  loadBlockedUsers()
})
</script>

<style scoped>
.blocked-container {
  background: var(--bg-card);
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px var(--shadow-color);
}

.blocked-header {
  margin-bottom: 1.5rem;
}

.blocked-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0;
}

.blocked-title svg {
  width: 22px;
  height: 22px;
  color: var(--danger-color);
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  gap: 1rem;
}

.spinner {
  width: 30px;
  height: 30px;
  border: 3px solid var(--border-color);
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
  font-size: 3rem;
  margin-bottom: 1rem;
}

.empty-state h4 {
  font-size: 1.1rem;
  color: var(--text-main);
  margin: 0 0 0.5rem 0;
}

.empty-state p {
  color: var(--text-secondary);
  margin: 0;
}

.blocked-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.blocked-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  transition: all 0.2s;
}

.blocked-card:hover {
  background: var(--hover-bg);
}

.blocked-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--border-color);
  flex-shrink: 0;
  opacity: 0.6;
}

.blocked-info {
  flex: 1;
  min-width: 0;
}

.blocked-name {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-main);
  margin: 0 0 0.25rem 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.blocked-username {
  font-size: 0.8rem;
  color: var(--text-secondary);
  margin: 0 0 0.25rem 0;
}

.blocked-career {
  font-size: 0.75rem;
  color: var(--text-secondary);
  margin: 0;
}

.btn-unblock {
  padding: 0.5rem 1rem;
  background: var(--bg-layout);
  color: var(--text-main);
  border: none;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-unblock:hover:not(:disabled) {
  background: var(--primary-color);
  color: white;
}

.btn-unblock:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 640px) {
  .blocked-card {
    flex-direction: column;
    text-align: center;
  }
  
  .blocked-info {
    width: 100%;
  }
  
  .btn-unblock {
    width: 100%;
  }
}
</style>


