<!-- frontend/src/views/NotificationsView.vue -->
<template>
  <div class="notifications-page">
    <div class="page-header">
      <div class="header-left">
        <h1 style="display: flex; align-items: center; gap: 0.5rem;"><Bell class="w-7 h-7" /> Notificaciones</h1>
        <span v-if="unreadTotal > 0" class="unread-badge">{{ unreadTotal }} sin leer</span>
      </div>
      <button v-if="notifications.length > 0" class="btn-mark-all" @click="handleMarkAllRead">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 7l-1.41-1.41-6.34 6.34 1.41 1.41L18 7zm4.24-1.41L11.66 16.17 7.48 12l-1.41 1.41L11.66 19l12-12-1.42-1.41zM.41 13.41L6 19l1.41-1.41L1.83 12 .41 13.41z"/></svg>
        Marcar todo leído
      </button>
    </div>

    <!-- Filtros tipo Facebook -->
    <div class="filter-bar">
      <button
        v-for="filter in filters"
        :key="filter.id"
        :class="['filter-chip', { active: activeFilter === filter.id }]"
        @click="activeFilter = filter.id"
      >
        <component :is="filter.icon" class="w-4 h-4 inline-icon" /> {{ filter.label }}
        <span v-if="filter.id !== 'all' && getCountByType(filter.id) > 0" class="chip-count">{{ getCountByType(filter.id) }}</span>
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading-container">
      <div class="skeleton" v-for="i in 4" :key="i">
        <div class="skeleton-icon"></div>
        <div class="skeleton-body">
          <div class="skeleton-line long"></div>
          <div class="skeleton-line short"></div>
        </div>
      </div>
    </div>

    <!-- Lista de notificaciones -->
    <div v-else-if="filteredNotifications.length > 0" class="notifications-list">
      <transition-group name="notif-list">
        <div
          v-for="notif in filteredNotifications"
          :key="notif.id"
          class="notification-card"
          :class="{ 'unread': !notif.leida }"
          @click="handleNotificationClick(notif)"
        >
          <div class="notif-icon-wrapper" :class="'bg-' + getRealType(notif)">
            <span v-if="isEmojiIcon(notif)" class="notif-emoji">{{ getIconEmoji(notif) }}</span>
            <component v-else :is="getIconComponent(notif)" class="w-6 h-6 notif-icon" />
          </div>

          <div class="notif-body">
            <p class="notif-message">{{ notif.mensaje || notif.data?.message || 'Nueva notificación' }}</p>
            <div class="notif-meta">
              <span class="notif-type-label">{{ getTypeLabel(notif) }}</span>
              <span class="notif-separator">·</span>
              <span class="notif-date">{{ formatTimeAgo(notif.created_at) }}</span>
            </div>
          </div>

          <div class="notif-actions-col">
            <div v-if="!notif.leida" class="unread-dot" title="Sin leer"></div>
            <button
              class="action-btn delete-btn"
              title="Eliminar"
              @click.stop="handleDelete(notif.id)"
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zm2.46-7.12l1.41-1.41L12 12.59l2.12-2.12 1.41 1.41L13.41 14l2.12 2.12-1.41 1.41L12 15.41l-2.12 2.12-1.41-1.41L10.59 14l-2.13-2.12zM15.5 4l-1-1h-5l-1 1H5v2h14V4z"/>
              </svg>
            </button>
          </div>
        </div>
      </transition-group>
    </div>

    <!-- Empty state -->
    <div v-else class="empty-state">
      <div class="empty-illustration"><BellOff class="w-16 h-16 text-gray-400" /></div>
      <h3>Sin notificaciones{{ activeFilter !== 'all' ? ' de este tipo' : '' }}</h3>
      <p>Cuando alguien interactúe contigo o tus publicaciones, te avisaremos aquí.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getNotifications, markAsRead, markAllAsRead, deleteNotification } from '@/services/notifications'
import { Bell, Settings, Heart, MessageSquare, User, Mail, ShoppingBag, Flag, Lock, Megaphone, ThumbsUp, CornerDownRight, HelpCircle, Star, Handshake, AlertTriangle, BellOff } from 'lucide-vue-next'

const router = useRouter()
const notifications = ref([])
const loading = ref(true)
const activeFilter = ref('all')

const filters = [
  { id: 'all',            label: 'Todas',         icon: Bell },
  { id: 'system',         label: 'Sistema',       icon: Settings },
  { id: 'like',           label: 'Reacciones',    icon: Heart },
  { id: 'comment',        label: 'Comentarios',   icon: MessageSquare },
  { id: 'follow',         label: 'Seguidores',    icon: User },
  { id: 'message',        label: 'Mensajes',      icon: Mail },
  { id: 'marketplace',    label: 'Marketplace',   icon: ShoppingBag },
  { id: 'report',         label: 'Reportes',      icon: Flag },
]

