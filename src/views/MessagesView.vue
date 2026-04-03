<!-- frontend/src/views/MessagesView.vue -->
<template>
  <div class="messages-page">
    
    <div class="messages-container">
      
      <!-- Lista de conversaciones -->
      <div class="conversations-panel">
        <div class="panel-header">
          <h2>Mensajes</h2>
          <button class="new-chat-btn" @click="showNewChatModal = true" title="Nuevo chat">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
            </svg>
          </button>
        </div>

        <!-- Loading -->
        <div v-if="loadingConversations" class="loading-state">
          <div class="spinner"></div>
        </div>

        <!-- Lista -->
        <div v-else-if="conversations.length > 0" class="conversations-list">
          <button
            v-for="conv in conversations"
            :key="conv.id"
            :class="['conversation-item', { active: conv.id === activeConversation?.id }]"
            @click="selectConversation(conv)"
          >
            <img :src="conv.other_user.foto || '/default-avatar.png'" alt="Avatar" class="conv-avatar" />
            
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
      <div class="chat-panel">
        
        <!-- Header del chat -->
        <div v-if="activeConversation" class="chat-header">
          <router-link :to="`/perfil/${activeConversation.other_user.username}`" class="chat-user">
            <img :src="activeConversation.other_user.foto || '/default-avatar.png'" alt="Avatar" class="chat-avatar" />
            <span class="chat-name">{{ activeConversation.other_user.nombre }} {{ activeConversation.other_user.apellidos }}</span>
          </router-link>
        </div>

        <!-- Empty state -->
        <div v-if="!activeConversation" class="chat-empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
          </svg>
          <p>Selecciona una conversación</p>
        </div>

        <template v-else>
          <!-- Mensajes -->
          <div class="messages-area" ref="messagesArea">
            <div v-if="loadingMessages" class="loading-messages">
              <div class="spinner"></div>
            </div>
            
            <div v-else class="messages-list">
              <div
                v-for="message in messages"
                :key="message.id"
                :class="['message-bubble', { mine: message.is_mine }]"
              >
                <div class="bubble-content">
                  <p>{{ message.contenido }}</p>
                  <div class="bubble-footer">
                    <span class="bubble-time">{{ message.created_at }}</span>
                    <svg v-if="message.is_mine && message.leido" viewBox="0 0 16 15" class="check-icon read">
                      <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.88a.32.32 0 0 1-.484.032l-.358-.325a.319.319 0 0 0-.484.032l-.378.48a.418.418 0 0 0 .036.54l1.32 1.267a.32.32 0 0 0 .484-.034l6.272-8.048a.366.366 0 0 0-.064-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.88a.32.32 0 0 1-.484.032L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z"/>
                    </svg>
                    <svg v-else-if="message.is_mine" viewBox="0 0 12 11" class="check-icon">
                      <path d="M11.1 2.9L9.8 1.7 4.5 7.1 1.4 4 0 5.4l4.5 4.5z"/>
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Input -->
          <div class="message-input-area">
            <button class="emoji-btn" @click="showEmojiPicker = true">😊</button>
            <textarea
              v-model="newMessage"
              placeholder="Escribe un mensaje..."
              rows="1"
              @input="autoResize"
              @keydown.enter.exact.prevent="sendMessage"
              ref="inputRef"
            />
            <button class="send-btn" @click="sendMessage" :disabled="!newMessage.trim() || sending">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
              </svg>
            </button>
          </div>
        </template>
      </div>

    </div>

    <!-- Modal nuevo chat -->
    <NewChatModal
      v-if="showNewChatModal"
      @close="showNewChatModal = false"
      @select="handleUserSelected"
    />

    <!-- Emoji Picker -->
    <teleport to="body">
      <EmojiPicker
        v-if="showEmojiPicker"
        @select="insertEmoji"
        @close="showEmojiPicker = false"
      />
    </teleport>

  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import NewChatModal from '@/components/Messages/NewChatModal.vue'
import EmojiPicker from '@/components/Common/EmojiPicker.vue'
import { getConversations, getOrCreateConversation, getMessages, sendMessage as sendMessageApi } from '@/services/messages'

const conversations = ref([])
const activeConversation = ref(null)
const messages = ref([])
const newMessage = ref('')
const loadingConversations = ref(false)
const loadingMessages = ref(false)
const sending = ref(false)
const showNewChatModal = ref(false)
const showEmojiPicker = ref(false)
const messagesArea = ref(null)
const inputRef = ref(null)

