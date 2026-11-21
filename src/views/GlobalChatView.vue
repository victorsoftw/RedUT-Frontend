<!-- frontend/src/views/GlobalChatView.vue -->
<template>
  <div class="global-chat-page">
    
    <!-- Sidebar de Canales -->
    <aside class="chat-sidebar" :class="{ 'mobile-hidden': !showSidebar }">
      <div class="sidebar-header" @click="showSidebar = !showSidebar">
        <h3>Foros Generales</h3>
        <span class="mobile-only toggle-icon">{{ showSidebar ? '▲' : '▼' }}</span>
      </div>
      <nav class="channel-list">
        <button 
          class="channel-btn" 
          :class="{ active: currentChannel === 'utc' }"
          @click="switchChannel('utc')"
        >
          <div class="channel-icon univ-icon">🎓</div>
          <div class="channel-info">
            <span class="channel-name">Chat Universitario</span>
            <span class="channel-desc">Solo tu universidad</span>
          </div>
        </button>

        <!-- Chat General: estudiantes de todas las universidades -->
        <button 
          class="channel-btn" 
          :class="{ active: currentChannel === 'global' }"
          @click="switchChannel('global')"
        >
          <div class="channel-icon global-icon">🌍</div>
          <div class="channel-info">
            <span class="channel-name">Chat General</span>
            <span class="channel-desc">Todas las universidades</span>
          </div>
        </button>
      </nav>

      <!-- Panel informativo sobre Chat Anónimo -->
      <div class="anonymous-info-panel">
        <div class="panel-icon">👻</div>
        <h4>Modo Anónimo</h4>
        <p>Tienes derecho a enviar <strong>1 mensaje anónimo</strong> por día en cada foro.</p>
        <div class="anon-stats">
          <div class="stat-item">
             <span class="stat-label">Universitario:</span>
             <span class="stat-val" :class="{'depleted': anonRemaining.utc === 0}">{{ anonRemaining.utc }}/1</span>
          </div>
          <div class="stat-item">
             <span class="stat-label">General:</span>
             <span class="stat-val" :class="{'depleted': anonRemaining.global === 0}">{{ anonRemaining.global }}/1</span>
          </div>
        </div>
      </div>
    </aside>

    <!-- Área de Chat -->
    <main class="chat-area">
      <!-- Header de Canal -->
      <header class="chat-area-header">
        <div class="current-channel-info">
          <h2>{{ currentChannel === 'utc' ? 'Chat Universitario' : 'Chat General' }}</h2>
          <p>{{ currentChannel === 'utc' ? 'Conéctate con tu comunidad local' : 'Conoce estudiantes de todo el país' }}</p>
        </div>
      </header>

      <!-- Lista de Mensajes -->
      <div class="messages-container" ref="messagesContainer">
        <div v-if="loading" class="loading-state">
          <div class="spinner"></div>
          <p>Cargando mensajes del foro...</p>
        </div>
        
        <div v-else-if="messages.length === 0" class="empty-chat">
          <div class="empty-icon">💬</div>
          <h3>Aún no hay mensajes</h3>
          <p>Sé el primero en saludar a la comunidad.</p>
        </div>
        
        <div v-else class="message-feed">
          <template v-for="msg in groupedMessages" :key="msg.type === 'divider' ? msg.id : msg.id">
            
            <!-- Divisor de fecha -->
            <div v-if="msg.type === 'divider'" class="date-divider">
              <span>{{ msg.dateLabel }}</span>
            </div>

            <div 
              v-else
              class="message-bubble-wrapper"
              :class="{ 'is-mine': isMyMessage(msg) }"
            >
            <!-- Avatar siempre visible (propio o ajeno) -->
            <img 
              v-if="!msg.is_anonymous" 
              :src="getAvatarUrl(isMyMessage(msg) ? currentUser.foto : msg.sender?.foto)" 
              class="msg-avatar" 
              @click="!isMyMessage(msg) ? goToProfile(msg.sender?.username) : null"
            />
            
            <div 
              v-else 
              class="msg-avatar anon-avatar"
            >👻</div>

            <div class="message-content-box">
              <div class="msg-header">
                <span class="msg-author" :class="{'author-anon': msg.is_anonymous}">
                  {{ msg.is_anonymous ? 'Alguien Anónimo' : (isMyMessage(msg) ? 'Tú' : (msg.sender?.nombre || msg.sender?.username)) }}
                </span>
                <!-- En el chat general se ve de qué universidad es cada quien -->
                <span v-if="currentChannel === 'global' && msg.sender?.universidad" class="msg-uni">{{ msg.sender.universidad }}</span>
                <span class="msg-time">{{ formatTime(msg.created_at) }}</span>
                <!-- Dropdown -->
                <div class="msg-options" v-if="!isMyMessage(msg)">
                  <button class="options-btn" @click.stop="activeMsgOptions = (activeMsgOptions === msg.id ? null : msg.id)">⋮</button>
                  <div class="options-menu" v-if="activeMsgOptions === msg.id">
                    <button @click.stop="handleReply(msg)">Responder</button>
                    <button class="report" @click.stop="handleReport(msg)">🚩 Reportar</button>
                  </div>
                </div>
              </div>

              <!-- Si es una respuesta a otro mensaje -->
              <div v-if="msg.reply_to" class="replied-box">
                <div class="replied-sender">
                  {{ msg.reply_to.user || (msg.reply_to.is_anonymous ? 'Alguien Anónimo' : (msg.reply_to.sender?.nombre || msg.reply_to.sender?.username || 'Usuario')) }}
                </div>
                <div class="replied-text">{{ truncate(msg.reply_to.text || msg.reply_to.contenido, 50) }}</div>
              </div>

              <!-- Mensaje con clase anónima si aplica -->
              <div class="msg-bubble" :class="{ 'bubble-anon': msg.is_anonymous }">
                <p>{{ msg.text || msg.contenido }}</p>
              </div>
            </div>
          </div>
        </template>
        </div>
      </div>

      <!-- Footer para escribir mensaje -->
      <footer class="chat-input-area">
        <!-- Toggle Anónimo -->
        <div class="anon-toggle-wrapper">
          <label class="toggle-switch">
             <input type="checkbox" v-model="useAnonymous" :disabled="!canSendAnonymous && !useAnonymous">
             <span class="slider round"></span>
          </label>
          <span class="toggle-label" :class="{ 'active': useAnonymous, 'disabled': !canSendAnonymous }">
            👻 Modo Anónimo<template v-if="!canSendAnonymous && !useAnonymous"> · ya usado hoy</template>
          </span>
        </div>

        <!-- Preview de respuesta -->
        <div v-if="replyingTo" class="replying-preview">
          <div class="replying-content">
            <div class="replied-sender">{{ replyingTo.is_anonymous ? 'Alguien Anónimo' : (replyingTo.sender?.nombre || replyingTo.sender?.username) }}</div>
            <div class="replied-text">{{ truncate(replyingTo.text || replyingTo.contenido, 50) }}</div>
          </div>
          <button class="cancel-reply-btn" @click="replyingTo = null">✕</button>
        </div>

        <div class="input-form">
          <button class="emoji-btn-chat" @click="showEmojiPicker = true">😊</button>
          <div class="input-form-inner">
            <textarea 
              v-model="newMessage" 
              placeholder="Escribe tu mensaje a la comunidad..."
              rows="1"
              class="msg-input"
              :class="{ 'msg-input-blocked': chatFilterError }"
              @keydown.enter.prevent="sendMessage"
            ></textarea>
            <p v-if="chatFilterError" class="chat-filter-warning">
              <svg viewBox="0 0 24 24" fill="currentColor" style="width:12px;height:12px;flex-shrink:0"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1 14H9V9h2v6zm0-8H9V5h2v2z"/></svg>
              Lenguaje no permitido en RedUT
            </p>
          </div>
          <button class="btn-send" :class="{ 'btn-send-anon': useAnonymous }" @click="sendMessage" :disabled="!newMessage.trim() || sending || chatFilterError" :title="useAnonymous ? 'Enviar como anónimo' : 'Enviar'">
            <span v-if="sending" class="spinner-small"></span>
            <svg v-else viewBox="0 0 24 24" fill="currentColor">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
            </svg>
          </button>
        </div>
      </footer>
    </main>

    <!-- Modales Globales -->
    <Teleport to="body">
      <EmojiPicker
        v-if="showEmojiPicker"
        @select="insertEmoji"
        @close="showEmojiPicker = false"
      />
    </Teleport>

    <!-- Modal de Reporte -->
    <ReportModal
      v-if="showReportModal"
      targetType="chat_global"
      :targetId="reportMsgId"
      @close="showReportModal = false"
    />

  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import { getGlobalMessages, sendGlobalMessage, sendGlobalMessageAnonymous, getAnonymousLimit } from '@/services/globalChat'
