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

          <div v-else-if="visibleNotifications.length > 0" class="notifications-list">
            <div
              v-for="notif in visibleNotifications"
              :key="notif.id"
              class="notification-item"
              :class="{ 'unread': !notif.leida }"
              @click="handleNotificationClick(notif)"
            >
              <!-- Icono dinámico según el tipo -->
              <div class="notif-icon" :class="'icon-' + getRealType(notif)">
                {{ getIconEmoji(notif) }}
              </div>

              <div class="notif-content">
                <p class="notif-text">{{ notif.mensaje || notif.data?.message || 'Nueva notificación' }}</p>
                <span class="notif-time">{{ formatDate(notif.created_at) }}</span>
              </div>

              <div class="notif-dot" v-if="!notif.leida"></div>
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
let pollingInterval = null

const visibleNotifications = computed(() => notifications.value.slice(0, 6))

// Mapeo de tipo → emoji (todos los eventos del sistema)
const getRealType = (notif) => notif.tipo || notif.data?.type || 'system'
const getIconEmoji = (notif) => {
  const tipo = getRealType(notif)
  const icons = {
    'security_alert':       '🔒',
    'message_request':      '✉️',
    'new_message':          '📩',
    'post_mention':         '📣',
    'post_like':            '❤️',
    'post_reaction':        notif.data?.emoji || '❤️',
    'new_comment':          '💬',
    'comment_like':         '👍',
    'new_reply':            '↩️',
    'marketplace_question': '❓',
    'marketplace_answer':   '🛍️',
    'marketplace_review':    '⭐',
    'marketplace_permission': '🛍️',
    'new_follower':         '👤',
    'friendship_unlocked':  '🤝',
    'report_status':        '🚩',
    'system':               '🔔'
  }
  return icons[tipo] || '🔔'
}

// Carga silenciosa (solo conteo) o completa (al abrir)
const loadUnreadCount = async () => {
  // Sin sesión no se consulta (evita el 401 al cerrar sesión)
  if (!localStorage.getItem('access_token')) {
    if (pollingInterval) { clearInterval(pollingInterval); pollingInterval = null }
    return
  }
  try {
    unreadCount.value = await getUnreadCount()
  } catch (e) {
    // silencioso - no romper la UI
  }
}

const loadNotifications = async () => {
  loading.value = true
  try {
    const list = await getNotifications()
    notifications.value = list
    unreadCount.value = list.filter(n => !n.leida).length
  } catch (error) {
    console.error('Error loading notifications', error)
  } finally {
    loading.value = false
  }
}

const toggleDropdown = async () => {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    await loadNotifications()
    
    // Al abrir el menú (como Facebook), marcamos todas como leídas automáticamente
    if (unreadCount.value > 0) {
      unreadCount.value = 0
      try {
        await markAllAsRead()
        notifications.value.forEach(n => n.leida = true)
      } catch (e) {
        console.error('Error auto-marking read', e)
      }
    }
  }
}

const handleMarkAllRead = async () => {
  try {
    await markAllAsRead()
    notifications.value.forEach(n => n.leida = true)
    unreadCount.value = 0
  } catch (error) {
    console.error('Error marking all as read', error)
  }
}

const handleNotificationClick = async (notif) => {
  isOpen.value = false

  if (!notif.leida) {
    notif.leida = true
    unreadCount.value = Math.max(0, unreadCount.value - 1)
    try {
      await markAsRead(notif.id)
    } catch (e) {
      console.error(e)
    }
  }

  let route = null
  const tipo = getRealType(notif)

  if (notif.data?.url) {
    route = notif.data.url
  } else if (tipo === 'new_message' || tipo === 'message_request') {
    route = notif.data?.sender_id ? `/mensajes/${notif.data.sender_id}` : '/mensajes'
  } else if (tipo === 'new_follower' || tipo === 'friendship_unlocked') {
    route = notif.data?.username ? `/perfil/${notif.data.username}` : (notif.data?.sender_id ? `/perfil/${notif.data.sender_id}` : '/amigos')
  } else if (tipo === 'report_status' || tipo === 'security_alert') {
    route = '/settings'
  } else if (tipo === 'new_event' || tipo === 'new_news') {
    route = '/eventos'
  } else if (tipo === 'marketplace_permission') {
    route = '/notificaciones'
  } else if (tipo.startsWith('marketplace')) {
    route = '/mercado'
  } else if (['post_like', 'post_reaction', 'post_mention', 'new_comment', 'new_reply', 'comment_like'].includes(tipo)) {
    route = '/dashboard' // Fallback para notificaciones viejas sin data.url
  } else {
    route = '/notificaciones'
  }

  if (route) router.push(route)
}

