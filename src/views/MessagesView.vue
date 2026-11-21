<!-- frontend/src/views/MessagesView.vue -->
<template>
  <div class="messages-page">
    
    <div class="messages-container">
      
      <!-- Lista de conversaciones -->
      <div class="conversations-panel" :class="{ 'hidden-on-mobile': activeConversation }">
        <div class="panel-header">
          <h2>Mensajes</h2>
          <button class="new-chat-btn" @click="showNewChatModal = true" title="Nuevo chat">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
            </svg>
          </button>
        </div>

        <!-- Buscador -->
        <div class="search-panel">
          <div class="search-box">
            <svg viewBox="0 0 24 24" fill="currentColor" class="search-icon">
              <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
            </svg>
            <input 
              v-model="searchQuery"
              type="text" 
              placeholder="Buscar conversaciones..."
              class="search-input"
            />
          </div>
        </div>

        <!-- Pestañas -->
        <div class="msg-tabs">
          <button :class="['msg-tab', { active: activeTab === 'active' }]" @click="activeTab = 'active'">
            Activos
          </button>
          <button :class="['msg-tab', { active: activeTab === 'requests' }]" @click="activeTab = 'requests'">
            Solicitudes <span v-if="requestsCount > 0" class="badge-dot"></span>
          </button>
        </div>

        <!-- Loading -->
        <div v-if="loadingConversations" class="loading-state">
          <div class="spinner"></div>
        </div>

        <!-- Lista -->
        <div v-else-if="filteredConversations.length > 0" class="conversations-list">
          <button
            v-for="conv in filteredConversations"
            :key="conv.id"
            :class="['conversation-item', { active: conv.id === activeConversation?.id }]"
            @click="selectConversation(conv)"
          >
            <div class="conv-avatar-wrapper">
              <img :src="getAvatarUrl(conv.other_user.foto)" alt="Avatar" class="conv-avatar" />
              <span v-if="conv.other_user.is_online" class="online-dot"></span>
            </div>
            
            <div class="conv-info">
              <div class="conv-top">
                <span class="conv-name">{{ conv.other_user.nombre }}</span>
                <span class="conv-time">{{ conv.updated_at }}</span>
              </div>
              <div class="conv-bottom">
                <span class="conv-preview">
                  <span v-if="conv.last_message?.is_mine">Tú: </span>
                  {{ truncate(conv.last_message?.contenido || 'Sin mensajes', 30) }}
                </span>
                <span v-if="conv.unread_count > 0" class="unread-badge">
                  {{ conv.unread_count }}
                </span>
              </div>
            </div>
          </button>
        </div>

        <!-- Empty -->
        <div v-else class="empty-conversations">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
          </svg>
          <p>No tienes conversaciones</p>
          <button class="start-btn" @click="showNewChatModal = true">
            Iniciar chat
          </button>
        </div>
      </div>

      <!-- Chat activo -->
      <div class="chat-panel" :class="{ 'active-on-mobile': activeConversation, 'no-conversation': !activeConversation }">
        
        <!-- Header del chat -->
        <div v-if="activeConversation" class="chat-header">
          <button class="mobile-back-btn" @click="activeConversation = null">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z"/></svg>
          </button>
          <router-link :to="`/perfil/${activeConversation.other_user.username}`" class="chat-user">
            <div class="chat-avatar-wrapper">
              <img :src="getAvatarUrl(activeConversation.other_user.foto)" alt="Avatar" class="chat-avatar" />
              <span v-if="activeConversation.other_user.is_online" class="online-dot"></span>
            </div>
            <div class="chat-user-info">
              <span class="chat-name">{{ activeConversation.other_user.nombre }} {{ activeConversation.other_user.apellidos }}</span>
              <span v-if="activeConversation.other_user.is_online" class="chat-status">En línea</span>
            </div>
          </router-link>
          
          <div class="chat-options">
             <button class="chat-header-btn" title="Opciones de chat" @click="showChatOptions = !showChatOptions">
               <svg viewBox="0 0 24 24" fill="currentColor">
                 <circle cx="12" cy="5" r="2"/>
                 <circle cx="12" cy="12" r="2"/>
                 <circle cx="12" cy="19" r="2"/>
               </svg>
             </button>
             <div v-if="showChatOptions" class="chat-options-dropdown">
               <button class="chat-option-item report" @click="handleReportChat">Reportar</button>
               <button class="chat-option-item block" @click="handleBlockUser">Bloquear</button>
               <button class="chat-option-item delete" @click="handleDeleteChat">Eliminar chat</button>
             </div>
          </div>
        </div>

        <!-- Empty state -->
        <div v-if="!activeConversation" class="chat-empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
          </svg>
          <p>Selecciona una conversación</p>
        </div>

        <template v-else>
          <!-- Banner de límite de solicitud (cuando yo soy el emisor) -->
          <div v-if="activeConversation.is_my_pending_request && showRequestBanner" class="request-warning-banner">
            <svg viewBox="0 0 24 24" fill="currentColor" class="warning-icon"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
            <p>
              Solo tienes oportunidad de enviar <strong>{{ Math.max(0, 2 - (activeConversation.sent_messages_count || 0)) }} mensaje(s) más</strong> hasta que el usuario acepte.
            </p>
            <button class="close-banner-btn" @click="showRequestBanner = false">✕</button>
          </div>

          <!-- Mensajes -->
          <div class="messages-area" ref="messagesArea">
            <div v-if="loadingMessages" class="loading-messages">
              <div class="spinner"></div>
            </div>
            
            <div v-else class="messages-list">
              <template v-for="message in groupedMessages" :key="message.type === 'divider' ? message.id : message.id">
                <div v-if="message.type === 'divider'" class="date-divider">
                  <span>{{ message.dateLabel }}</span>
                </div>
                <div
                  v-else
                  :class="['message-bubble', { mine: message.is_mine }]"
                >
                  <div class="bubble-content" :class="{ 'has-media': message.media_url }">
                    <div class="message-actions">
                      <button class="msg-action-btn dots-btn" @click.stop="toggleMessageOptions(message.id)">
                        <svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>
                      </button>
                      <div v-if="activeMessageOptions === message.id" class="message-options-menu">
                        <button class="msg-menu-item" @click="handleReplyMsg(message)">Responder</button>
                        <button class="msg-menu-item" @click="handleCopyMsg(message)">Copiar</button>
                        <button v-if="message.is_mine" class="msg-menu-item" @click="handleEditMsg(message)">Editar</button>
                        <button v-if="message.is_mine" class="msg-menu-item delete" @click="handleDeleteMsg(message)">Eliminar</button>
                        <button v-if="!message.is_mine" class="msg-menu-item report" @click="handleReportMsg(message)">Reportar</button>
                      </div>
                    </div>
                    
                    <div v-if="message.reply_to" class="replied-box">
                      <div class="replied-sender">{{ message.reply_to.sender_name }}</div>
                      <div class="replied-text">{{ truncate(message.reply_to.contenido, 50) }}</div>
                    </div>
                    
                    <img v-if="message.media_url && message.media_type === 'image'" :src="message.media_url" class="message-media" />
                    <video v-else-if="message.media_url && message.media_type === 'video'" :src="message.media_url" controls class="message-media"></video>

                    <p v-if="message.contenido">{{ message.contenido }}</p>
                    <p v-if="message.editado" class="edited-label">(editado)</p>
                    
                    <div class="bubble-footer">
                      <span class="bubble-time">{{ formatTime(message.created_at) }}</span>
                      <svg v-if="message.is_mine && message.leido" viewBox="0 0 16 15" class="check-icon read">
                        <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.88a.32.32 0 0 1-.484.032l-.358-.325a.319.319 0 0 0-.484.032l-.378.48a.418.418 0 0 0 .036.54l1.32 1.267a.32.32 0 0 0 .484-.034l6.272-8.048a.366.366 0 0 0-.064-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.88a.32.32 0 0 1-.484.032L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z"/>
                      </svg>
                      <svg v-else-if="message.is_mine" viewBox="0 0 12 11" class="check-icon">
                        <path d="M11.1 2.9L9.8 1.7 4.5 7.1 1.4 4 0 5.4l4.5 4.5z"/>
                      </svg>
                    </div>
                  </div>
                </div>
              </template>
            </div>
            
            <div v-if="activeConversation.other_user.is_typing" class="typing-indicator-container">
               <span class="typing-avatar">
                 <img :src="getAvatarUrl(activeConversation.other_user.foto)" alt="Avatar" />
               </span>
               <div class="typing-bubble">
                 <div class="typing-dot"></div>
                 <div class="typing-dot"></div>
                 <div class="typing-dot"></div>
               </div>
            </div>
          </div>

          <!-- File preview -->
          <div v-if="mediaFile" class="media-preview-container">
            <div class="media-preview">
              <span class="media-name">{{ mediaFile.name }}</span>
              <button class="remove-media-btn" @click="mediaFile = null">❌</button>
            </div>
          </div>

          <!-- Petición de mensajes (Si es solicitud recibida y no aceptada) -->
          <div v-if="activeConversation.is_request" class="request-actions">
            <p class="request-text">Si aceptas, este usuario podrá enviarte mensajes sin límite y confirmarás que lo leíste.
              Si lo rechazas, solo podrán mandarse mensajes hasta que se sigan mutuamente.
            </p>
            <div class="request-buttons">
              <button class="btn-accept" @click="handleAcceptRequest" :disabled="acceptingRequest">
                {{ acceptingRequest ? 'Aceptando...' : 'Aceptar' }}
              </button>
              <button class="btn-reject" @click="handleRejectRequest" :disabled="acceptingRequest">
                Rechazar
              </button>
            </div>
          </div>

          <!-- Input (Solo si no es una solicitud pendiente recibida) -->
          <div v-else-if="activeConversation.is_blocked || activeConversation.other_user?.is_blocked" class="message-input-container" style="justify-content: center;">
            <p style="color: var(--text-secondary); margin: 0;">No puedes responder a esta conversación.</p>
          </div>
          <div v-else class="message-input-container">
            <div v-if="replyingToMessage" class="replying-preview">
              <div class="replying-content">
                <div class="replied-sender">{{ replyingToMessage.is_mine ? 'Tú' : activeConversation.other_user.nombre }}</div>
                <div class="replied-text">{{ truncate(replyingToMessage.contenido, 50) }}</div>
              </div>
              <button class="cancel-reply-btn" @click="replyingToMessage = null">✕</button>
            </div>
            
            <div class="message-input-area">
                          <button class="emoji-btn" @click="showEmojiPicker = true">😊</button>
            <div class="msg-input-inner">
              <textarea
                v-model="newMessage"
                :placeholder="mediaFile ? 'Añade un comentario sobre tu archivo...' : 'Escribe un mensaje...'"
                rows="1"
                :class="{ 'msg-blocked': msgFilterError }"
                @input="autoResize"
                @keydown.enter.exact.prevent="sendMessage"
                ref="inputRef"
              />
              <p v-if="msgFilterError" class="msg-filter-error">
                <svg viewBox="0 0 24 24" fill="currentColor" style="width:11px;height:11px"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1 14H9V9h2v6zm0-8H9V5h2v2z"/></svg>
                Lenguaje no permitido en RedUT
              </p>
            </div>
            <button class="send-btn" @click="sendMessage" :disabled="(!newMessage.trim() && !mediaFile) || sending || msgFilterError || (activeConversation.is_my_pending_request && activeConversation.sent_messages_count >= 2)">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
              </svg>
            </button>
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- Modales nativos o custom -->
    <Teleport to="body">
      <!-- Modal Eliminar Mensaje -->
      <div v-if="messageToDelete" class="modal-overlay" @click="messageToDelete = null">
        <div class="delete-modal" @click.stop>
          <h3>Eliminar mensaje</h3>
          <p>¿Deseas eliminar este mensaje para ti o para todos?</p>
          <div class="delete-actions">
            <button class="btn-cancel" @click="messageToDelete = null">Cancelar</button>
            <button class="btn-delete" @click="confirmDelete('for_me')">Para mí</button>
            <button class="btn-delete-all" @click="confirmDelete('for_all')">Para todos</button>
          </div>
        </div>
      </div>

      <!-- Modal Editar Mensaje -->
      <div v-if="messageToEdit" class="modal-overlay" @click="messageToEdit = null">
        <div class="edit-modal" @click.stop>
          <h3>Editar mensaje</h3>
          <textarea v-model="editContent" rows="3" class="edit-textarea"></textarea>
          <div class="edit-actions">
            <button class="btn-cancel" @click="messageToEdit = null">Cancelar</button>
            <button class="btn-save" @click="confirmEdit">Guardar</button>
          </div>
        </div>
      </div>

      <NewChatModal
        v-if="showNewChatModal"
        @close="showNewChatModal = false"
        @select="handleUserSelected"
      />
      
      <ReportModal
        v-if="reportTarget"
        :target-type="reportTarget.type"
        :target-id="reportTarget.id"
        @close="reportTarget = null"
      />
      
      <EmojiPicker
        v-if="showEmojiPicker"
        @select="insertEmoji"
        @close="showEmojiPicker = false"
      />
    </Teleport>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import NewChatModal from '@/components/Messages/NewChatModal.vue'
