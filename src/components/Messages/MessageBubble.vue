<!-- frontend/src/components/Messages/MessageBubble.vue -->
<template>
  <div :class="['message-bubble', { 'is-mine': message.is_mine }]">
    <div class="bubble-content">
      <p class="bubble-text">{{ message.contenido }}</p>
      <div class="bubble-footer">
        <span class="bubble-time">{{ message.created_at }}</span>
        <span v-if="message.is_mine" class="bubble-status">
          <svg v-if="message.leido" viewBox="0 0 16 15" fill="currentColor">
            <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.88a.32.32 0 0 1-.484.032l-.358-.325a.319.319 0 0 0-.484.032l-.378.48a.418.418 0 0 0 .036.54l1.32 1.267a.32.32 0 0 0 .484-.034l6.272-8.048a.366.366 0 0 0-.064-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.88a.32.32 0 0 1-.484.032L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z"/>
          </svg>
          <svg v-else viewBox="0 0 12 11" fill="currentColor">
            <path d="M11.1 2.9L9.8 1.7 4.5 7.1 1.4 4 0 5.4l4.5 4.5z"/>
          </svg>
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  message: {
    type: Object,
    required: true
  }
})
</script>

<style scoped>
.message-bubble {
  display: flex;
  margin-bottom: 0.5rem;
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

.message-bubble.is-mine {
  justify-content: flex-end;
}

.bubble-content {
  max-width: 65%;
  padding: 0.5rem 0.75rem;
  border-radius: 8px;
  word-wrap: break-word;
}

.message-bubble:not(.is-mine) .bubble-content {
  background: #f0f2f5;
  color: #050505;
  border-bottom-left-radius: 2px;
}

.message-bubble.is-mine .bubble-content {
  background: #03837b;
  color: white;
  border-bottom-right-radius: 2px;
}

.bubble-text {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.4;
  white-space: pre-wrap;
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

.bubble-status {
  display: flex;
  align-items: center;
}

.bubble-status svg {
  width: 14px;
  height: 14px;
  opacity: 0.8;
}

.message-bubble.is-mine .bubble-status svg {
  color: #d1f4f0;
}

@media (max-width: 768px) {
  .bubble-content {
    max-width: 80%;
  }
}
</style>