const handleClickOutside = (event) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
    isOpen.value = false
  }
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const now = new Date()
  const diff = now - date
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (mins < 1) return 'Ahora mismo'
  if (mins < 60) return `Hace ${mins} min`
  if (hours < 24) return `Hace ${hours}h`
  if (days === 1) return 'Ayer'
  return new Intl.DateTimeFormat('es-MX', { month: 'short', day: 'numeric' }).format(date)
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  // Carga inicial solo el conteo (rápido)
  loadUnreadCount()
  // Polling cada 30 segundos como Facebook/WhatsApp
  pollingInterval = setInterval(loadUnreadCount, 30000)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  if (pollingInterval) clearInterval(pollingInterval)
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
  top: 2px;
  right: 2px;
  background-color: #e41e3f;
  color: white;
  font-size: 0.65rem;
  font-weight: bold;
  padding: 0.15rem 0.35rem;
  border-radius: 10px;
  line-height: 1;
  border: 2px solid var(--navbar-bg);
  min-width: 18px;
  text-align: center;
  animation: pulse-badge 2s infinite;
}

@keyframes pulse-badge {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.15); }
}

/* Panel Menu */
.dropdown-panel {
  position: absolute;
  top: calc(100% + 8px);
  right: -10px;
  width: 360px;
  background: var(--bg-card);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.08);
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
  transform: scale(0.95) translateY(-4px);
}

.panel-header {
  padding: 1rem 1.25rem 0.75rem;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-card);
}

.panel-header h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.1rem;
  font-weight: 700;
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
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  text-decoration: none;
  transition: opacity 0.2s;
}

.mark-read-btn:hover, .view-all-btn:hover {
  opacity: 0.75;
}

.panel-content {
  max-height: 420px;
  overflow-y: auto;
}

.panel-content::-webkit-scrollbar { width: 4px; }
.panel-content::-webkit-scrollbar-thumb { background: var(--border-color); border-radius: 2px; }

.loading-state {
  display: flex;
  justify-content: center;
  padding: 2rem;
}

.spinner {
  width: 24px;
  height: 24px;
  border: 2px solid rgba(0, 180, 157, 0.2);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

.notifications-list {
  display: flex;
  flex-direction: column;
}

.notification-item {
  display: flex;
  align-items: flex-start;
  gap: 0.875rem;
  padding: 0.875rem 1.25rem;
  cursor: pointer;
  transition: background 0.15s;
  border-bottom: 1px solid var(--border-color);
  position: relative;
}

.notification-item:last-child { border-bottom: none; }

.notification-item:hover { background: var(--hover-bg); }

.notification-item.unread { background: rgba(0, 180, 157, 0.06); }
.notification-item.unread:hover { background: rgba(0, 180, 157, 0.12); }

.notif-icon {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  background: var(--bg-layout);
  flex-shrink: 0;
}

/* Colores por tipo */
.icon-new_follower, .icon-friendship_unlocked, .icon-message_request { background: #e8f5e9; }
.icon-post_like, .icon-post_reaction, .icon-comment_like { background: #fce4ec; }
.icon-new_comment, .icon-new_reply, .icon-post_mention { background: #e3f2fd; }
.icon-new_message { background: #f3e5f5; }
.icon-marketplace_question, .icon-marketplace_answer, .icon-marketplace_review, .icon-marketplace_permission { background: #fff8e1; }
.icon-report_status, .icon-security_alert { background: #ffebee; }

.notif-content { flex: 1; min-width: 0; }

.notif-text {
  margin: 0 0 0.2rem 0;
  font-size: 0.88rem;
  color: var(--text-main);
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.unread .notif-text { font-weight: 600; }

.notif-time {
  font-size: 0.75rem;
  color: var(--primary-color);
  font-weight: 500;
}

.notif-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--primary-color);
  margin-top: 6px;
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
  margin-bottom: 0.75rem;
  opacity: 0.5;
}

.empty-state p {
  margin: 0;
  font-size: 0.9rem;
}

@media (max-width: 640px) {
  .dropdown-panel {
    position: fixed;
    top: 60px;
    right: 10px;
    left: 10px;
    width: auto;
    max-width: none;
  }
}
</style>