import EmojiPicker from '@/components/Common/EmojiPicker.vue'
import ReportModal from '@/components/Common/ReportModal.vue'
import { getConversations, getOrCreateConversation, getMessages, sendMessage as sendMessageApi, acceptRequest, rejectRequest, editMessage as editMessageApi, deleteMessage as deleteMessageApi, deleteConversation as deleteConversationApi, blockUser as blockUserApi } from '@/services/messages'
import { checkContent } from '@/composables/useContentFilter'

const route = useRoute()

const conversations = ref([])
const activeConversation = ref(null)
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

const newMessage = ref('')
const msgFilterError = ref(false)
const mediaFile = ref(null)
const loadingConversations = ref(false)
const loadingMessages = ref(false)
const sending = ref(false)
const acceptingRequest = ref(false)
const showNewChatModal = ref(false)
const showEmojiPicker = ref(false)
const reportTarget = ref(null)
const searchQuery = ref('')
const activeTab = ref('active')
const messagesArea = ref(null)
const inputRef = ref(null)
const showChatOptions = ref(false)
const activeMessageOptions = ref(null)
const replyingToMessage = ref(null)

const messageToDelete = ref(null)

// Filtrar mensajes en tiempo real
watch(newMessage, (val) => {
  if (!val.trim()) { msgFilterError.value = false; return }
  msgFilterError.value = !checkContent(val).clean
})
const messageToEdit = ref(null)
const editContent = ref('')
const showRequestBanner = ref(true)
const editingMessage = ref(null)