import EmojiPicker from '@/components/Common/EmojiPicker.vue'
import ReportModal from '@/components/Common/ReportModal.vue'
import { onUnmounted } from 'vue'
import { checkContent } from '@/composables/useContentFilter'

const router = useRouter()
const currentUser = ref(JSON.parse(localStorage.getItem('user') || '{}'))
const currentChannel = ref('utc') // 'utc' o 'global'
const messages = ref([])

const groupedMessages = computed(() => {
  const groups = [];
  let currentDate = null;

  messages.value.forEach(msg => {
    let dStr;
    try {
      const d = new Date(msg.created_at);
      if(isNaN(d.getTime())) {
         dStr = msg.created_at_full ? msg.created_at_full.split(' ')[0] : 'Desconocido';
      } else {
         const today = new Date();
         const isToday = d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
         const yesterday = new Date(today);
         yesterday.setDate(yesterday.getDate() - 1);
         const isYesterday = d.getDate() === yesterday.getDate() && d.getMonth() === yesterday.getMonth() && d.getFullYear() === yesterday.getFullYear();
         
         if (isToday) dStr = 'Hoy';
         else if (isYesterday) dStr = 'Ayer';
         else dStr = new Intl.DateTimeFormat('es-MX', { year: 'numeric', month: 'long', day: 'numeric' }).format(d);
      }
    } catch(e) {
      dStr = 'Desconocido';
    }

    if (dStr !== currentDate) {
      groups.push({ type: 'divider', dateLabel: dStr, id: 'divider-' + dStr });
      currentDate = dStr;
    }
    groups.push({ type: 'message', ...msg });
  });
  return groups;
});

