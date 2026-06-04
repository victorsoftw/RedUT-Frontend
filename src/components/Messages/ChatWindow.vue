<!-- frontend/src/components/Messages/ChatWindow.vue -->
<template>
  <div class="chat-window">
    
    <!-- Header -->
    <div v-if="conversation" class="chat-header">
      <router-link :to="`/perfil/${conversation.other_user.username}`" class="header-user">
        <img :src="conversation.other_user.foto || '/default-avatar.png'" alt="Avatar" class="header-avatar" />
        <span class="header-name">{{ conversation.other_user.nombre }} {{ conversation.other_user.apellidos }}</span>
      </router-link>
    </div>

    <!-- Empty state -->
    <div v-if="!conversation" class="empty-chat">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
      </svg>
      <p>Selecciona una conversación para empezar</p>
    </div>

    <template v-else>
      <!-- Messages area -->
      <div class="messages-container" ref="messagesContainer">
        <div v-if="loadingMessages" class="loading-messages">
          <div class="spinner"></div>
        </div>
        
        <div v-else class="messages-list">
          <MessageBubble
            v-for="message in messages"
            :key="message.id"
            :message="message"
          />
        </div>
      </div>

      <!-- Input area -->
      <div class="input-area">
        <button class="emoji-btn" @click="showEmojiPicker = true">
          😊
        </button>
        <textarea
          v-model="newMessage"
          placeholder="Escribe un mensaje..."
          class="message-input"
          rows="1"
          @input="autoResize"
          @keydown.enter.exact.prevent="sendMessage"
          ref="inputRef"
        />
        <button 
          class="send-btn"
          @click="sendMessage"
          :disabled="!newMessage.trim() || sending"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
          </svg>
        </button>
      </div>
    </template>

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
import { ref, watch, nextTick } from 'vue'
import MessageBubble from './MessageBubble.vue'
import EmojiPicker from '../Common/EmojiPicker.vue'
import { getMessages, sendMessage as sendMessageApi } from '@/services/messages'

const props = defineProps({
  conversation: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['message-sent'])

const messages = ref([])
const newMessage = ref('')
const loadingMessages = ref(false)
const sending = ref(false)
const showEmojiPicker = ref(false)
const messagesContainer = ref(null)
const inputRef = ref(null)

watch(() => props.conversation, async (newConv) => {
  if (newConv) {
    await loadMessages()
  } else {
    messages.value = []
  }
}, { immediate: true })

const loadMessages = async () => {
  if (!props.conversation) return

  loadingMessages.value = true
  
  try {
    messages.value = await getMessages(props.conversation.id)
    await nextTick()
    scrollToBottom()
  } catch (error) {
    console.error('Error al cargar mensajes:', error)
  } finally {
    loadingMessages.value = false
  }
}

const sendMessage = async () => {
  if (!newMessage.value.trim() || sending.value || !props.conversation) return

  sending.value = true

  try {
    const message = await sendMessageApi(props.conversation.id, newMessage.value.trim())
    messages.value.push(message)
    newMessage.value = ''
    
    if (inputRef.value) {
      inputRef.value.style.height = 'auto'
    }

    await nextTick()
    scrollToBottom()
    emit('message-sent')

  } catch (error) {
    console.error('Error al enviar mensaje:', error)
    alert('No se pudo enviar el mensaje')
  } finally {
    sending.value = false
  }
}

const autoResize = (event) => {
  const textarea = event.target
  textarea.style.height = 'auto'
  textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px'
}

const insertEmoji = (emoji) => {
  newMessage.value += emoji
  if (inputRef.value) {
    inputRef.value.focus()
  }
}

const scrollToBottom = () => {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}
</script>

<style scoped>
.chat-window {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: white;
}

.chat-header {
  padding: 1rem;
  border-bottom: 1px solid #e4e6eb;
  background: white;
}

.header-user {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
  color: #050505;
}

.header-user:hover .header-name {
  text-decoration: underline;
}

.header-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.header-name {
  font-weight: 600;
  font-size: 1rem;
}

.empty-chat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #65676b;
  padding: 2rem;
  text-align: center;
}

.empty-chat svg {
  width: 80px;
  height: 80px;
  margin-bottom: 1rem;
  opacity: 0.3;
}

.empty-chat p {
  margin: 0;
  font-size: 1.1rem;
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  background: #f0f2f5;
}

.loading-messages {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.spinner {
  border: 3px solid #e4e6eb;
  border-top: 3px solid #03837b;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.messages-list {
  display: flex;
  flex-direction: column;
}

.input-area {
  display: flex;
  align-items: flex-end;
  gap: 0.5rem;
  padding: 1rem;
  border-top: 1px solid #e4e6eb;
  background: white;
}

.emoji-btn {
  background: transparent;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 50%;
  transition: background 0.2s;
  flex-shrink: 0;
}

.emoji-btn:hover {
  background: #f0f2f5;
}

.message-input {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #e4e6eb;
  border-radius: 20px;
  font-size: 0.95rem;
  font-family: inherit;
  resize: none;
  min-height: 44px;
  max-height: 120px;
  overflow-y: auto;
}

.message-input:focus {
  outline: none;
  border-color: #03837b;
}

.send-btn {
  background: #03837b;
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
  flex-shrink: 0;
}

.send-btn:hover:not(:disabled) {
  background: #033d3c;
  transform: scale(1.05);
}

.send-btn:disabled {
  background: #e4e6eb;
  color: #bcc0c4;
  cursor: not-allowed;
}

.send-btn svg {
  width: 20px;
  height: 20px;
}
</style>


