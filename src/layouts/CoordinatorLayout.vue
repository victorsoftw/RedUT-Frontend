<template>
  <div class="coordinator-layout">
    <!-- Sidebar / Menú Lateral -->
    <aside class="sidebar" :class="{ 'sidebar-open': isMobileMenuOpen }">
      <div class="sidebar-header">
        <div class="logo-container">
          <img src="@/assets/img/redut_logo.png" alt="RedUT Logo" class="logo-img" @error="handleImageError" />
          <h2 class="logo-text">Red<span>UT</span> <span class="badge-rol">Coordinador</span></h2>
        </div>
        <button class="mobile-close" @click="toggleMobileMenu">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <nav class="sidebar-nav">
        <router-link to="/coordinador/dashboard" class="nav-item" active-class="active">
          <i class="fas fa-chart-pie"></i>
          <span>Dashboard</span>
        </router-link>
        
        <router-link to="/coordinador/eventos" class="nav-item" active-class="active">
          <i class="fas fa-calendar-alt"></i>
          <span>Eventos</span>
        </router-link>
        
        <router-link to="/coordinador/noticias" class="nav-item" active-class="active">
          <i class="fas fa-bullhorn"></i>
          <span>Noticias y Anuncios</span>
        </router-link>

        <div class="nav-divider"></div>

        <router-link to="/coordinador/perfil" class="nav-item" active-class="active">
          <i class="fas fa-user-tie"></i>
          <span>Mi Perfil</span>
        </router-link>
      </nav>

      <div class="sidebar-footer">
        <div class="user-mini-profile" v-if="user">
          <div class="avatar-circle">
            <img v-if="user.foto" :src="getUserAvatar(user.foto)" alt="Avatar" class="avatar-img" @error="handleAvatarError" />
            <span v-else>{{ getInitials(user.nombre) }}</span>
          </div>
          <div class="user-info">
            <span class="user-name">{{ user.nombre }}</span>
            <span class="user-role">Coordinador</span>
          </div>
        </div>
        <button @click="handleLogout" class="btn-logout" :disabled="isLoggingOut">
          <i class="fas fa-sign-out-alt"></i>
          <span>{{ isLoggingOut ? 'Saliendo...' : 'Cerrar Sesión' }}</span>
        </button>
      </div>
    </aside>

    <!-- Área Principal -->
    <div class="main-content">
      <header class="topbar">
        <button class="mobile-toggle" @click="toggleMobileMenu">
          <i class="fas fa-bars"></i>
        </button>
        <div class="topbar-title">
          <h2>Panel de Coordinación</h2>
        </div>
        <div class="topbar-actions">
          <button class="notification-btn">
            <i class="fas fa-bell"></i>
            <span class="notification-badge">3</span>
          </button>
        </div>
      </header>

      <main class="page-content">
        <!-- Renderiza la vista hija -->
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>

    <!-- Overlay para menú móvil -->
    <div 
      class="mobile-overlay" 
      v-if="isMobileMenuOpen" 
      @click="toggleMobileMenu"
    ></div>
  </div>
</template>

<script>
import { logout } from '@/services/auth'

export default {
  name: 'CoordinatorLayout',
  data() {
    return {
      isMobileMenuOpen: false,
      isLoggingOut: false,
      user: null
    }
  },
  created() {
    // Obtener datos del usuario desde localStorage
    try {
      const userData = localStorage.getItem('user')
      if (userData) {
        this.user = JSON.parse(userData)
      }
    } catch (e) {
      console.error('Error al cargar datos del usuario', e)
    }
  },
  methods: {
    toggleMobileMenu() {
      this.isMobileMenuOpen = !this.isMobileMenuOpen
    },
    async handleLogout() {
      if (this.isLoggingOut) return
      this.isLoggingOut = true
      
      try {
        await logout()
      } catch (error) {
        console.error('Error en logout:', error)
      } finally {
        this.isLoggingOut = false
        this.$router.push('/login')
      }
    },
    getInitials(name) {
      if (!name) return 'CO'
      const parts = name.split(' ')
      if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      }
      return name.substring(0, 2).toUpperCase()
    },
    getUserAvatar(foto) {
      if (!foto) return ''
      // Verificar si es una URL absoluta (como las de Google OAuth)
      if (foto.startsWith('http://') || foto.startsWith('https://')) {
        return foto
      }
      // Construir URL completa
      const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
      return `${baseUrl}/storage/${foto}`
    },
    handleAvatarError(e) {
      e.target.style.display = 'none'
      e.target.parentElement.classList.add('fallback-active')
      e.target.parentElement.innerHTML = `<span>${this.getInitials(this.user?.nombre)}</span>`
    },
    handleImageError(e) {
      e.target.style.display = 'none'
    }
  }
}
</script>