const loading = ref(true)
const sending = ref(false)
const showSidebar = ref(false)
const newMessage = ref('')
const chatFilterError = ref(false)
const useAnonymous = ref(false)
const showEmojiPicker = ref(false)
const messagesContainer = ref(null)
const activeMsgOptions = ref(null)
const showReportModal = ref(false)
const reportMsgId = ref(null)
const replyingTo = ref(null)

// Filtrar en tiempo real
watch(newMessage, (val) => {
  if (!val.trim()) { chatFilterError.value = false; return }
  chatFilterError.value = !checkContent(val).clean
})

const getAvatarUrl = (foto) => {
  if (!foto) return '/avatar-default.svg'
  if (foto.startsWith('http')) return foto
  const apiUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
  return `${apiUrl}/media/file?path=${foto}`
}

const truncate = (text, length) => {
  if (!text) return ''
  return text.length > length ? text.substring(0, length) + '...' : text
}

const closeOptions = () => {
  activeMsgOptions.value = null
}

const anonRemaining = ref({
  utc: 1,
  global: 1
})

const canSendAnonymous = computed(() => {
  return anonRemaining.value[currentChannel.value] > 0
})

// Si ya no quedan anónimos en este canal, apagar el modo para no quedar atorado
watch(canSendAnonymous, (can) => {
  if (!can) useAnonymous.value = false
})

const switchChannel = (chan) => {
  if(currentChannel.value === chan) return
  currentChannel.value = chan
  useAnonymous.value = false
  newMessage.value = '' // Limpiar el input al cambiar de chat
  replyingTo.value = null
  loadMessages()
  loadAnonLimits()
}

