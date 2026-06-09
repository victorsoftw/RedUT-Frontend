<template>
  <aside class="admin-sidebar" :class="{ collapsed: isCollapsed }">
    <div class="sidebar-header">
      <img v-if="!isCollapsed" src="@/assets/Logo_RedUT2.png" alt="RedUT Admin" class="logo" />
      <span class="app-name" v-if="!isCollapsed">RedUT Admin</span>
    </div>
    
    <nav class="sidebar-nav">
      <router-link to="/admin/dashboard" class="nav-item">
        <BarChart class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Dashboard</span>
      </router-link>
      
      <router-link to="/admin/users" class="nav-item">
        <Users class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Usuarios</span>
      </router-link>
      
      <router-link to="/admin/posts" class="nav-item">
        <FileText class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Publicaciones</span>
      </router-link>
      
      <router-link to="/admin/reports" class="nav-item">
        <AlertTriangle class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Reportes</span>
      </router-link>
      
      <router-link to="/admin/careers" class="nav-item">
        <GraduationCap class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Carreras</span>
      </router-link>
      
      <router-link v-if="isSuperAdmin" to="/admin/feedback" class="nav-item">
        <Mail class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Buzón de Sugerencias</span>
      </router-link>

      <router-link to="/admin/settings" class="nav-item">
        <Settings class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Configuración</span>
      </router-link>
    </nav>
  </aside>
</template>

<script setup>
import { computed } from 'vue';
import { BarChart, Users, FileText, AlertTriangle, GraduationCap, Mail, Settings } from 'lucide-vue-next';

defineProps({
  isCollapsed: {
    type: Boolean,
    default: false
  }
});

const isSuperAdmin = computed(() => {
  const userStr = localStorage.getItem('user');
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      return Number(user.rol_id) === 1; // 1 is superadmin
    } catch (e) {
      return false;
    }
  }
  return false;
});
</script>

<style scoped>
.admin-sidebar {
  width: 260px;
  background: linear-gradient(180deg, #0a4d3f 0%, #073529 100%);
  color: white;
  position: fixed;
  height: 100vh;
  left: 0;
  top: 0;
  transition: width 0.3s ease;
  z-index: 1000;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
}

.admin-sidebar.collapsed {
  width: 80px;
}

.sidebar-header {
  padding: 1.5rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.logo {
  width: 40px;
  height: 40px;
  object-fit: contain;
}

.app-name {
  font-weight: 700;
  font-size: 1.1rem;
  color: #03837b;
}

.sidebar-nav {
  padding: 1rem 0;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  color: #c8e6d9;
  text-decoration: none;
  transition: all 0.3s;
  border-left: 3px solid transparent;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.05);
  color: white;
  border-left-color: #03837b;
}

.nav-item.router-link-active {
  background: rgba(0, 180, 157, 0.1);
  color: #03837b;
  border-left-color: #03837b;
}

.nav-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-text {
  margin-left: 0.75rem;
  font-weight: 500;
  white-space: nowrap;
}

@media (max-width: 768px) {
  .admin-sidebar {
    width: 100%;
    height: auto;
    position: relative;
  }
  
  .admin-sidebar.collapsed {
    width: 100%;
  }
}

.w-5 { width: 1.25rem; }
.h-5 { height: 1.25rem; }
.inline-icon { display: inline-block; vertical-align: middle; margin-top: -2px; margin-right: 4px; }
</style>


