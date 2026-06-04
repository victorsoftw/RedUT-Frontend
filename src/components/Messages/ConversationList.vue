<!-- frontend/src/components/Messages/ConversationList.vue -->
<template>
  <div class="conversation-list">
    
    <!-- Header -->
    <div class="list-header">
      <h2>Mensajes</h2>
      <button class="new-chat-btn" @click="$emit('new-chat')" title="Nuevo chat">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
    </div>

    <!-- Lista -->
    <div v-else-if="conversations.length > 0" class="conversations">
      <button
        v-for="conv in conversations"
        :key="conv.id"
        :class="['conversation-item', { active: conv.id === activeConversationId }]"
        @click="$emit('select', conv)"
      >
        <img :src="conv.other_user.foto || '/default-avatar.png'" alt="Avatar" class="conv-avatar" />
        
        <div class="conv-info">
          <div class="conv-header">
            <span class="conv-name">{{ conv.other_user.nombre }} {{ conv.other_user.apellidos }}</span>
            <span class="conv-time">{{ conv.updated_at }}</span>
          </div>
          <div class="conv-preview">
            <span v-if="conv.last_message" class="preview-text">
              <span v-if="conv.last_message.is_mine">Tú: </span>
              {{ truncate(conv.last_message.contenido, 40) }}
            </span>
            <span v-else class="preview-empty">Iniciar conversación</span>
            
            <span v-if="conv.unread_count > 0" class="unread-badge">
              {{ conv.unread_count }}
            </span>
          </div>
        </div>
      </button>
    </div>

    <!-- Empty state -->
    <div v-else class="empty-state">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
      </svg>
      <p>No tienes conversaciones</p>
      <button class="start-chat-btn" @click="$emit('new-chat')">
        Iniciar chat
      </button>
    </div>

  </div>
</template>

<script setup>
defineProps({
  conversations: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  activeConversationId: {
    type: Number,
    default: null
  }
})

defineEmits(['select', 'new-chat'])

const truncate = (text, length) => {
  if (!text) return ''
  return text.length > length ? text.substring(0, length) + '...' : text
}
</script>

<style scoped>
.conversation-list {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: white;
  border-right: 1px solid #e4e6eb;
}

.list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  border-bottom: 1px solid #e4e6eb;
}

.list-header h2 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: #050505;
}

.new-chat-btn {
  background: #03837b;
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: white;
  transition: all 0.2s;
}

.new-chat-btn:hover {
  background: #033d3c;
  transform: scale(1.05);
}

.new-chat-btn svg {
  width: 20px;
  height: 20px;
}

.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem;
}

.spinner {
  border: 3px solid #f0f2f5;
  border-top: 3px solid #03837b;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.conversations {
  flex: 1;
  overflow-y: auto;
}

.conversation-item {
  width: 100%;
  display: flex;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: white;
  border: none;
  border-bottom: 1px solid #f0f2f5;
  cursor: pointer;
  text-align: left;
  transition: background 0.2s;
}

.conversation-item:hover {
  background: #f0f2f5;
}

.conversation-item.active {
  background: #e8f5f3;
}

.conv-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.conv-info {
  flex: 1;
  min-width: 0;
}

.conv-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.25rem;
}

.conv-name {
  font-weight: 600;
  font-size: 0.95rem;
  color: #050505;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.conv-time {
  font-size: 0.75rem;
  color: #65676b;
  flex-shrink: 0;
  margin-left: 0.5rem;
}

.conv-preview {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.preview-text {
  font-size: 0.85rem;
  color: #65676b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.preview-empty {
  font-size: 0.85rem;
  color: #65676b;
  font-style: italic;
}

.unread-badge {
  background: #03837b;
  color: white;
  font-size: 0.7rem;
  font-weight: 600;
  padding: 0.2rem 0.5rem;
  border-radius: 12px;
  min-width: 20px;
  text-align: center;
  flex-shrink: 0;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 2rem;
  text-align: center;
  color: #65676b;
}

.empty-state svg {
  width: 64px;
  height: 64px;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.empty-state p {
  margin: 0 0 1rem 0;
  font-size: 1rem;
}

.start-chat-btn {
  background: #03837b;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.start-chat-btn:hover {
  background: #033d3c;
}
</style>