const isMyMessage = (msg) => {
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}')
  // Nota: si el mensaje lo envié yo como anónimo, el backend podría (o no) devolverme como sender si matchea mi usuario
  // Para este mockup asumiremos matching basico:
  return msg.sender_id === currentUser.id
}

const goToProfile = (username) => {
  if(username) router.push(`/perfil/${username}`)
}

const loadMessages = async () => {
  loading.value = true
  try {
    const data = await getGlobalMessages(currentChannel.value)
    messages.value = data.messages || []
  } catch (error) {
    console.error('Error loading global messages', error)
  } finally {
    loading.value = false
    await nextTick()
    scrollToBottom()
  }
}

const loadAnonLimits = async () => {
  try {
    const data = await getAnonymousLimit()
    // Puede que el backend devuelva { utc: 1, global: 1 } basado en la cuota límite.
    if(data.limits) {
       anonRemaining.value = { ...anonRemaining.value, ...data.limits }
    }
  } catch (error) {
    console.warn('Error fetching anonymous limit, defaulting to 1', error)
    anonRemaining.value[currentChannel.value] = 1
  }
}

const scrollToBottom = async () => {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

const handleReply = (msg) => {
  activeMsgOptions.value = null
  replyingTo.value = msg
}

const handleReport = (msg) => {
  activeMsgOptions.value = null
  reportMsgId.value = msg.id
  showReportModal.value = true
}

const insertEmoji = (emoji) => {
  newMessage.value += emoji
}

const sendMessage = async () => {
  if (!newMessage.value.trim() || sending.value || chatFilterError.value) return

  sending.value = true
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const payload = {
      contenido: newMessage.value.trim(),
      chat_type: currentChannel.value === 'utc' ? 'universidad' : 'global'
    }
    
    if (currentChannel.value === 'utc') {
      payload.universidad_id = user.universidad_id || 1
    }

    if (replyingTo.value?.id) {
      payload.reply_to_message_id = replyingTo.value.id
    }

    let newMsg;
    if (useAnonymous.value) {
      newMsg = await sendGlobalMessageAnonymous(payload)
      anonRemaining.value[currentChannel.value] = Math.max(0, anonRemaining.value[currentChannel.value] - 1)
      useAnonymous.value = false
    } else {
      newMsg = await sendGlobalMessage(payload)
    }
    
    messages.value.push(newMsg.message || newMsg)
    newMessage.value = ''
    replyingTo.value = null
    scrollToBottom()
  } catch (error) {
    console.error('Error sending message', error)
    const status = error.response?.status
    const backendMsg = error.response?.data?.error || error.response?.data?.message
    if (useAnonymous.value && status === 429) {
      // Cuota anónima agotada: apagar el modo; el texto escrito se conserva para enviarlo normal
      anonRemaining.value[currentChannel.value] = 0
      useAnonymous.value = false
      alert((backendMsg || 'Ya usaste tu mensaje anónimo de hoy en este canal.') + ' El modo anónimo se desactivó; puedes enviar tu mensaje de forma normal.')
    } else {
      alert(backendMsg || 'No se pudo enviar el mensaje. Intenta de nuevo.')
    }
  } finally {
    sending.value = false
  }
}

const formatTime = (dateStr) => {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) {
      // Intento de parseo seguro para formato YYYY-MM-DD HH:mm:ss
      const safeDateStr = dateStr.replace(' ', 'T');
      const d2 = new Date(safeDateStr);
      if (isNaN(d2.getTime())) return '';
      return new Intl.DateTimeFormat('es-MX', { hour: '2-digit', minute: '2-digit' }).format(d2);
    }
    return new Intl.DateTimeFormat('es-MX', { hour: '2-digit', minute: '2-digit' }).format(d);
  } catch (e) {
    return '';
  }
}

// Conexión básica de Laravel Echo (Reverb) para tiempo real
const subscribedChannels = []

