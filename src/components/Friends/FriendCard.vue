<!-- frontend/src/components/Friends/FriendCard.vue -->
<template>
  <div class="friend-card">
    <router-link :to="`/perfil/${friend.username}`" class="friend-link">
      <img :src="friendAvatar" :alt="friendName" class="friend-avatar" />
    </router-link>
    
    <div class="friend-info">
      <router-link :to="`/perfil/${friend.username}`" class="friend-name">
        {{ friendName }}
      </router-link>
      <p class="friend-username">
        @{{ friend.username }}
        <span v-if="friend.is_mutual" class="badge-mutual" title="Te sigue y le sigues">Amigo</span>
      </p>
      <p class="friend-career">{{ friend.carrera }}</p>
    </div>
    
    <div class="friend-actions">
      <button 
        class="btn-message" 
        @click="handleMessage"
        title="Enviar mensaje"
      >
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z"/>
        </svg>
      </button>
      
      <button 
        class="btn-menu" 
        @click="toggleMenu"
        title="Más opciones"
      >
        <svg viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="5" r="2"/>
          <circle cx="12" cy="12" r="2"/>
          <circle cx="12" cy="19" r="2"/>
        </svg>
      </button>
      
      <transition name="dropdown">
        <div v-if="showMenu" class="dropdown-menu">
          <button @click="handleViewProfile" class="dropdown-item">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
            </svg>
            Ver perfil
          </button>
          
          <button @click="handleUnfollow" class="dropdown-item">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11H7v-2h10v2z"/>
            </svg>
            Dejar de seguir
          </button>
          
          <button @click="handleBlock" class="dropdown-item danger">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/>
            </svg>
            Bloquear
          </button>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { unfollowUser } from '../../services/users'
import { blockUser } from '../../services/friends'

const props = defineProps({
  friend: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['unfollowed', 'blocked', 'message'])

const router = useRouter()
const showMenu = ref(false)

const friendName = computed(() => {
  if (props.friend.show_name === false) {
    return props.friend.username
  }
  const nombre = props.friend.nombre || ''
  const apellidos = props.friend.apellidos || ''
  return `${nombre} ${apellidos}`.trim() || props.friend.username
})

const friendAvatar = computed(() => {
  if (props.friend.foto) {
    if (props.friend.foto.startsWith('http')) {
      return props.friend.foto
    }
    const apiUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
    return `${apiUrl}/media/file?path=${props.friend.foto}`
  }
  
  const genero = props.friend.genero?.toLowerCase()
  if (genero === 'masculino') return '/avatar-male.svg'
  if (genero === 'femenino') return '/avatar-female.svg'
  return '/avatar-default.svg'
})

const toggleMenu = () => {
  showMenu.value = !showMenu.value
}

const handleMessage = () => {
  showMenu.value = false
  emit('message', props.friend)
}

const handleViewProfile = () => {
  showMenu.value = false
  router.push(`/perfil/${props.friend.username}`)
}

const handleUnfollow = async () => {
  if (!confirm(`¿Dejar de seguir a ${friendName.value}? Ya no serán amigos.`)) return
  
  showMenu.value = false
  try {
    await unfollowUser(props.friend.id)
    emit('unfollowed', props.friend.id)
  } catch (error) {
    console.error('Error al dejar de seguir:', error)
    alert('Error al dejar de seguir')
  }
}

const handleBlock = async () => {
  if (!confirm(`¿Bloquear a ${friendName.value}? No podrán interactuar entre ustedes.`)) return
  
  showMenu.value = false
  try {
    await blockUser(props.friend.id)
    emit('blocked', props.friend.id)
  } catch (error) {
    console.error('Error al bloquear:', error)
    alert('Error al bloquear usuario')
  }
}
</script>

<style scoped>
.friend-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: var(--bg-card);
  border-radius: 8px;
  box-shadow: 0 1px 3px var(--shadow-color);
  border: 1px solid var(--border-color);
  transition: all 0.2s;
}

.friend-card:hover {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.friend-link {
  flex-shrink: 0;
}

.friend-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--border-color);
}

.friend-info {
  flex: 1;
  min-width: 0;
}

.friend-name {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-main);
  text-decoration: none;
  display: block;
  margin-bottom: 0.25rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.friend-name:hover {
  color: var(--primary-color);
}

.friend-username {
  font-size: 0.85rem;
  color: var(--primary-color);
  margin: 0 0 0.25rem 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.badge-mutual {
  background: rgba(0, 180, 157, 0.15);
  color: var(--primary-color);
  font-size: 0.7rem;
  font-weight: 700;
  padding: 0.15rem 0.4rem;
  border-radius: 4px;
}

.friend-career {
  font-size: 0.8rem;
  color: var(--text-secondary);
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.friend-actions {
  display: flex;
  gap: 0.5rem;
  position: relative;
}

.btn-message,
.btn-menu {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: var(--bg-layout);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.btn-message svg,
.btn-menu svg {
  width: 20px;
  height: 20px;
  color: var(--text-main);
}

.btn-message {
  background: var(--primary-color);
}

.btn-message svg {
  color: white;
}

.btn-message:hover {
  background: var(--hover-bg);
  transform: scale(1.05);
}

.btn-menu:hover {
  background: var(--border-color);
}

.dropdown-menu {
  position: absolute;
  top: 45px;
  right: 0;
  background: var(--bg-card);
  border-radius: 8px;
  box-shadow: 0 4px 12px var(--shadow-color);
  border: 1px solid var(--border-color);
  padding: 0.5rem 0;
  z-index: 10;
  min-width: 200px;
}

.dropdown-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border: none;
  background: none;
  cursor: pointer;
  transition: background 0.2s;
  font-size: 0.9rem;
  color: var(--text-main);
  text-align: left;
}

.dropdown-item:hover {
  background: var(--hover-bg);
}

.dropdown-item.danger {
  color: #c41e3a;
}

.dropdown-item svg {
  width: 20px;
  height: 20px;
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>