const getAvatarUrl = (foto) => {
  if (foto) {
    if (foto.startsWith('http')) return foto
    const apiUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
    return `${apiUrl}/media/file?path=${foto}`
  }
  return '/avatar-default.svg'
}

const formatTime = (dateStr) => {
  if (!dateStr) return '';
  if (!dateStr.includes('T') && dateStr.length <= 5) return dateStr;
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat('es-MX', { hour: '2-digit', minute: '2-digit' }).format(d);
  } catch (e) {
    return dateStr;
  }
}

const currentUserId = computed(() => {
  return conversations.value.filter(c => c.is_request).length
})

watch(activeConversation, (newVal) => {
  if (newVal && newVal.is_my_pending_request) {
    showRequestBanner.value = true
  }
})

let convInterval = null
let msgInterval = null

const requestsCount = computed(() => {
  return conversations.value.filter(c => c.is_request).length
})

const filteredConversations = computed(() => {
  let filtered = conversations.value

  // Filtro por tab
  if (activeTab.value === 'active') {
    filtered = filtered.filter(c => !c.is_request)
  } else {
    filtered = filtered.filter(c => c.is_request)
  }

  // Filtro por búsqueda
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    filtered = filtered.filter(c => {
      const nameMatch = c.other_user?.nombre?.toLowerCase().includes(q) || c.other_user?.username?.toLowerCase().includes(q)
      const msgMatch = c.last_message?.contenido?.toLowerCase().includes(q)
      return nameMatch || msgMatch
    })
  }

  return filtered
})