const setupWebSocket = () => {
  if (!window.Echo) return

  const onMessage = (event) => {
    // Evento proveniente del backend
    if (event.message && event.message.scope === currentChannel.value) {
      // Validamos para no duplicar el mensaje si fuimos nosotros quienes lo emitimos
      const exists = messages.value.find(m => m.id === event.message.id)
      if (!exists) {
        messages.value.push(event.message)
        scrollToBottom()
      }
    }
  }

  // Chat nacional + chat de MI universidad (cada UT tiene el suyo)
  let universidadId = 1
  try { universidadId = JSON.parse(localStorage.getItem('user') || '{}').universidad_id || 1 } catch (e) {}

  for (const name of ['chat.global', `chat.universidad.${universidadId}`]) {
    window.Echo.channel(name).listen('.message.sent', onMessage)
    subscribedChannels.push(name)
  }
}

onMounted(() => {
  loadMessages()
  loadAnonLimits()
  setupWebSocket()
  document.addEventListener('click', closeOptions)
})

onUnmounted(() => {
  document.removeEventListener('click', closeOptions)
  if (window.Echo) subscribedChannels.forEach(name => window.Echo.leave(name))
})
</script>

<style scoped>
.global-chat-page {
  display: flex;
  height: calc(100vh - 90px);
  gap: 1.5rem;
  width: 100%;
  margin: 0 auto;
  position: relative;
}

/* Menú de opciones de mensaje (3 puntitos) */
.msg-options {
  position: relative;
  margin-left: 0.5rem;
}

.options-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  font-size: 1.25rem;
  font-weight: bold;
  cursor: pointer;
  padding: 0 0.5rem;
  line-height: 1;
  opacity: 0.5;
  transition: opacity 0.2s;
}

.options-btn:hover {
  opacity: 1;
}

.options-menu {
  position: absolute;
  top: 100%;
  right: 0;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: 0 4px 12px var(--shadow-color);
  min-width: 140px;
  z-index: 100;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.options-menu button {
  background: transparent;
  border: none;
  padding: 0.75rem 1rem;
  text-align: left;
  font-size: 0.9rem;
  cursor: pointer;
  color: var(--text-main);
  transition: background 0.2s;
}

.options-menu button:hover {
  background: var(--hover-bg);
}

.options-menu button.report {
  color: var(--danger-color);
}

/* Scrollbar */
.date-divider {
  display: flex;
  justify-content: center;
  margin: 1rem 0;
  width: 100%;
}

.date-divider span {
  background: var(--bg-layout);
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  color: var(--text-secondary);
  font-weight: 500;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}

::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: rgba(0,0,0,0.2);
  border-radius: 10px;
}

/* Reply Preview & Replied Box */
.replied-box {
  background: var(--bg-layout);
  border-left: 3px solid var(--primary-color);
  padding: 0.5rem;
  border-radius: 4px;
  margin-bottom: 0.25rem;
  font-size: 0.85rem;
}

.replied-sender {
  font-weight: 600;
  color: var(--primary-color);
  margin-bottom: 0.2rem;
}

