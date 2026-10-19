<template>
  <aside class="admin-sidebar" :class="{ collapsed: isCollapsed }">
    <div class="sidebar-header">
      <img v-if="!isCollapsed" src="@/assets/Logo_RedUT2.png" alt="RedUT Admin" class="logo" />
      <span class="app-name" v-if="!isCollapsed">RedUT Admin</span>
    </div>

    <nav class="sidebar-nav">
      <!-- ============================================== -->
      <!-- VISIBLE para todos los admins                  -->
      <!-- ============================================== -->

      <router-link to="/admin/dashboard" class="nav-item">
        <BarChart class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Dashboard</span>
      </router-link>

      <router-link to="/admin/users" class="nav-item">
        <Users class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">
          {{ isUniversidadAdmin ? 'Gestión de Estudiantes' : 'Estudiantes' }}
        </span>
      </router-link>

      <!-- ============================================== -->
      <!-- OCULTO para personal universitario             -->
      <!-- ============================================== -->

      <router-link v-if="!isUniversidadAdmin" to="/admin/posts" class="nav-item">
        <FileText class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Publicaciones</span>
      </router-link>

      <router-link v-if="!isUniversidadAdmin" to="/admin/comments" class="nav-item">
        <MessageSquare class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Comentarios</span>
      </router-link>

      <router-link v-if="!isUniversidadAdmin" to="/admin/global-chat" class="nav-item">
        <MessagesSquare class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Chat Universitario</span>
      </router-link>

      <router-link to="/admin/marketplace" class="nav-item">
        <ShoppingBag class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">{{ isUniversidadAdmin ? 'Permisos Marketplace' : 'Marketplace' }}</span>
      </router-link>

      <!-- ============================================== -->
      <!-- Reportes y Sanciones — visibles para todos     -->
      <!-- ============================================== -->

      <router-link to="/admin/reports" class="nav-item">
        <AlertTriangle class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Reportes</span>
      </router-link>

      <router-link to="/admin/sanctions" class="nav-item">
        <ShieldAlert class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Sanciones</span>
      </router-link>

      <!-- ============================================== -->
      <!-- Logs — OCULTO para personal universitario      -->
      <!-- ============================================== -->

      <router-link v-if="!isUniversidadAdmin" to="/admin/logs" class="nav-item">
        <ScrollText class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Logs del Sistema</span>
      </router-link>

      <!-- ============================================== -->
      <!-- SOLO SuperAdmin (rol_id = 1)                   -->
      <!-- ============================================== -->

      <div v-if="isSuperAdmin && !isCollapsed" class="nav-section-label">Administración</div>
      <div v-if="isSuperAdmin && isCollapsed" class="nav-divider"></div>

      <router-link v-if="isSuperAdmin" to="/admin/coordinators" class="nav-item">
        <UserCog class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Coordinadores</span>
      </router-link>

      <router-link v-if="isSuperAdmin" to="/admin/admins" class="nav-item">
        <Shield class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Administradores</span>
      </router-link>

      <router-link v-if="isSuperAdmin" to="/admin/stats" class="nav-item">
        <TrendingUp class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Estadísticas</span>
      </router-link>

      <router-link v-if="isSuperAdmin" to="/admin/feedback" class="nav-item">
        <Mail class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Buzón de Sugerencias</span>
      </router-link>

      <router-link v-if="isSuperAdmin" to="/admin/notifications" class="nav-item">
        <Bell class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Notificaciones</span>
      </router-link>

      <router-link v-if="isSuperAdmin" to="/admin/maintenance" class="nav-item">
        <Wrench class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Mantenimiento</span>
      </router-link>

      <router-link v-if="isSuperAdmin" to="/admin/security" class="nav-item">
        <Lock class="nav-icon w-5 h-5 inline-icon" />
        <span class="nav-text" v-if="!isCollapsed">Seguridad</span>
      </router-link>
    </nav>

    <!-- Badge de rol para personal universitario -->
    <div v-if="isUniversidadAdmin && !isCollapsed" class="universidad-badge">
      <span>🏛️ Personal UTC</span>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue';
import {
  BarChart, Users, FileText, MessageSquare, MessagesSquare,
  ShoppingBag, AlertTriangle, ShieldAlert, ScrollText,
  UserCog, Shield, TrendingUp, Mail, Bell, Wrench, Lock
} from 'lucide-vue-next';

defineProps({
  isCollapsed: {
    type: Boolean,
    default: false
  }
});

// Lee el usuario del localStorage
const currentUser = computed(() => {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}');
  } catch {
    return {};
  }
});

// SuperAdmin (rol_id === 1) — acceso total
const isSuperAdmin = computed(() => Number(currentUser.value.rol_id) === 1);

// Personal universitario: rol_id 2 + tipo_admin 'universidad'
// Solo ve: Dashboard, Gestión de Estudiantes, Reportes, Sanciones
const isUniversidadAdmin = computed(() => {
  const u = currentUser.value;
  return Number(u.rol_id) === 2 && u.tipo_admin === 'universidad';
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
  display: flex;
  flex-direction: column;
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
  flex-shrink: 0;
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
  flex: 1;
  overflow-y: auto;
}

.nav-section-label {
  padding: 0.75rem 1rem 0.25rem;
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: rgba(255, 255, 255, 0.35);
  font-weight: 600;
  margin-top: 0.5rem;
}

.nav-divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.1);
  margin: 0.75rem 1rem;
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
  flex-shrink: 0;
}

.nav-text {
  margin-left: 0.75rem;
  font-weight: 500;
  white-space: nowrap;
}

.universidad-badge {
  padding: 0.65rem 1rem;
  text-align: center;
  background: rgba(3, 131, 123, 0.15);
  border-top: 1px solid rgba(3, 131, 123, 0.3);
  font-size: 0.8rem;
  color: #7ecec9;
  font-weight: 500;
  flex-shrink: 0;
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