onMounted(async () => {
  await loadConversations()

  // Si la URL tiene un userId (viene de perfil, amigos, o marketplace)
  const userIdParam = route.params.userId ? Number(route.params.userId) : null
  if (userIdParam) {
    await openConversationWithUser(userIdParam)
  }

  // Polling: actualizar lista de conversaciones cada 15s
  convInterval = setInterval(loadConversationsSilent, 15000)

  // Polling: actualizar mensajes del chat activo cada 5s
  msgInterval = setInterval(pollMessages, 5000)
})

onUnmounted(() => {
  if (convInterval) clearInterval(convInterval)
  if (msgInterval) clearInterval(msgInterval)
})

const loadConversations = async () => {
  loadingConversations.value = true
  try {
    conversations.value = await getConversations()
  } catch (error) {
    console.error('Error al cargar conversaciones:', error)
  } finally {
    loadingConversations.value = false
  }
}

// Versión silenciosa para polling (sin spinner)
const loadConversationsSilent = async () => {
  try {
    conversations.value = await getConversations()
  } catch (error) {
    // Silencioso
  }
}

// Polling silencioso de mensajes nuevos
const pollMessages = async () => {
  if (!activeConversation.value) return
  try {
    const newMsgs = await getMessages(activeConversation.value.id)
    if (newMsgs.length !== messages.value.length) {
      const wasAtBottom = isAtBottom()
      messages.value = newMsgs
      if (wasAtBottom) {
        await nextTick()
        scrollToBottom()
      }
    } else if (newMsgs.length > 0) {
      const lastNew = newMsgs[newMsgs.length - 1]
      const lastCurrent = messages.value[messages.value.length - 1]
      if (lastNew?.id !== lastCurrent?.id) {
        const wasAtBottom = isAtBottom()
        messages.value = newMsgs
        if (wasAtBottom) {
          await nextTick()
          scrollToBottom()
        }
      }
    }
  } catch (error) {
    // Silencioso
  }
}

const isAtBottom = () => {
  if (!messagesArea.value) return true
  const { scrollTop, scrollHeight, clientHeight } = messagesArea.value
  return scrollHeight - scrollTop - clientHeight < 100
}

// Abrir o crear conversación con un usuario por su ID
const openConversationWithUser = async (userId) => {
  try {
    const conversation = await getOrCreateConversation(userId)
    if (!conversation) return

    const existing = conversations.value.find(c => c.id === conversation.id)
    if (existing) {
      activeConversation.value = existing
    } else {
      if (!conversation.other_user) {
        conversation.other_user = { id: userId, nombre: 'Usuario', username: '', foto: null, is_online: false }
      }
      const newConv = { ...conversation, last_message: null, unread_count: 0, updated_at: 'Ahora' }
      conversations.value.unshift(newConv)
      activeConversation.value = newConv
    }
    await loadMessages()
  } catch (error) {
    console.error('Error al abrir conversación con usuario:', error)
  }
}

const selectConversation = async (conversation) => {
  activeConversation.value = conversation
  await loadMessages()
}

const loadMessages = async () => {
  if (!activeConversation.value) return

  loadingMessages.value = true
  try {
    messages.value = await getMessages(activeConversation.value.id)
  } catch (error) {
    console.error('Error al cargar mensajes:', error)
  } finally {
    loadingMessages.value = false
    await nextTick()
    scrollToBottom()
  }
}

const handleFileSelect = (event) => {
  const file = event.target.files[0]
  if (!file) return
  if (file.size > 10 * 1024 * 1024) {
    alert('El archivo no debe exceder los 10MB.')
    return
  }
  if (file.type.startsWith('video/') && file.size > 20 * 1024 * 1024) { // límite de video
    alert('Los videos no deben exceder los 20MB.')
    return
  }
  mediaFile.value = file
}

const sendMessage = async () => {
  if ((!newMessage.value.trim() && !mediaFile.value) || sending.value || !activeConversation.value || msgFilterError.value) return

  sending.value = true
  const messageText = newMessage.value.trim()
  const messageFile = mediaFile.value

  // Limpiar input inmediatamente para mejor UX
  newMessage.value = ''
  mediaFile.value = null
  if (inputRef.value) {
    inputRef.value.style.height = 'auto'
  }

  try {
    const replyId = replyingToMessage.value ? replyingToMessage.value.id : null
    const message = await sendMessageApi(activeConversation.value.id, messageText, messageFile, replyId)
    messages.value.push(message)
    replyingToMessage.value = null
    await nextTick()
    scrollToBottom()
    loadConversationsSilent()

  } catch (error) {
    // Restaurar mensaje si falla el envío
    newMessage.value = messageText
    if (error.response?.status === 403) {
      alert(error.response.data.message || 'No autorizado para enviar mensajes.');
      showRequestBanner.value = true
    } else {
      console.error('Error al enviar mensaje:', error)
      alert('Hubo un error al enviar tu mensaje.')
    }
  } finally {
    sending.value = false
  }
}

