<template>
  <div class="admin-layout">
    <AdminSidebar :is-collapsed="sidebarCollapsed" />
    <div class="admin-main" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
      <AdminHeader 
        @toggle-sidebar="sidebarCollapsed = !sidebarCollapsed" 
        :sidebar-collapsed="sidebarCollapsed"
      />
      <main class="admin-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import AdminSidebar from './AdminSidebar.vue';
import AdminHeader from './AdminHeader.vue';

const sidebarCollapsed = ref(false);
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background-color: #f8fafc;
}

.admin-main {
  flex: 1;
  margin-left: 260px;
  transition: margin-left 0.3s ease;
}

.admin-main.sidebar-collapsed {
  margin-left: 80px;
}

.admin-content {
  padding: 2rem;
  min-height: calc(100vh - 70px);
  margin-top: 70px;
}

@media (max-width: 768px) {
  .admin-main {
    margin-left: 0;
  }
  
  .admin-main.sidebar-collapsed {
    margin-left: 0;
  }
  
  .admin-content {
    padding: 1rem;
  }
}
</style>


