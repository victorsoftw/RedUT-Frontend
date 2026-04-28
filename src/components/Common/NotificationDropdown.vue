<!-- frontend/src/components/Common/NotificationDropdown.vue -->
<template>
  <div class="notification-dropdown-wrapper" ref="dropdownRef">
    <!-- Icono de Campana -->
    <button class="nav-icon bell-btn" title="Notificaciones" @click="toggleDropdown">
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
      </svg>
      <span v-if="unreadCount > 0" class="badge">{{ unreadCount > 99 ? '99+' : unreadCount }}</span>
    </button>

    <!-- Dropdown Panel -->
    <transition name="dropdown">
      <div v-if="isOpen" class="dropdown-panel">
        <div class="panel-header">
          <h3>Notificaciones</h3>
          <div class="header-actions">
            <button v-if="unreadCount > 0" class="mark-read-btn" @click="handleMarkAllRead">
              Marcar todo como leído
            </button>
            <RouterLink to="/notificaciones" class="view-all-btn" @click="isOpen = false">
              Ver todas
            </RouterLink>
          </div>
        </div>

        <div class="panel-content">
          <div v-if="loading" class="loading-state">
            <div class="spinner"></div>
          </div>

          <div v-else-if="notifications.length > 0" class="notifications-list">
            <div 
              v-for="notification in visibleNotifications" 
              :key="notification.id"
              class="notification-item"
              :class="{ 'unread': !notification.read_at }"
              @click="handleNotificationClick(notification)"
            >
              <!-- Icono dinámico según el tipo (type) -->
              <div class="notif-icon" :class="'icon-' + getIconType(notification)">
                 {{ getIconEmoji(notification) }}
              </div>
              
              <div class="notif-content">
                <p class="notif-text">{{ notification.data?.message || 'Tienes una nueva notificación' }}</p>
                <span class="notif-time">{{ formatDate(notification.created_at) }}</span>
              </div>

              <div class="notif-status" v-if="!notification.read_at"></div>
            </div>
          </div>

          <div v-else class="empty-state">
            <div class="empty-icon">🔕</div>
            <p>No tienes notificaciones nuevas</p>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { getNotifications, getUnreadCount, markAsRead, markAllAsRead } from '@/services/notifications'

const router = useRouter()

const isOpen = ref(false)
const dropdownRef = ref(null)
const notifications = ref([])
const unreadCount = ref(0)
const loading = ref(false)

const visibleNotifications = computed(() => {
  return notifications.value.slice(0, 5) // Solo mostrar las 5 más recientes en el dropdown
})

// Tipos de iconos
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
  if (!isOpen.value && !unreadCount.value) {
    // Si acaba de cargar la app, podemos solo traer el conteo para ser más ligeros
    try {
       unreadCount.value = await getUnreadCount()
    } catch(e) {}
    return
  }

  loading.value = true
  try {
    const list = await getNotifications()
    notifications.value = list
    unreadCount.value = list.filter(n => !n.read_at).length
  } catch (error) {
    console.error('Error loading notifications', error)
  } finally {
    loading.value = false
  }
}

const toggleDropdown = async () => {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    await loadData()
  }
}

const handleMarkAllRead = async () => {
  try {
    await markAllAsRead()
    notifications.value.forEach(n => n.read_at = new Date().toISOString())
    unreadCount.value = 0
  } catch (error) {
    console.error('Error marking all as read', error)
  }
}

const handleNotificationClick = async (notif) => {
  isOpen.value = false

  // Marcar como leída silenciosamente
  if (!notif.read_at) {
    notif.read_at = new Date().toISOString()
    unreadCount.value = Math.max(0, unreadCount.value - 1)
    try {
      await markAsRead(notif.id)
    } catch (e) {
      console.error(e)
    }
  }

  // Redirigir si tiene URL
  if (notif.data?.url) {
    router.push(notif.data.url)
  }
}

const handleClickOutside = (event) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
    isOpen.value = false
  }
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('es-MX', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  }).format(date)
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  loadData() // Fetch initial unread count
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.notification-dropdown-wrapper {
  position: relative;
  display: inline-block;
}

.bell-btn {
  background: transparent;
  border: none;
  color: white;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  transition: background 0.2s;
}

.bell-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.bell-btn svg {
  width: 24px;
  height: 24px;
}

.badge {
  position: absolute;
  top: 4px;
  right: 4px;
  background-color: #e41e3f;
  color: white;
  font-size: 0.7rem;
  font-weight: bold;
  padding: 0.15rem 0.35rem;
  border-radius: 10px;
  line-height: 1;
  border: 2px solid var(--navbar-bg); /* Match the header color */
}

/* Panel Menu */
.dropdown-panel {
  position: absolute;
  top: calc(100% + 5px);
  right: -10px;
  width: 350px;
  background: var(--bg-card);
  border-radius: 12px;
  box-shadow: 0 4px 20px var(--shadow-color);
  z-index: 1000;
  overflow: hidden;
  border: 1px solid var(--border-color);
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
  transform-origin: top right;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

.panel-header {
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  background: var(--bg-card);
}

.panel-header h3 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: bold;
  color: var(--text-main);
}

.header-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.mark-read-btn, .view-all-btn {
  background: transparent;
  border: none;
  color: var(--primary-color);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  text-decoration: none;
}

.mark-read-btn:hover, .view-all-btn:hover {
  text-decoration: underline;
}

.panel-content {
  max-height: 400px;
  overflow-y: auto;
}

.loading-state {
  display: flex;
  justify-content: center;
  padding: 2rem;
}

.spinner {
  width: 24px;
  height: 24px;
  border: 2px solid rgba(0, 180, 157, 0.2);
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
}

.notification-item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
  cursor: pointer;
  transition: background 0.2s;
  border-bottom: 1px solid var(--border-color);
  text-decoration: none;
  color: inherit;
}

.notification-item:last-child {
  border-bottom: none;
}

.notification-item:hover {
  background: var(--hover-bg);
}

.notification-item.unread {
  background: rgba(0, 180, 157, 0.05);
}

.notification-item.unread:hover {
  background: rgba(0, 180, 157, 0.1);
}

.notif-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  background: var(--bg-layout);
  flex-shrink: 0;
}

.icon-follow { background: #e8f5e9; }
.icon-reaction { background: #fce4ec; }
.icon-comment { background: #e3f2fd; }
.icon-mention { background: #fff3e0; }
.icon-report { background: #ffebee; }

.notif-content {
  flex: 1;
}

.notif-text {
  margin: 0 0 0.25rem 0;
  font-size: 0.9rem;
  color: var(--text-main);
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.notif-time {
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.notif-status {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--primary-color);
  margin-top: 5px;
  flex-shrink: 0;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
  text-align: center;
  color: var(--text-secondary);
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 0.5rem;
  opacity: 0.5;
}

.empty-state p {
  margin: 0;
  font-size: 0.95rem;
}
</style>