const handleAcceptRequest = async () => {
  acceptingRequest.value = true
  try {
    // request_id = id de la solicitud; si no viene (versión anterior), el backend acepta el de la conversación
    const requestId = activeConversation.value.request_id ?? activeConversation.value.id
    await acceptRequest(requestId)
    activeConversation.value.is_request = false
    alert('Solicitud aceptada.')
    loadConversationsSilent()
  } catch (error) {
    console.error('Error al aceptar solicitud:', error)
    alert(error.response?.data?.message || 'No se pudo aceptar la solicitud. Intenta de nuevo.')
  } finally {
    acceptingRequest.value = false
  }
}

const handleRejectRequest = async () => {
  if (!confirm('¿Rechazar solicitud de mensajes? Se eliminará la conversación.')) return
  acceptingRequest.value = true
  try {
    await rejectRequest(activeConversation.value.request_id ?? activeConversation.value.id)
    activeConversation.value = null
    alert('Solicitud rechazada.')
    loadConversationsSilent()
  } catch (error) {
    console.error('Error al rechazar solicitud:', error)
    alert(error.response?.data?.message || 'No se pudo rechazar la solicitud. Intenta de nuevo.')
  } finally {
    acceptingRequest.value = false
  }
}

const toggleMessageOptions = (id) => {
  if (activeMessageOptions.value === id) {
    activeMessageOptions.value = null
  } else {
    activeMessageOptions.value = id
  }
}

const handleCopyMsg = (message) => {
  navigator.clipboard.writeText(message.contenido)
  activeMessageOptions.value = null
}

const handleReplyMsg = (message) => {
  replyingToMessage.value = message
  activeMessageOptions.value = null
  if (inputRef.value) {
    inputRef.value.focus()
  }
}

const handleReportMsg = (message) => {
  reportTarget.value = { type: 'message', id: message.id }
  activeMessageOptions.value = null
}

const handleEditMsg = (message) => {
  activeMessageOptions.value = null
  messageToEdit.value = message
  editContent.value = message.contenido
}

const confirmEdit = async () => {
  if (!editContent.value.trim() || !messageToEdit.value) return
  
  try {
    const updated = await editMessageApi(messageToEdit.value.id, editContent.value)
    // Update local state
    const index = messages.value.findIndex(m => m.id === messageToEdit.value.id)
    if (index !== -1) {
      messages.value[index].contenido = editContent.value
      messages.value[index].editado = true
    }
    messageToEdit.value = null
  } catch (error) {
    alert(error.response?.data?.message || 'Error al editar el mensaje')
  }
}

const handleDeleteMsg = (message) => {
  activeMessageOptions.value = null
  messageToDelete.value = message
}

const confirmDelete = async (action) => {
  if (!messageToDelete.value) return
  
  try {
    await deleteMessageApi(messageToDelete.value.id, action)
    if (action === 'for_me' || action === 'for_all') {
      messages.value = messages.value.filter(m => m.id !== messageToDelete.value.id)
    }
    messageToDelete.value = null
  } catch (error) {
    alert(error.response?.data?.message || 'Error al eliminar el mensaje')
  }
}

const handleReportChat = () => {
  showChatOptions.value = false
  reportTarget.value = { type: 'user', id: activeConversation.value.other_user.id }
}

const handleBlockUser = async () => {
  showChatOptions.value = false
  if (confirm('¿Bloquear a este usuario? Ya no podrás enviarle mensajes.')) {
    try {
      await blockUserApi(activeConversation.value.other_user.id)
      alert('Usuario bloqueado exitosamente')
      activeConversation.value = null
      loadConversationsSilent()
    } catch (error) {
      alert(error.response?.data?.message || 'Error al bloquear usuario')
    }
  }
}

const handleDeleteChat = async () => {
  showChatOptions.value = false
  if (confirm('¿Eliminar chat para ti? Se eliminará de tu lista de mensajes.')) {
    try {
      await deleteConversationApi(activeConversation.value.id)
      alert('Chat eliminado')
      activeConversation.value = null
      loadConversationsSilent()
    } catch (error) {
      alert(error.response?.data?.message || 'Error al eliminar chat')
    }
  }
}

const handleUserSelected = async (user) => {
  showNewChatModal.value = false
  await openConversationWithUser(user.id)
}

const autoResize = (event) => {
  const textarea = event.target
  textarea.style.height = 'auto'
  textarea.style.height = Math.min(textarea.scrollHeight, 100) + 'px'
}

const insertEmoji = (emoji) => {
  newMessage.value += emoji
  if (inputRef.value) {
    inputRef.value.focus()
  }
}

const scrollToBottom = () => {
  if (messagesArea.value) {
    messagesArea.value.scrollTop = messagesArea.value.scrollHeight
  }
}

const truncate = (text, length) => {
  if (!text) return ''
  return text.length > length ? text.substring(0, length) + '...' : text
}
</script>

<style scoped>
.messages-page {
  width: 100%;
  margin: 0 auto;
  padding: 0;
}

.messages-container {
  display: grid;
  grid-template-columns: 350px 1fr;
  height: calc(100vh - 90px);
  background: var(--bg-card);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 15px var(--shadow-color);
  border: 1px solid var(--border-color);
}

/* PANEL IZQUIERDO */
.conversations-panel {
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  background: var(--bg-layout);
  height: 100%;
  overflow: hidden;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  background: var(--bg-card);
  border-bottom: 1px solid var(--border-color);
}

