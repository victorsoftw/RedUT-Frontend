<!-- frontend/src/components/Feed/ReactionPicker.vue -->
<template>
  <div class="reaction-picker-backdrop" @click="$emit('close')">
    <div class="reaction-picker" @click.stop>
      <div class="reactions-container">
        <button
          v-for="reaction in reactions"
          :key="reaction.emoji"
          class="reaction-btn"
          @click="handleReaction(reaction.emoji)"
          :title="reaction.name"
        >
          <span class="reaction-emoji">{{ reaction.emoji }}</span>
          <span class="reaction-name">{{ reaction.name }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
const reactions = [
  { emoji: '👍', name: 'Me gusta' },
  { emoji: '❤️', name: 'Me encanta' },
  { emoji: '😂', name: 'Me divierte' },
  { emoji: '😮', name: 'Me asombra' },
  { emoji: '😢', name: 'Me entristece' },
  { emoji: '😡', name: 'Me enoja' },
  { emoji: '👎', name: 'No me gusta' }
]

const emit = defineEmits(['react', 'close'])

const handleReaction = (emoji) => {
  emit('react', emoji)
  emit('close')
}
</script>

<style scoped>
.reaction-picker-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
  background: transparent;
}

.reaction-picker {
  position: fixed;
  bottom: 20%;
  left: 50%;
  transform: translateX(-50%);
  background: white;
  border-radius: 32px;
  padding: 0.75rem 1rem;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  z-index: 1000;
  animation: slideUp 0.25s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

.reactions-container {
  display: flex;
  gap: 0.5rem;
}

.reaction-btn {
  width: 56px;
  height: 56px;
  border: none;
  background: transparent;
  cursor: pointer;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  position: relative;
}

.reaction-btn:hover {
  background: #f0f2f5;
  transform: scale(1.4);
}

.reaction-emoji {
  font-size: 2rem;
}

.reaction-name {
  position: absolute;
  bottom: -28px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.85);
  color: white;
  padding: 0.3rem 0.6rem;
  border-radius: 6px;
  font-size: 0.75rem;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s;
}

.reaction-btn:hover .reaction-name {
  opacity: 1;
}

@media (max-width: 640px) {
  .reaction-picker {
    bottom: 15%;
    padding: 0.5rem 0.75rem;
  }
  
  .reaction-btn {
    width: 48px;
    height: 48px;
  }
  
  .reaction-emoji {
    font-size: 1.75rem;
  }
}
</style>


