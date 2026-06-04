<template>
  <header class="admin-header">
    <div class="header-left">
      <button @click="$emit('toggle-sidebar')" class="sidebar-toggle">
        <span v-if="sidebarCollapsed">→</span>
        <span v-else>←</span>
      </button>
      <h1 class="page-title">{{ currentRouteName }}</h1>
    </div>
    
    <div class="header-right">
      <div class="user-menu">
        <span class="user-name">{{ user?.nombre }}</span>
        <div class="user-avatar">
          <img v-if="user?.foto" :src="user.foto" :alt="user.nombre" />
          <span v-else>{{ userInitials }}</span>
        </div>
        <div class="dropdown-menu">
          <router-link to="/admin/profile" class="dropdown-item">Mi Perfil</router-link>
          <router-link to="/" class="dropdown-item">Ir al Sitio</router-link>
          <button @click="logout" class="dropdown-item logout">Cerrar Sesión</button>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';

defineProps({
  sidebarCollapsed: {
    type: Boolean,
    default: false
  }
});

defineEmits(['toggle-sidebar']);

const router = useRouter();
const route = useRoute();

// En una implementación real, esto vendría de tu store de autenticación
const user = ref({
  nombre: 'Administrador',
  foto: null
});

const userInitials = computed(() => {
  return user.value.nombre
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase();
});

const currentRouteName = computed(() => {
  const routeNames = {
    'admin-dashboard': 'Dashboard',
    'admin-users': 'Gestión de Usuarios',
    'admin-user-edit': 'Editar Usuario',
    'admin-posts': 'Publicaciones',
    'admin-reports': 'Reportes',
    'admin-careers': 'Carreras',
    'admin-settings': 'Configuración'
  };
  return routeNames[route.name] || 'Administración';
});

const logout = async () => {
  // Aquí iría la lógica de logout
  localStorage.removeItem('access_token');
  localStorage.removeItem('user');
  router.push('/');
};
</script>

<style scoped>
.admin-header {
  position: fixed;
  top: 0;
  right: 0;
  left: 260px;
  height: 70px;
  background: white;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 2rem;
  z-index: 999;
  transition: left 0.3s ease;
}

.admin-header.sidebar-collapsed {
  left: 80px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.sidebar-toggle {
  background: none;
  border: none;
  font-size: 1.25rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 6px;
  transition: background-color 0.3s;
}

.sidebar-toggle:hover {
  background: #f1f5f9;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-menu {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 8px;
  transition: background-color 0.3s;
}

.user-menu:hover {
  background: #f1f5f9;
}

.user-menu:hover .dropdown-menu {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.user-name {
  font-weight: 500;
  color: #475569;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #03837b;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  overflow: hidden;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  min-width: 200px;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-10px);
  transition: all 0.3s;
  z-index: 1000;
}

.dropdown-item {
  display: block;
  padding: 0.75rem 1rem;
  color: #475569;
  text-decoration: none;
  transition: background-color 0.3s;
  border: none;
  background: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
}

.dropdown-item:hover {
  background: #f8fafc;
  color: #03837b;
}

.dropdown-item.logout {
  color: #ef4444;
  border-top: 1px solid #e2e8f0;
}

.dropdown-item.logout:hover {
  background: #fef2f2;
  color: #dc2626;
}

@media (max-width: 768px) {
  .admin-header {
    left: 0;
    padding: 0 1rem;
  }
  
  .user-name {
    display: none;
  }
  
  .page-title {
    font-size: 1.25rem;
  }
}
</style>