.panel-header h2 {
  margin: 0;
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--text-main);
}

.new-chat-btn {
  background: rgba(0, 180, 157, 0.1);
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #03837b;
  transition: all 0.2s;
}

.new-chat-btn:hover {
  background: #03837b;
  color: white;
  transform: translateY(-2px);
}

.new-chat-btn svg {
  width: 20px;
  height: 20px;
}

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem;
}

.spinner {
  border: 3px solid var(--border-color);
  border-top: 3px solid var(--primary-color);
  border-radius: 50%;
  width: 36px;
  height: 36px;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.search-panel {
  padding: 0.75rem 1rem;
  background: var(--bg-card);
  border-bottom: 1px solid var(--border-color);
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 10px;
  width: 18px;
  height: 18px;
  color: var(--text-secondary);
}

.search-input {
  width: 100%;
  padding: 0.5rem 1rem 0.5rem 2.2rem;
  border: 1px solid var(--border-color);
  border-radius: 20px;
  background: var(--hover-bg);
  font-size: 0.9rem;
  color: var(--text-main);
  transition: all 0.2s;
}

.search-input:focus {
  outline: none;
  background: var(--bg-card);
  border-color: var(--primary-color);
}

.msg-tabs {
  display: flex;
  background: var(--bg-card);
  border-bottom: 1px solid var(--border-color);
  padding: 0 1rem;
}

.msg-tab {
  flex: 1;
  padding: 1rem 0.5rem;
  background: transparent;
  border: none;
  border-bottom: 3px solid transparent;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.msg-tab:hover {
  color: #03837b;
  background: rgba(0, 180, 157, 0.05);
}

.msg-tab.active {
  color: #03837b;
  border-bottom-color: #03837b;
}

.badge-dot {
  width: 8px;
  height: 8px;
  background: #e41e3f;
  border-radius: 50%;
  display: inline-block;
}

.conversations-list {
  flex: 1;
  overflow-y: auto;
}

.conversation-item {
  width: 100%;
  display: flex;
  gap: 1rem;
  padding: 1.25rem 1rem;
  background: var(--bg-card);
  border: none;
  border-bottom: 1px solid var(--border-color);
  cursor: pointer;
  text-align: left;
  transition: all 0.2s;
}

.conversation-item:hover {
  background: var(--hover-bg);
  padding-left: 1.5rem;
}

.conversation-item.active {
  background: rgba(0, 180, 157, 0.08);
  border-left: 4px solid #03837b;
}

.conv-avatar-wrapper {
  position: relative;
  flex-shrink: 0;
}

.conv-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  object-fit: cover;
}

.online-dot {
  position: absolute;
  bottom: 0px;
  right: 0px;
  width: 14px;
  height: 14px;
  background-color: #03837b;
  border: 2px solid white;
  border-radius: 50%;
}

.conv-info {
  flex: 1;
  min-width: 0;
}

.conv-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.25rem;
}

.conv-name {
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--text-main);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.conv-time {
  font-size: 0.75rem;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.conv-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.conv-preview {
  font-size: 0.85rem;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.unread-badge {
  background: #03837b;
  color: white;
  font-size: 0.7rem;
  font-weight: 600;
  padding: 0.2rem 0.5rem;
  border-radius: 10px;
  min-width: 20px;
  text-align: center;
}

.empty-conversations {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  text-align: center;
  color: var(--text-secondary);
  background: var(--bg-card);
}

.empty-conversations svg {
  width: 64px;
  height: 64px;
  margin-bottom: 1rem;
  opacity: 0.3;
}

.empty-conversations p {
  margin: 0 0 1rem 0;
}

.start-btn {
  background: #03837b;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.start-btn:hover {
  background: #00695c;
}

/* PANEL DERECHO - CHAT */
.chat-panel {
  display: flex;
  flex-direction: column;
  background: var(--bg-layout);
  min-height: 0;
  overflow: hidden;
}

.chat-header {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-card);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chat-user {
  display: flex;
  align-items: center;
  gap: 1rem;
  text-decoration: none;
}

.chat-avatar-wrapper {
  position: relative;
}

.chat-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
}

.chat-user-info {
  display: flex;
  flex-direction: column;
}

.chat-name {
  font-weight: 700;
  font-size: 1.1rem;
  color: var(--text-main);
}

.chat-status {
  font-size: 0.8rem;
  color: #03837b;
  font-weight: 600;
}

.chat-header-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--text-secondary);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  padding: 0.5rem;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chat-header-btn:hover {
  background: #f0f2f5;
  color: var(--text-main);
}

.chat-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  background: var(--hover-bg);
}

.chat-empty svg {
  width: 80px;
  height: 80px;
  margin-bottom: 1rem;
  opacity: 0.2;
}

.chat-empty p {
  font-size: 1.2rem;
  font-weight: 600;
}

.chat-options {
  position: relative;
}

.chat-options-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  min-width: 150px;
  z-index: 100;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.chat-option-item {
  padding: 0.75rem 1rem;
  background: none;
  border: none;
  text-align: left;
  cursor: pointer;
  font-size: 0.9rem;
  color: var(--text-main);
  transition: background 0.2s;
}

.chat-option-item:hover {
  background: var(--hover-bg);
}