const typeAliases = {
  'post_like': 'like',
  'post_reaction': 'like',
  'comment_like': 'like',
  'new_comment': 'comment',
  'new_reply': 'comment',
  'post_mention': 'comment',
  'new_message': 'message',
  'message_request': 'message',
  'new_follower': 'follow',
  'friendship_unlocked': 'follow',
  'marketplace_question': 'marketplace',
  'marketplace_answer': 'marketplace',
  'marketplace_review': 'marketplace',
  'marketplace_permission': 'marketplace',
  'report_status': 'report',
  'security_alert': 'report',
  'mass_notification': 'system',
}

const getRealType = (notif) => notif.tipo || notif.data?.type || 'system'
const normalizeType = (notif) => {
  const t = getRealType(notif)
  return typeAliases[t] || t
}

const filteredNotifications = computed(() => {
  if (activeFilter.value === 'all') return notifications.value
  return notifications.value.filter(n => normalizeType(n) === activeFilter.value)
})

const unreadTotal = computed(() => notifications.value.filter(n => !n.leida).length)

const getCountByType = (filterId) => {
  return notifications.value.filter(n => normalizeType(n) === filterId && !n.leida).length
}

const getIconComponent = (notif) => {
  const tipo = getRealType(notif)
  const icons = {
    'security_alert':       Lock,
    'message_request':      Mail,
    'new_message':          Mail,
    'post_mention':         Megaphone,
    'post_like':            Heart,
    'new_comment':          MessageSquare,
    'comment_like':         ThumbsUp,
    'new_reply':            CornerDownRight,
    'marketplace_question': HelpCircle,
    'marketplace_answer':   ShoppingBag,
    'marketplace_review':    Star,
    'marketplace_permission': ShoppingBag,
    'new_follower':         User,
    'friendship_unlocked':  Handshake,
    'report_status':        Flag,
    'mass_notification':    Megaphone,
    'system':               Bell
  }
  return icons[tipo] || Bell
}

const isEmojiIcon = (notif) => {
  return getRealType(notif) === 'post_reaction';
}

const getIconEmoji = (notif) => {
  return notif.data?.emoji || '❤️';
}

const getTypeLabel = (notif) => {
  const tipo = getRealType(notif)
  const labels = {
    'security_alert':       'Alerta de seguridad',
    'message_request':      'Solicitud de mensaje',
    'new_message':          'Mensaje',
    'post_mention':         'Mención',
    'post_like':            'Me gusta',
    'post_reaction':        'Reacción',
    'new_comment':          'Comentario',
    'comment_like':         'Me gusta',
    'new_reply':            'Respuesta',
    'marketplace_question': 'Pregunta de producto',
    'marketplace_answer':   'Respuesta a tu pregunta',
    'marketplace_review':    'Calificación',
    'marketplace_permission': 'Permiso de Marketplace',
    'new_follower':         'Nuevo seguidor',
    'friendship_unlocked':  'Amistad',
    'report_status':        'Estado de reporte',
    'mass_notification':    'Aviso del Sistema',
    'system':               'Sistema'
  }
  return labels[tipo] || 'Notificación'
}

const formatTimeAgo = (dateString) => {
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
  if (days < 7) return `Hace ${days} días`
  return new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' }).format(date)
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
    notifications.value.forEach(n => n.leida = true)
  } catch (error) {
    console.error('Error marking all as read:', error)
  }
}

const handleNotificationClick = async (notif) => {
  if (!notif.leida) {
    notif.leida = true
  try { await markAsRead(notif.id) } catch (e) {}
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
  } else if (tipo.startsWith('marketplace')) {
    route = '/mercado'
  } else if (['post_like', 'post_reaction', 'post_mention', 'new_comment', 'new_reply', 'comment_like'].includes(tipo)) {
    route = '/dashboard' // Fallback para notificaciones viejas sin data.url
  } else {
    route = '/notificaciones'
  }

  if (route) router.push(route)
}

const handleDelete = async (id) => {
  try {
    await deleteNotification(id)
    notifications.value = notifications.value.filter(n => n.id !== id)
  } catch (error) {
    console.error('Error deleting notification:', error)
  }
}

onMounted(() => loadData())
</script>

<style scoped>
.notifications-page {
  max-width: 720px;
  margin: 0 auto;
  padding: 1.5rem 1rem;
}

/* Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.25rem;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.page-header h1 {
  margin: 0;
  font-size: 1.6rem;
  font-weight: 700;
  color: var(--text-main);
}

.unread-badge {
  background: var(--primary-color);
  color: white;
  font-size: 0.78rem;
  font-weight: 700;
  padding: 0.2rem 0.65rem;
  border-radius: 20px;
}

.btn-mark-all {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  background: var(--hover-bg);
  color: var(--text-main);
  border: 1px solid var(--border-color);
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-mark-all svg {
  width: 16px;
  height: 16px;
}

.btn-mark-all:hover {
  background: var(--border-color);
}

/* Filtros */
.filter-bar {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 1.25rem;
}

.filter-chip {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  padding: 0.4rem 0.9rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.filter-chip:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.filter-chip.active {
  background: var(--primary-color);
  border-color: var(--primary-color);
  color: white;
}

.chip-count {
  background: rgba(255,255,255,0.25);
  border-radius: 10px;
  padding: 0 0.4rem;
  font-size: 0.75rem;
  min-width: 18px;
  text-align: center;
}

.filter-chip:not(.active) .chip-count {
  background: var(--primary-color);
  color: white;
}

/* Skeleton loader */
.loading-container {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.skeleton {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  background: var(--bg-card);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  animation: shimmer 1.5s infinite;
}

.skeleton-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--border-color);
  flex-shrink: 0;
}

.skeleton-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.skeleton-line {
  height: 12px;
  background: var(--border-color);
  border-radius: 6px;
}

.skeleton-line.long { width: 75%; }
.skeleton-line.short { width: 40%; }

@keyframes shimmer {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* Lista de notificaciones */
.notifications-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.notification-card {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem 1.25rem;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.notification-card:hover {
  background: var(--hover-bg);
  border-color: var(--primary-color);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px var(--shadow-color);
}

.notification-card.unread {
  border-left: 3px solid var(--primary-color);
  background: rgba(0, 180, 157, 0.04);
}

/* Íconos por tipo */
.notif-icon-wrapper {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.35rem;
  flex-shrink: 0;
  background: var(--bg-layout);
}

.bg-new_follower, .bg-friendship_unlocked, .bg-message_request { background: #e8f5e9; color: #2e7d32; }
.bg-post_like, .bg-post_reaction, .bg-comment_like { background: #fce4ec; color: #c2185b; }
.bg-new_comment, .bg-new_reply, .bg-post_mention { background: #e3f2fd; color: #1565c0; }
.bg-new_message { background: #f3e5f5; color: #6a1b9a; }
.bg-marketplace_question, .bg-marketplace_answer, .bg-marketplace_review, .bg-marketplace_permission { background: #fff8e1; color: #f57f17; }
.bg-report_status, .bg-security_alert { background: #ffebee; color: #c62828; }

.notif-body { flex: 1; min-width: 0; }

.notif-message {
  margin: 0 0 0.35rem 0;
  color: var(--text-main);
  font-size: 0.95rem;
  line-height: 1.4;
}

.unread .notif-message { font-weight: 600; }

.notif-meta {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.notif-type-label {
  color: var(--primary-color);
  font-weight: 600;
}

.notif-separator { opacity: 0.5; }

.notif-actions-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.unread-dot {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--primary-color);
  flex-shrink: 0;
}

.action-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  opacity: 0;
}

.notification-card:hover .action-btn { opacity: 1; }

.action-btn svg { width: 18px; height: 18px; }

.delete-btn { color: var(--text-secondary); }
.delete-btn:hover { color: #e41e3f; background: rgba(228, 30, 63, 0.1); }

/* Animación de lista */
.notif-list-enter-active,
.notif-list-leave-active { transition: all 0.3s ease; }
.notif-list-enter-from { opacity: 0; transform: translateY(-10px); }
.notif-list-leave-to { opacity: 0; transform: translateX(20px); }

/* Empty state */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 5rem 2rem;
  text-align: center;
}

.empty-illustration {
  font-size: 5rem;
  margin-bottom: 1.25rem;
  opacity: 0.4;
  filter: grayscale(0.3);
}

.empty-state h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.25rem;
  color: var(--text-main);
}

.empty-state p {
  margin: 0;
  max-width: 380px;
  color: var(--text-secondary);
  line-height: 1.5;
}

/* Responsive */
@media (max-width: 600px) {
  .filter-bar { gap: 0.35rem; }
  .filter-chip { padding: 0.35rem 0.7rem; font-size: 0.8rem; }
  .notification-card { padding: 0.875rem 1rem; }
  .action-btn { opacity: 1; }
}
</style>



