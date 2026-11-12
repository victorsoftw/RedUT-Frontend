import { reactive, onUnmounted } from 'vue'
import axios from 'axios'
import api from '@/services/api' // Assuming we use the configured axios instance

const unreadState = reactive({
  dashboard: false, // Inicio
  globalChat: false, // Chat Universitario
  messages: false, // Mensajes Privados
  marketplace: false, // Marketplace
  events: false, // Noticias y Eventos
})

let pollingInterval = null

// Helper to check if a new date is newer than the saved lastViewed
const checkIsUnread = (key, newDateStr) => {
  if (!newDateStr) return false
  const lastViewed = localStorage.getItem(`last_viewed_${key}`)
  if (!lastViewed) return true
  const newDate = new Date(newDateStr).getTime()
  return newDate > parseInt(lastViewed)
}

export const useGlobalUnread = () => {
  
  const checkUpdates = async () => {
    // Sin sesión (p. ej. justo después de cerrar sesión) no se consulta nada
    if (!localStorage.getItem('access_token')) {
      stopPolling()
      return
    }
    try {
      // 1. Dashboard (Posts)
      const resPosts = await api.get('/posts?limit=1')
      if (resPosts.data?.data?.length > 0) {
        unreadState.dashboard = checkIsUnread('dashboard', resPosts.data.data[0].created_at)
      }

      // 2. Eventos (Events/News)
      const resEvents = await api.get('/events')
      if (resEvents.data?.data?.length > 0) {
        unreadState.events = checkIsUnread('events', resEvents.data.data[0].created_at)
      }

      // 3. Global Chat
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      const channel = 'utc' // Hardcoded for now as default
      const resGlobal = await api.get(`/global-chat/${channel}?limit=1`)
      if (resGlobal.data?.messages?.length > 0) {
        // Exclude my own messages from triggering the badge
        const latestMsg = resGlobal.data.messages[0]
        if (latestMsg.user_id !== user.id) {
          unreadState.globalChat = checkIsUnread('globalChat', latestMsg.created_at)
        }
      }

      // 4. Mensajes Privados
      const resMsg = await api.get('/conversations')
      if (resMsg.data?.conversations) {
        const hasUnreadMessages = resMsg.data.conversations.some(c => c.unread_count > 0)
        unreadState.messages = hasUnreadMessages
      }

      // 5. Marketplace
      const resMarket = await api.get('/marketplace')
      if (resMarket.data?.data?.length > 0) {
        unreadState.marketplace = checkIsUnread('marketplace', resMarket.data.data[0].created_at)
      }
    } catch (error) {
      // 401 = la sesión ya se cerró: detener el sondeo sin ensuciar la consola
      if (error?.response?.status === 401) {
        stopPolling()
        return
      }
      console.error('Error fetching global unread status:', error)
    }
  }

  const startPolling = () => {
    if (!pollingInterval) {
      checkUpdates() // initial check
      pollingInterval = setInterval(checkUpdates, 15000) // check every 15 seconds
    }
  }

  const stopPolling = () => {
    if (pollingInterval) {
      clearInterval(pollingInterval)
      pollingInterval = null
    }
  }

  const markAsViewed = (key) => {
    unreadState[key] = false
    localStorage.setItem(`last_viewed_${key}`, Date.now().toString())
  }

  return {
    unreadState,
    startPolling,
    stopPolling,
    markAsViewed,
    checkUpdates
  }
}