.chat-option-item.report { color: #f59e0b; }
.chat-option-item.block { color: #e41e3f; }
.chat-option-item.delete { color: #e41e3f; }

.messages-area {
  flex: 1;
  overflow-y: auto;
  padding: 2rem;
  background: var(--bg-layout);
  display: flex;
  flex-direction: column;
}

.loading-messages {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.messages-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding: 1rem 0;
}

.date-divider {
  display: flex;
  justify-content: center;
  margin: 1rem 0;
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

.message-bubble {
  display: flex;
  flex-direction: column;
  max-width: 75%;
}

.message-bubble:not(.mine) {
  align-self: flex-start;
}

.message-bubble.mine {
  align-self: flex-end;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.bubble-content {
  background: var(--bg-card);
  padding: 1rem 1.25rem;
  border-radius: 18px;
  border-bottom-left-radius: 4px;
  box-shadow: 0 1px 2px var(--shadow-color);
  position: relative;
  color: var(--text-main);
}

.message-bubble.mine .bubble-content {
  background: #03837b;
  color: white;
  border-bottom-left-radius: 18px;
  border-bottom-right-radius: 4px;
}

.message-actions {
  position: absolute;
  top: 5px;
  right: -30px;
  display: flex;
  opacity: 0;
  transition: opacity 0.2s;
}

.message-bubble.mine .message-actions {
  right: auto;
  left: -30px;
}

.message-bubble:hover .message-actions {
  opacity: 1;
}

.msg-action-btn.dots-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0.25rem;
  color: var(--text-secondary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.msg-action-btn.dots-btn:hover {
  background: rgba(0,0,0,0.05);
}

.msg-action-btn.dots-btn svg {
  width: 18px;
  height: 18px;
}

.message-options-menu {
  position: absolute;
  top: 100%;
  right: 0;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
  min-width: 120px;
  z-index: 10;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.message-bubble.mine .message-options-menu {
  right: auto;
  left: 0;
}

.msg-menu-item {
  padding: 0.6rem 1rem;
  background: none;
  border: none;
  text-align: left;
  cursor: pointer;
  font-size: 0.85rem;
  color: var(--text-main);
  transition: background 0.2s;
}

.msg-menu-item:hover {
  background: var(--hover-bg);
}

.msg-menu-item.delete {
  color: #e41e3f;
}

/* REPLIES WHATSAPP STYLE */
.replied-box {
  background: rgba(0, 0, 0, 0.05);
  border-left: 4px solid #03837b;
  border-radius: 4px;
  padding: 6px 10px;
  margin-bottom: 6px;
  font-size: 0.85rem;
}

.message-bubble.mine .replied-box {
  background: rgba(255, 255, 255, 0.2);
  border-left-color: white;
}

.replied-sender {
  font-weight: 700;
  color: #03837b;
  margin-bottom: 2px;
}

.message-bubble.mine .replied-sender {
  color: white;
}

.replied-text {
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.message-bubble.mine .replied-text {
  color: rgba(255, 255, 255, 0.9);
}

.message-input-container {
  display: flex;
  flex-direction: column;
  background: var(--bg-card);
  border-top: 1px solid var(--border-color);
}

.replying-preview {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 1.5rem;
  background: var(--hover-bg);
  border-left: 4px solid #03837b;
  margin: 0.5rem 1.5rem 0;
  border-radius: 4px;
}

.replying-content {
  flex: 1;
  min-width: 0;
}

.cancel-reply-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--text-secondary);
  font-size: 1rem;
  padding: 0.5rem;
  margin-left: 0.5rem;
}

.message-media {
  max-width: 100%;
  border-radius: 8px;
  margin-bottom: 0.5rem;
  max-height: 250px;
  object-fit: cover;
}

.bubble-content p {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.4;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.bubble-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.25rem;
  margin-top: 0.25rem;
}

.bubble-time {
  font-size: 0.7rem;
  opacity: 0.7;
}

.message-bubble.mine .bubble-time {
  color: rgba(255, 255, 255, 0.8);
}

.check-icon {
  width: 14px;
  height: 14px;
  fill: currentColor;
}

.check-icon.read {
  fill: white;
}

.edited-label {
  font-size: 0.7rem;
  opacity: 0.7;
  margin-top: 0.2rem !important;
  font-style: italic;
}

.media-preview-container {
  padding: 0.5rem 1.5rem;
  background: #f5f5f5;
}

.media-preview {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  border: 1px solid #e0e0e0;
}

.media-name {
  font-size: 0.85rem;
  color: #212121;
  max-width: 150px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.remove-media-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 0.8rem;
  color: #e41e3f;
}

/* Solicitudes de mensajes */
.request-actions {
  padding: 1.5rem;
  background: var(--bg-card);              /* se adapta a tema claro/oscuro */
  border-top: 1px solid var(--border-color);
  text-align: center;
}

.request-text {
  font-size: 0.9rem;
  color: var(--text-secondary);
  margin-bottom: 1rem;
}

.request-buttons {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

.btn-accept, .btn-reject {
  padding: 0.6rem 1.5rem;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-accept {
  background: #03837b;
  color: white;
}

.btn-accept:hover:not(:disabled) {
  background: #033d3c;
}

.btn-reject {
  background: var(--hover-bg);
  color: var(--text-main);
  border: 1px solid var(--border-color);
}

.btn-reject:hover:not(:disabled) {
  background: var(--border-color);
}

.btn-accept:disabled, .btn-reject:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.message-input-area {
  padding: 0.75rem 1rem;
  background: var(--bg-card);
  border-top: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  gap: 1rem;
}

.msg-input-inner {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.msg-blocked {
  border-bottom: 2px solid #e41e3f !important;
}

.msg-filter-error {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.72rem;
  color: #e41e3f;
  margin: 0.15rem 0 0 0;
  animation: fadeInMsgFilter 0.2s ease;
}

@keyframes fadeInMsgFilter {
  from { opacity: 0; transform: translateY(-2px); }
  to   { opacity: 1; transform: translateY(0); }
}

.emoji-btn {
  background: #f0f2f5;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.emoji-btn:hover {
  background: #e4e6eb;
  transform: scale(1.05);
}

textarea {
  flex: 1;
  border: 1px solid var(--border-color);
  background: var(--hover-bg);
  border-radius: 24px;
  padding: 0.75rem 1.5rem;
  font-family: inherit;
  font-size: 1rem;
  color: var(--text-main);
  resize: none;
  max-height: 120px;
  outline: none;
  transition: all 0.2s;
  box-shadow: 0 1px 2px var(--shadow-color);
}

textarea:focus {
  background: var(--bg-card);
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px var(--shadow-color);
}

.send-btn {
  background: #03837b;
  color: white;
  border: none;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.send-btn:hover:not(:disabled) {
  background: #033d3c;
  transform: scale(1.05);
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

.send-btn svg {
  width: 20px;
  height: 20px;
  margin-left: 2px;
}

/* Typing Indicator */
.typing-indicator-container {
  display: flex;
  align-items: flex-end;
  gap: 0.5rem;
  margin-top: 10px;
  animation: slideIn 0.2s ease;
}

.typing-avatar img {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
}

.typing-bubble {
  background: white;
  padding: 10px 14px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  gap: 4px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.typing-dot {
  width: 6px;
  height: 6px;
  background: #b0bec5;
  border-radius: 50%;
  animation: bounce 1.4s infinite ease-in-out both;
}

.typing-dot:nth-child(1) { animation-delay: -0.32s; }
.typing-dot:nth-child(2) { animation-delay: -0.16s; }
.typing-dot:nth-child(3) { animation-delay: 0s; }

@keyframes bounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}

/* === RESPONSIVE CHAT MÓVIL === */
.mobile-back-btn {
  display: none;
  background: transparent;
  border: none;
  padding: 0.5rem;
  margin-right: 0.5rem;
  cursor: pointer;
  color: #033d3c;
}
.mobile-back-btn svg { width: 28px; height: 28px; }

@media (max-width: 1024px) {
  .messages-container {
    grid-template-columns: 300px 1fr;
  }
}

@media (max-width: 768px) {
  .messages-container {
    grid-template-columns: 1fr;
  }
  
  .mobile-back-btn {
    display: block;
  }
  
  .conversations-panel.hidden-on-mobile {
    display: none;
  }
  
  .chat-panel {
    display: none;
  }

  .chat-panel.active-on-mobile {
    display: flex;
  }
}

/* Modales para mensajes */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.delete-modal, .edit-modal {
  background: var(--bg-card);
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
  width: 90%;
  max-width: 400px;
  color: var(--text-main);
}

.delete-modal h3, .edit-modal h3 {
  margin-top: 0;
  margin-bottom: 1rem;
}

.delete-actions, .edit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1.5rem;
}

.btn-cancel {
  background: transparent;
  border: 1px solid var(--border-color);
  color: var(--text-main);
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
}

.btn-delete {
  background: #f59e0b;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
}

.btn-delete-all {
  background: #e41e3f;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
}

.edit-textarea {
  width: 100%;
  background: var(--bg-body);
  color: var(--text-main);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  padding: 0.5rem;
  font-family: inherit;
  resize: vertical;
}

.btn-save {
  background: #03837b;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
}

.request-warning-banner {
  background-color: rgba(244, 67, 54, 0.1);
  color: #f44336;
  padding: 0.75rem 1rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border-bottom: 1px solid rgba(244, 67, 54, 0.2);
  font-size: 0.85rem;
  border-radius: 4px;
  margin: 10px;
}
.warning-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}
.banner-text {
  flex: 1;
}
.close-banner-btn {
  background: none;
  border: none;
  color: inherit;
  font-size: 1.2rem;
  cursor: pointer;
  opacity: 0.7;
}
.close-banner-btn:hover {
  opacity: 1;
}

/* Celular y tablet: el chat ocupa exactamente lo que queda debajo de la barra
   superior, para que la caja de escribir siempre se vea sin hacer scroll.
   --navbar-h la calcula MainLayout; 2rem = padding de arriba y abajo del contenedor.
   100dvh = alto visible real (sin la barra del navegador); 100vh queda de respaldo. */
@media (max-width: 1024px) {
  .messages-container {
    height: calc(100vh - var(--navbar-h, 160px) - 2rem);
    height: calc(100dvh - var(--navbar-h, 160px) - 2rem);
  }
}
</style>

<style>
/* Sin "scoped" a propósito: en celular el contenedor del layout tiene un alto mínimo
   (80vh) que dejaba la página con scroll extra debajo del chat. */
@media (max-width: 1024px) {
  .main-content:has(.messages-page) {
    min-height: 0;
  }
}
</style>