<style scoped>
/* Variables Premium de RedUT para Coordinador (Tonos Oscuros/Dorado) */
.coordinator-layout {
  --coord-primary: #1F2937; /* Gris muy oscuro */
  --coord-secondary: #F59E0B; /* Ámbar/Dorado */
  --coord-bg: #111827; /* Fondo general ultra oscuro */
  --coord-surface: #1F2937; /* Superficies de tarjetas */
  --coord-border: #374151; /* Bordes suaves */
  --coord-text: #F9FAFB; /* Texto principal brillante */
  --coord-text-muted: #9CA3AF; /* Texto secundario apagado */
  --coord-hover: #374151; /* Color hover en menú */
  
  display: flex;
  min-height: 100vh;
  background-color: var(--coord-bg);
  color: var(--coord-text);
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}

/* Sidebar Estilo Dashboard Administrativo */
.sidebar {
  width: 260px;
  background-color: var(--coord-primary);
  border-right: 1px solid var(--coord-border);
  display: flex;
  flex-direction: column;
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  z-index: 50;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.sidebar-header {
  padding: 1.5rem;
  border-bottom: 1px solid var(--coord-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo-container {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.logo-img {
  height: 35px;
  width: auto;
  border-radius: 8px;
}

.logo-text {
  font-size: 1.5rem;
  font-weight: 800;
  color: white;
  margin: 0;
  letter-spacing: -0.5px;
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}

.logo-text span:first-child {
  color: #0ea5e9; /* Cyan RedUT original */
  display: inline;
}

.badge-rol {
  font-size: 0.65rem;
  background-color: var(--coord-secondary);
  color: #000;
  padding: 2px 6px;
  border-radius: 4px;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-top: 2px;
  align-self: flex-start;
}

.mobile-close {
  display: none;
  background: none;
  border: none;
  color: var(--coord-text-muted);
  font-size: 1.5rem;
  cursor: pointer;
}

.sidebar-nav {
  flex: 1;
  padding: 1.5rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  overflow-y: auto;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.85rem 1rem;
  border-radius: 8px;
  color: var(--coord-text-muted);
  text-decoration: none;
  font-weight: 500;
  transition: all 0.2s ease;
}

.nav-item i {
  font-size: 1.1rem;
  width: 20px;
  text-align: center;
}

.nav-item:hover {
  background-color: var(--coord-hover);
  color: white;
}

.nav-item.active {
  background-color: rgba(245, 158, 11, 0.1);
  color: var(--coord-secondary);
  border-left: 3px solid var(--coord-secondary);
}

.nav-divider {
  height: 1px;
  background-color: var(--coord-border);
  margin: 1rem 0;
}

.sidebar-footer {
  padding: 1.2rem;
  border-top: 1px solid var(--coord-border);
  background-color: rgba(0, 0, 0, 0.2);
}

.user-mini-profile {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
  padding: 0.5rem;
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.avatar-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--coord-secondary), #d97706);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  color: white;
  overflow: hidden;
  font-size: 0.85rem;
  border: 2px solid var(--coord-primary);
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-info {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 0.85rem;
  font-weight: 600;
  color: white;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 130px;
}

.user-role {
  font-size: 0.7rem;
  color: var(--coord-secondary);
}

.btn-logout {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem;
  border: 1px solid var(--coord-border);
  background-color: transparent;
  color: #ef4444; /* Rojo para salir */
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-logout:hover {
  background-color: rgba(239, 68, 68, 0.1);
  border-color: #ef4444;
}

.btn-logout:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Área de contenido principal */
.main-content {
  flex: 1;
  margin-left: 260px;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.topbar {
  height: 70px;
  background-color: var(--coord-primary);
  border-bottom: 1px solid var(--coord-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 2rem;
  position: sticky;
  top: 0;
  z-index: 40;
}

.mobile-toggle {
  display: none;
  background: none;
  border: none;
  color: white;
  font-size: 1.25rem;
  cursor: pointer;
}

.topbar-title h2 {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--coord-text-muted);
  margin: 0;
}

.topbar-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.notification-btn {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--coord-border);
  color: white;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  transition: background-color 0.2s;
}

.notification-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.notification-badge {
  position: absolute;
  top: -2px;
  right: -2px;
  background-color: #ef4444;
  color: white;
  font-size: 0.65rem;
  font-weight: bold;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.page-content {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
}

/* Transiciones de página */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

/* Responsive (Tabletas y Móviles) */
@media (max-width: 1024px) {
  .sidebar {
    transform: translateX(-100%);
  }

  .sidebar-open {
    transform: translateX(0);
  }

  .main-content {
    margin-left: 0;
  }

  .mobile-toggle, .mobile-close {
    display: block;
  }

  .topbar {
    padding: 0 1.5rem;
  }

  .page-content {
    padding: 1.5rem 1rem;
  }

  .mobile-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100vh;
    background-color: rgba(0, 0, 0, 0.6);
    z-index: 45;
    backdrop-filter: blur(3px);
  }
}
</style>