onMounted(() => {
  loadConversations()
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

const selectConversation = async (conversation) => {
  activeConversation.value = conversation
  await loadMessages()
}

const loadMessages = async () => {
  if (!activeConversation.value) return

  loadingMessages.value = true
  try {
    messages.value = await getMessages(activeConversation.value.id)
    await nextTick()
    scrollToBottom()
  } catch (error) {
    console.error('Error al cargar mensajes:', error)
  } finally {
    loadingMessages.value = false
  }
}

const sendMessage = async () => {
  if (!newMessage.value.trim() || sending.value || !activeConversation.value) return

  sending.value = true
  try {
    const message = await sendMessageApi(activeConversation.value.id, newMessage.value.trim())
    messages.value.push(message)
    newMessage.value = ''
    
    if (inputRef.value) {
      inputRef.value.style.height = 'auto'
    }

    await nextTick()
    scrollToBottom()
    loadConversations()

  } catch (error) {
    console.error('Error al enviar mensaje:', error)
  } finally {
    sending.value = false
  }
}

const handleUserSelected = async (user) => {
  showNewChatModal.value = false
  
  try {
    const conversation = await getOrCreateConversation(user.id)
    
    if (!conversation.other_user) {
      conversation.other_user = user
    }
    
    const existing = conversations.value.find(c => c.id === conversation.id)
    
    if (existing) {
      activeConversation.value = existing
    } else {
      const newConv = {
        ...conversation,
        last_message: null,
        unread_count: 0,
        updated_at: 'Ahora',
      }
      conversations.value.unshift(newConv)
      activeConversation.value = newConv
    }
    
    await loadMessages()
    
  } catch (error) {
    console.error('Error al crear conversación:', error)
  }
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
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem;
}

.messages-container {
  display: grid;
  grid-template-columns: 350px 1fr;
  gap: 1rem;
  height: calc(100vh - 140px);
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* PANEL IZQUIERDO */
.conversations-panel {
  border-right: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem;
  background: #00695c;
  color: white;
}

.panel-header h2 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.new-chat-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: white;
  transition: background 0.2s;
}

.new-chat-btn:hover {
  background: rgba(255, 255, 255, 0.3);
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
  border: 3px solid #e0e0e0;
  border-top: 3px solid #00b49d;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.conversations-list {
  flex: 1;
  overflow-y: auto;
}

.conversation-item {
  width: 100%;
  display: flex;
  gap: 0.75rem;
  padding: 1rem;
  background: white;
  border: none;
  border-bottom: 1px solid #e0e0e0;
  cursor: pointer;
  text-align: left;
  transition: background 0.2s;
}

.conversation-item:hover {
  background: #f5f5f5;
}

.conversation-item.active {
  background: #e0f2f1;
  border-left: 3px solid #00b49d;
}

.conv-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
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
  color: #212121;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.conv-time {
  font-size: 0.75rem;
  color: #757575;
  flex-shrink: 0;
}

.conv-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.conv-preview {
  font-size: 0.85rem;
  color: #757575;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.unread-badge {
  background: #00b49d;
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
  color: #757575;
  background: white;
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
  background: #00b49d;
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
  background: white;
}

.chat-header {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e0e0e0;
  background: #f5f5f5;
}

.chat-user {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
  color: #212121;
}

.chat-user:hover .chat-name {
  color: #00b49d;
}

.chat-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.chat-name {
  font-weight: 600;
  font-size: 1rem;
  transition: color 0.2s;
}

.chat-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #757575;
  padding: 3rem;
}

.chat-empty svg {
  width: 80px;
  height: 80px;
  margin-bottom: 1rem;
  opacity: 0.2;
}

.chat-empty p {
  margin: 0;
  font-size: 1.1rem;
}

.messages-area {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
  background: #fafafa;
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
  gap: 0.75rem;
}

.message-bubble {
  display: flex;
  animation: slideIn 0.2s ease;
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

.message-bubble.mine {
  justify-content: flex-end;
}

.bubble-content {
  max-width: 65%;
  padding: 0.75rem 1rem;
  border-radius: 12px;
}

.message-bubble:not(.mine) .bubble-content {
  background: white;
  color: #212121;
  border-bottom-left-radius: 4px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.message-bubble.mine .bubble-content {
  background: #00b49d;
  color: white;
  border-bottom-right-radius: 4px;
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

.check-icon {
  width: 14px;
  height: 14px;
  fill: currentColor;
  opacity: 0.7;
}

.check-icon.read {
  fill: #d1f4f0;
}

.message-input-area {
  display: flex;
  align-items: flex-end;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid #e0e0e0;
  background: #f5f5f5;
}

.emoji-btn {
  background: transparent;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 50%;
  transition: background 0.2s;
}

.emoji-btn:hover {
  background: rgba(0, 0, 0, 0.05);
}

.message-input-area textarea {
  flex: 1;
  padding: 0.75rem 1rem;
  border: 1px solid #e0e0e0;
  border-radius: 24px;
  font-size: 0.95rem;
  font-family: inherit;
  resize: none;
  min-height: 44px;
  max-height: 100px;
  background: white;
}

.message-input-area textarea:focus {
  outline: none;
  border-color: #00b49d;
}

.send-btn {
  background: #00b49d;
  border: none;
  border-radius: 50%;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: white;
  transition: all 0.2s;
}

.send-btn:hover:not(:disabled) {
  background: #00695c;
}

.send-btn:disabled {
  background: #e0e0e0;
  color: #9e9e9e;
  cursor: not-allowed;
}

.send-btn svg {
  width: 20px;
  height: 20px;
}

@media (max-width: 1024px) {
  .messages-container {
    grid-template-columns: 300px 1fr;
  }
}

@media (max-width: 768px) {
  .messages-container {
    grid-template-columns: 1fr;
  }
  
  .conversations-panel {
    display: none;
  }
  
  .chat-panel.no-conversation {
    display: none;
  }
}
</style>