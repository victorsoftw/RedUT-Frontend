<!-- frontend/src/components/Feed/ReactionsModal.vue -->
<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-container">
      <div class="modal-header">
        <h3>Reacciones</h3>
        <button class="close-btn" @click="$emit('close')">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </div>

      <div class="tabs">
        <button 
          class="tab-btn" 
          :class="{ active: selectedEmoji === 'all' }"
          @click="selectedEmoji = 'all'"
        >
          Todas {{ totalCount }}
        </button>
        <button 
          v-for="(count, emoji) in reactionCounts" 
          :key="emoji"
          class="tab-btn"
          :class="{ active: selectedEmoji === emoji }"
          @click="selectedEmoji = emoji"
        >
          {{ emoji }} {{ count }}
        </button>
      </div>

      <div class="users-list" v-if="loading">
        <div class="spinner"></div>
        <p class="loading-text">Cargando reacciones...</p>
      </div>
      
      <div class="users-list" v-else-if="filteredUsers.length > 0">
        <div v-for="reaction in filteredUsers" :key="reaction.id" class="user-item">
          <div class="user-info">
            <router-link :to="`/perfil/${reaction.user.username}`" @click="$emit('close')">
              <img :src="reaction.user.foto || '/avatar-default.svg'" alt="Avatar" class="user-avatar" />
            </router-link>
            <div class="user-details">
              <router-link :to="`/perfil/${reaction.user.username}`" class="user-name" @click="$emit('close')">
                {{ reaction.user.nombre || reaction.user.username }} {{ reaction.user.apellidos || '' }}
              </router-link>
              <span class="user-career">{{ reaction.user.carrera }}</span>
            </div>
          </div>
          <span class="reaction-emoji">{{ reaction.emoji }}</span>
        </div>
      </div>
      
      <div class="users-list empty" v-else>
        <p>No hay reacciones aquí.</p>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '@/services/api' // o donde tengas configurado el axios

const props = defineProps({
  postId: {
    type: [Number, String],
    required: true
  },
  targetType: {
    type: String,
    default: 'post'
  }
})

const emit = defineEmits(['close'])

const loading = ref(true)
const users = ref([])
const selectedEmoji = ref('all')

onMounted(async () => {
  try {
    let endpoint = `/posts/${props.postId}/reactions`
    if (props.targetType === 'event') {
        endpoint = `/events/${props.postId}/reactions`
    } else if (props.targetType === 'news') {
        endpoint = `/news/${props.postId}/reactions`
    }
    
    const response = await api.get(endpoint)
    // Asumimos que response.data devuelve la lista de usuarios con su tipo de reacción
    users.value = response.data.all_reactions || response.data.reactions || response.data || []
  } catch (error) {
    console.error('Error al cargar las reacciones:', error)
  } finally {
    loading.value = false
  }
})

const totalCount = computed(() => users.value.length)

const reactionCounts = computed(() => {
  const counts = {}
  users.value.forEach(r => {
    const emoji = r.emoji
    if (emoji) {
      counts[emoji] = (counts[emoji] || 0) + 1
    }
  })
  return counts
})

const filteredUsers = computed(() => {
  if (selectedEmoji.value === 'all') return users.value
  return users.value.filter(r => r.emoji === selectedEmoji.value)
})

</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal-container {
  background: var(--bg-card, white);
  width: 100%;
  max-width: 450px;
  max-height: 80vh;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 10px 25px rgba(0,0,0,0.2);
  border: 1px solid var(--border-color, #e4e6eb);
}

.modal-header {
  padding: 1rem;
  border-bottom: 1px solid var(--border-color, #e4e6eb);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.2rem;
  color: var(--text-main, #050505);
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
  color: var(--text-secondary, #65676b);
}

.close-btn:hover {
  background: var(--hover-bg, #f0f2f5);
}

.close-btn svg {
  width: 20px;
  height: 20px;
}

.tabs {
  display: flex;
  padding: 0.5rem 1rem;
  border-bottom: 1px solid var(--border-color, #e4e6eb);
  gap: 0.5rem;
  overflow-x: auto;
}

.tab-btn {
  background: none;
  border: none;
  padding: 0.5rem 0.75rem;
  border-radius: 20px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
  font-weight: 600;
  color: var(--text-secondary, #65676b);
}

.tab-btn:hover {
  background: var(--hover-bg, #f0f2f5);
}

.tab-btn.active {
  background: rgba(0, 180, 157, 0.1);
  color: var(--primary-color, #03837b);
}

.users-list {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-height: 200px;
}

.users-list.empty {
  align-items: center;
  justify-content: center;
  color: var(--text-secondary, #65676b);
}

.user-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--hover-bg, #f0f2f5);
}

.user-details {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-weight: 600;
  color: var(--text-main, #050505);
  text-decoration: none;
  font-size: 0.95rem;
}

.user-name:hover {
  text-decoration: underline;
}

.user-career {
  font-size: 0.8rem;
  color: var(--text-secondary, #65676b);
}

.reaction-emoji {
  font-size: 1.5rem;
  margin-left: auto;
}

.spinner {
  border: 3px solid var(--hover-bg, #f0f2f5);
  border-top: 3px solid var(--primary-color, #03837b);
  border-radius: 50%;
  width: 24px;
  height: 24px;
  animation: spin 1s linear infinite;
  margin: 0 auto 0.5rem;
}
.loading-text {
  text-align: center;
  color: var(--text-secondary, #65676b);
  font-size: 0.9rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>