.replied-text {
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.replying-preview {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 1rem;
  background: var(--bg-layout);
  border-top: 1px solid var(--border-color);
  border-left: 4px solid var(--primary-color);
}

.replying-content {
  flex: 1;
  overflow: hidden;
}

.cancel-reply-btn {
  background: transparent;
  border: none;
  font-size: 1.25rem;
  color: var(--text-secondary);
  cursor: pointer;
}

.cancel-reply-btn:hover {
  color: var(--danger-color);
}

/* Sidebar */
.chat-sidebar {
  width: 320px;
  background: var(--bg-card);
  border-radius: 12px;
  box-shadow: 0 1px 3px var(--shadow-color);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.sidebar-header {
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.mobile-only {
  display: none;
}

.sidebar-header h3 {
  margin: 0;
  color: var(--text-main);
  font-size: 1.25rem;
}

.channel-list {
  display: flex;
  flex-direction: column;
  padding: 1rem;
  gap: 0.5rem;
  flex: 1;
}

.channel-btn {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid transparent;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s;
}

.channel-btn:hover {
  background: var(--hover-bg);
}

.channel-btn.active {
  background: var(--primary-color);
  border-color: var(--primary-color);
}
.channel-btn.active .channel-name,
.channel-btn.active .channel-desc {
  color: white;
}

.channel-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  background: var(--bg-card);
  box-shadow: 0 2px 5px var(--shadow-color);
}

.channel-info {
  display: flex;
  flex-direction: column;
}

.channel-name {
  font-weight: 600;
  color: var(--text-main);
  font-size: 1rem;
}

.channel-desc {
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.anonymous-info-panel {
  margin: 1rem;
  background: var(--bg-layout);
  color: var(--text-main);
  border-radius: 12px;
  padding: 1.5rem;
  text-align: center;
  border: 1px solid var(--border-color);
}

.panel-icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.anonymous-info-panel h4 {
  margin: 0 0 0.5rem 0;
  color: var(--text-main);
  font-size: 1.1rem;
}

.anonymous-info-panel p {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0 0 1rem 0;
  line-height: 1.4;
}

.anon-stats {
  display: flex;
  justify-content: space-around;
  background: var(--bg-card);
  padding: 0.75rem;
  border-radius: 8px;
  border: 1px solid var(--border-color);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  font-size: 0.85rem;
}

.stat-label { color: var(--text-secondary); margin-bottom: 0.25rem;}
.stat-val { font-weight: bold; color: var(--primary-color); font-size: 1rem;}
.stat-val.depleted { color: var(--danger-color); }

/* Área Principal */
.chat-area {
  flex: 1;
  background: var(--bg-card);
  border-radius: 12px;
  box-shadow: 0 1px 3px var(--shadow-color);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.chat-area-header {
  padding: 1.25rem 2rem;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-card);
}

.current-channel-info h2 {
  margin: 0 0 0.25rem 0;
  color: var(--text-main);
}

.current-channel-info p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.messages-container {
  flex: 1;
  padding: 1.5rem 2rem;
  overflow-y: auto;
  background: var(--bg-layout); 
}

/* Burbujas */
.message-feed {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.message-bubble-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 0.75rem;
  max-width: 80%;
}

.message-bubble-wrapper.is-mine {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.msg-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  cursor: pointer;
  flex-shrink: 0;
}

.anon-avatar {
  background: var(--bg-layout);
  color: var(--text-main);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  cursor: default;
}

.message-content-box {
  display: flex;
  flex-direction: column;
}

.msg-header {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  margin-bottom: 0.25rem;
}

.msg-uni {
  font-size: 0.65rem;
  font-weight: 700;
  color: #fff;
  background: #03837b;
  border-radius: 4px;
  padding: 0 0.3rem;
  line-height: 1.5;
}

.msg-author {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-main);
}

.author-anon { color: var(--danger-color); font-weight: bold; }

.msg-time {
  font-size: 0.7rem;
  color: var(--text-secondary);
}

.my-time {
  margin-right: 0.5rem;
}

.msg-bubble {
  background: var(--bg-card);
  padding: 0.75rem 1rem;
  border-radius: 12px;
  border-bottom-left-radius: 4px;
  box-shadow: 0 1px 2px var(--shadow-color);
  color: var(--text-main);
  line-height: 1.4;
  position: relative;
  border: 1px solid var(--border-color);
}

.bubble-anon {
  background: var(--bg-layout);
  color: var(--text-main);
}

.message-bubble-wrapper.is-mine .msg-bubble {
  background: var(--primary-color);
  color: white;
  border-bottom-left-radius: 12px;
  border-bottom-right-radius: 4px;
}

.msg-bubble p { margin: 0; white-space: pre-wrap; font-size: 0.95rem; word-break: break-all;}

/* Footer Input */
.chat-input-area {
  padding: 1rem 2rem;
  background: var(--bg-card);
  border-top: 1px solid var(--border-color);
}

.anon-toggle-wrapper {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

.toggle-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-secondary);
  transition: color 0.3s;
}
.toggle-label.active { color: var(--danger-color); }
.toggle-label.disabled { opacity: 0.5; }

/* Switch Toggle HTML/CSS clasico */
.toggle-switch { position: relative; display: inline-block; width: 44px; height: 24px; }
.toggle-switch input { opacity: 0; width: 0; height: 0; }
.slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: var(--border-color); transition: .4s; }
.slider:before { position: absolute; content: ""; height: 16px; width: 16px; left: 4px; bottom: 4px; background-color: white; transition: .4s; }
input:checked + .slider { background-color: var(--danger-color); }
input:disabled + .slider { opacity: 0.5; cursor: not-allowed;}
input:checked + .slider:before { transform: translateX(20px); }
.slider.round { border-radius: 24px; }
.slider.round:before { border-radius: 50%; }

