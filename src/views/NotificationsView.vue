<!-- frontend/src/views/NotificationsView.vue -->
<template>
  <div class="notifications-page">
    <div class="header-section">
      <h2>Notificaciones</h2>
      <button v-if="notifications.length > 0" class="btn-secondary" @click="handleMarkAllRead">
        Marcar todo como leído
      </button>
    </div>

    <!-- Filtros opcionales (por si el usuario quiere separar alertas de mensajes/follows) -->
    <div class="filter-tabs">
      <button :class="['filter-btn', { active: activeFilter === 'all' }]" @click="activeFilter = 'all'">Todas</button>
      <button :class="['filter-btn', { active: activeFilter === 'unread' }]" @click="activeFilter = 'unread'">No leídas</button>
    </div>

    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
    </div>

    <div v-else-if="filteredNotifications.length > 0" class="notifications-list">
      <div 
        v-for="notif in filteredNotifications" 
        :key="notif.id"
        class="notification-card"
        :class="{ 'unread': !notif.read_at }"
      >
        <!-- Ícono interactivo -->
        <div class="notif-icon-circle" :class="'bg-' + getIconType(notif)">
          {{ getIconEmoji(notif) }}
        </div>

        <div class="notif-body" @click="handleNotificationClick(notif)">
          <p class="notif-message">{{ notif.data?.message || 'Tienes una nueva notificación' }}</p>
          <span class="notif-date">{{ formatDateTime(notif.created_at) }}</span>
        </div>

        <div class="notif-actions">
          <button v-if="!notif.read_at" class="action-btn circle-btn" title="Marcar como leída" @click.stop="handleMarkAsRead(notif)">
            <svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="8"/></svg>
          </button>
          <button class="action-btn delete-btn" title="Eliminar" @click.stop="handleDelete(notif.id)">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zm2.46-7.12l1.41-1.41L12 12.59l2.12-2.12 1.41 1.41L13.41 14l2.12 2.12-1.41 1.41L12 15.41l-2.12 2.12-1.41-1.41L10.59 14l-2.13-2.12zM15.5 4l-1-1h-5l-1 1H5v2h14V4z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <div class="empty-icon-large">🔕</div>
      <h3>No tienes notificaciones</h3>
      <p>Cuando alguien interactúe contigo o tus publicaciones, te avisaremos por aquí.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getNotifications, markAsRead, markAllAsRead, deleteNotification } from '@/services/notifications'

const router = useRouter()
const notifications = ref([])
const loading = ref(true)
const activeFilter = ref('all') // 'all', 'unread'

// Computed filters
const filteredNotifications = computed(() => {
  if (activeFilter.value === 'unread') {
    return notifications.value.filter(n => !n.read_at)
  }
  return notifications.value
})

const getIconType = (notif) => notif.data?.type || 'default'
const getIconEmoji = (notif) => {
  const types = {
    'follow': '👤',
    'reaction': '❤️',
    'comment': '💬',
    'mention': '📣',
    'message': '📩',
    'event': '📅',
    'friendship': '🤝',
    'report': '🚩'
  }
  return types[getIconType(notif)] || '🔔'
}

const loadData = async () => {
  loading.value = true
  try {
    notifications.value = await getNotifications()
  } catch (error) {
    console.error('Error fetching notifications:', error)
  } finally {
    loading.value = false
  }
}

const handleMarkAllRead = async () => {
  try {
    await markAllAsRead()
    notifications.value.forEach(n => n.read_at = new Date().toISOString())
  } catch (error) {
    console.error('Error marking all as read:', error)
  }
}

const handleMarkAsRead = async (notif) => {
  try {
    notif.read_at = new Date().toISOString()
    await markAsRead(notif.id)
  } catch (error) {
    console.error('Error marking as read:', error)
  }
}

const handleDelete = async (id) => {
  if (!confirm('¿Estás seguro de eliminar esta notificación?')) return
  try {
    await deleteNotification(id)
    notifications.value = notifications.value.filter(n => n.id !== id)
  } catch (error) {
    console.error('Error deleting notification:', error)
  }
}

const handleNotificationClick = async (notif) => {
  if (!notif.read_at) {
    await handleMarkAsRead(notif)
  }
  if (notif.data?.url) {
    router.push(notif.data.url)
  }
}

const formatDateTime = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('es-MX', {
    year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  }).format(date)
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.notifications-page {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  padding: 1.5rem;
  max-width: 800px;
  margin: 0 auto;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.header-section h2 {
  margin: 0;
  color: #050505;
  font-size: 1.5rem;
}

.btn-secondary {
  background: #f0f2f5;
  color: #050505;
  border: none;
  font-weight: 600;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-secondary:hover {
  background: #e4e6eb;
}

.filter-tabs {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid #e4e6eb;
}

.filter-btn {
  background: transparent;
  border: none;
  border-bottom: 3px solid transparent;
  padding: 0.75rem 0.5rem;
  font-weight: 600;
  color: #65676b;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.2s;
}

.filter-btn:hover {
  color: #03837b;
}

.filter-btn.active {
  color: #03837b;
  border-bottom-color: #03837b;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 4rem;
}

.spinner {
  width: 36px;
  height: 36px;
  border: 4px solid rgba(0, 180, 157, 0.2);
  border-top-color: #03837b;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.notifications-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.notification-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid #f0f2f5;
  transition: background 0.2s;
}

.notification-card:hover {
  background: #fafafa;
}

.notification-card.unread {
  background: rgba(0, 180, 157, 0.05);
  border-color: rgba(0, 180, 157, 0.2);
}

.notification-card.unread:hover {
  background: rgba(0, 180, 157, 0.1);
}

.notif-icon-circle {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #e4e6eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  flex-shrink: 0;
}

.bg-follow { background: #e8f5e9; }
.bg-reaction { background: #fce4ec; }
.bg-comment { background: #e3f2fd; }
.bg-mention { background: #fff3e0; }
.bg-report { background: #ffebee; }

.notif-body {
  flex: 1;
  cursor: pointer;
}

.notif-message {
  margin: 0 0 0.25rem 0;
  color: #050505;
  font-size: 1rem;
  line-height: 1.4;
}

.unread .notif-message {
  font-weight: 600;
}

.notif-date {
  font-size: 0.8rem;
  color: #65676b;
}

.notif-actions {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.action-btn svg {
  width: 20px;
  height: 20px;
}

.circle-btn {
  color: #03837b;
}

.circle-btn:hover {
  background: rgba(0, 180, 157, 0.1);
}

.delete-btn {
  color: #65676b;
}

.delete-btn:hover {
  color: #e41e3f;
  background: #ffebee;
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 1rem;
  text-align: center;
  color: #65676b;
}

.empty-icon-large {
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.6;
}

.empty-state h3 {
  margin: 0 0 0.5rem 0;
  color: #050505;
}

.empty-state p {
  margin: 0;
  max-width: 400px;
}
</style>
