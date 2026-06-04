<!-- frontend/src/views/FriendsView.vue -->
<template>
  <div class="friends-view">
    
    <!-- Header -->
    <div class="page-header">
      <h1 class="page-title">Amigos</h1>
      <p class="page-description">
        Gestiona tus amistades. Se vuelven amigos automáticamente cuando se siguen mutuamente.
      </p>
    </div>

    <!-- Tabs -->
    <div class="tabs-container">
      <button 
        class="tab"
        :class="{ active: activeTab === 'friends' }"
        @click="activeTab = 'friends'"
      >
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
        </svg>
        Amigos
      </button>
      
      <button 
        class="tab"
        :class="{ active: activeTab === 'suggestions' }"
        @click="activeTab = 'suggestions'"
      >
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
        </svg>
        Sugerencias
      </button>
      
      <button 
        class="tab"
        :class="{ active: activeTab === 'blocked' }"
        @click="activeTab = 'blocked'"
      >
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/>
        </svg>
        Bloqueados
      </button>
    </div>

    <!-- Content -->
    <div class="content-container">
      
      <!-- Tab: Amigos -->
      <div v-if="activeTab === 'friends'" class="tab-content">
        <FriendsList />
      </div>

      <!-- Tab: Sugerencias -->
      <div v-if="activeTab === 'suggestions'" class="tab-content">
        <FriendSuggestions />
      </div>

      <!-- Tab: Bloqueados -->
      <div v-if="activeTab === 'blocked'" class="tab-content">
        <BlockedUsers />
      </div>

    </div>

  </div>
</template>

<script setup>
import { ref } from 'vue'
import FriendsList from '../components/Friends/FriendsList.vue'
import FriendSuggestions from '../components/Friends/FriendSuggestions.vue'
import BlockedUsers from '../components/Friends/BlockedUsers.vue'

const activeTab = ref('friends')
</script>

<style scoped>
.friends-view {
  width: 100%;
  margin: 0 auto;
  padding: 1rem 0;
  background: transparent;
}

.page-header {
  margin-bottom: 2rem;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0 0 0.5rem 0;
}

.page-description {
  font-size: 0.95rem;
  color: var(--text-secondary);
  margin: 0;
  max-width: 600px;
}

.tabs-container {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
  background: var(--bg-card);
  padding: 0.5rem;
  border-radius: 8px;
  box-shadow: 0 1px 3px var(--shadow-color);
  border: 1px solid var(--border-color);
  overflow-x: auto;
}

.tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s;
  white-space: nowrap;
}

.tab svg {
  width: 20px;
  height: 20px;
}

.tab:hover {
  background: var(--hover-bg);
  color: var(--text-main);
}

.tab.active {
  background: #03837b;
  color: white;
}

.content-container {
  animation: fadeIn 0.3s;
}

.tab-content {
  animation: slideIn 0.3s;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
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

@media (max-width: 768px) {
  .friends-view {
    padding: 1.5rem 1rem;
  }

  .page-title {
    font-size: 1.5rem;
  }

  .tabs-container {
    gap: 0.25rem;
  }

  .tab {
    padding: 0.75rem 1rem;
    font-size: 0.85rem;
  }
}
</style>