.input-form {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: var(--bg-card);
  border-radius: 24px;
  padding: 0.5rem 0.5rem 0.5rem 1.5rem;
  box-shadow: 0 1px 3px var(--shadow-color);
  border: 1px solid var(--border-color);
}

.msg-input {
  flex: 1;
  border: none;
  border-bottom: 2px solid transparent;
  background: transparent;
  resize: none;
  font-family: inherit;
  font-size: 1rem;
  color: var(--text-main);
  max-height: 100px;
  transition: border-color 0.2s;
}
.msg-input:focus { outline: none; }
.msg-input-blocked { border-bottom-color: #e41e3f !important; }

.input-form-inner {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.chat-filter-warning {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.72rem;
  color: #e41e3f;
  margin: 0.1rem 0 0 0;
  animation: fadeInChatFilter 0.2s ease;
}

@keyframes fadeInChatFilter {
  from { opacity: 0; transform: translateY(-2px); }
  to   { opacity: 1; transform: translateY(0); }
}

.btn-send {
  background: var(--primary-color);
  color: white;
  border: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s;
  flex-shrink: 0;
}
.btn-send:hover:not(:disabled) { filter: brightness(1.12); }
.btn-send-anon { background: var(--danger-color); }
.btn-send:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-send svg { width: 20px; height: 20px; margin-left: 2px;}

.emoji-btn-chat {
  background: transparent;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0;
  transition: transform 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}
.emoji-btn-chat:hover {
  transform: scale(1.1);
}

.spinner-small {
  width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.4); border-top-color: white; border-radius: 50%; animation: spin 0.8s linear infinite;
}

.loading-state, .empty-chat {
  display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; color: var(--text-secondary); text-align: center;
}
.empty-icon { font-size: 4rem; margin-bottom: 1rem; opacity: 0.7;}

/* === RESPONSIVE CHAT GLOBAL === */
@media (max-width: 768px) {
  .global-chat-page {
    flex-direction: column;
    height: calc(100vh - 70px);
    margin: 0; 
    gap: 0;
  }

  .chat-sidebar {
    width: 100%;
    border-radius: 0;
    box-shadow: none;
    border-bottom: 1px solid var(--border-color);
  }
  
  .chat-sidebar.mobile-hidden .channel-list,
  .chat-sidebar.mobile-hidden .anonymous-info-panel {
    display: none;
  }
  
  .sidebar-header {
    padding: 1rem;
    cursor: pointer;
  }
  
  .mobile-only {
    display: block;
    color: var(--text-secondary);
    font-size: 1.2rem;
  }

  .chat-area {
    border-radius: 0;
    flex: 1;
    min-height: 0;
  }
  
  .chat-input-area {
    padding: 0.75rem 1rem;
  }
  
  .messages-container {
    padding: 1rem;
  }
}

/* Celular y tablet: el chat ocupa exactamente lo que queda debajo de la barra
   superior, para que la caja de escribir siempre se vea sin hacer scroll.
   --navbar-h la calcula MainLayout; 2rem = padding de arriba y abajo del contenedor.
   100dvh = alto visible real (sin la barra del navegador); 100vh queda de respaldo. */
@media (max-width: 1024px) {
  .global-chat-page {
    height: calc(100vh - var(--navbar-h, 160px) - 2rem);
    height: calc(100dvh - var(--navbar-h, 160px) - 2rem);
  }
}
</style>

<style>
/* Sin "scoped" a propósito: en celular el contenedor del layout tiene un alto mínimo
   (80vh) que dejaba la página con scroll extra debajo del chat. */
@media (max-width: 1024px) {
  .main-content:has(.global-chat-page) {
    min-height: 0;
  }
}
</style>
