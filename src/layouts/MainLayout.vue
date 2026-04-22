<!-- frontend/src/layouts/MainLayout.vue - CORREGIDO -->
<template>
  <div class="main-layout">
    
    <!-- Navbar superior -->
    <header class="main-navbar">
      <div class="navbar-container">
        
        <!-- Botón Menú Izquierdo (Móvil) -->
        <button class="mobile-menu-btn left-btn" @click="toggleLeftSidebar" v-show="isMobileView">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>
        </button>

        <!-- Logo y nombre -->
        <div class="navbar-brand">
          <img src="../assets/Logo_RedUT.png" alt="RedUT" class="navbar-logo" />
          <span class="navbar-title">RedUT</span>
        </div>

        <!-- Buscador -->
        <div class="navbar-search">
          <SearchBar />
        </div>

        <!-- Iconos de navegación -->
        <nav class="navbar-icons">
          <RouterLink to="/dashboard" class="nav-icon" title="Inicio">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
            </svg>
          </RouterLink>
          
          <NotificationDropdown />
          
          <!-- Menú de usuario -->
          <div class="user-menu" @click="toggleUserMenu">
            <img :src="userAvatar" alt="Usuario" class="user-avatar" />
            <span class="user-name">{{ userName }}</span>
            <svg class="dropdown-icon" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7 10l5 5 5-5z"/>
            </svg>
            
            <!-- Dropdown menu -->
            <transition name="dropdown">
              <div v-if="showUserMenu" class="dropdown-menu">
                <RouterLink to="/perfil" class="dropdown-item" @click="showUserMenu = false">
                  👤 Mi Perfil
                </RouterLink>
                <RouterLink to="/settings" class="dropdown-item" @click="showUserMenu = false">
                  ⚙️ Configuración
                </RouterLink>
                <div v-if="isAdmin" class="dropdown-divider"></div>
                <RouterLink v-if="isAdmin" to="/admin" class="dropdown-item" @click="showUserMenu = false">
                  🛡️ Panel Admin
                </RouterLink>
                <div class="dropdown-divider"></div>
                <button @click="handleLogout" class="dropdown-item logout-btn">
                  🚪 Cerrar Sesión
                </button>
              </div>
            </transition>
          </div>
        </nav>
      </div>
    </header>

    <!-- Botón Menú Derecho Flotante (Móvil) -->
    <button class="mobile-floating-btn" @click="toggleRightSidebar" v-show="isMobileView && !isRightSidebarOpen">
      <span>💡</span>
    </button>

    <!-- Overlay oscuro para menús en móvil -->
    <div class="mobile-overlay" v-if="isMobileView && (isLeftSidebarOpen || isRightSidebarOpen)" @click="closeAllSidebars"></div>

    <!-- Contenedor principal -->
    <div class="main-container">
      
      <!-- Sidebar izquierdo -->
      <aside class="sidebar-left" :class="{ 'open': isLeftSidebarOpen }">
        <div class="mobile-sidebar-header" v-if="isMobileView">
          <span>Menú RedUT</span>
          <button @click="toggleLeftSidebar" class="close-sidebar-btn">✕</button>
        </div>
        <nav class="sidebar-nav">
          <RouterLink to="/dashboard" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon">🏠</span>
            <span>Inicio</span>
          </RouterLink>
          <RouterLink to="/perfil" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon">👤</span>
            <span>Mi Perfil</span>
          </RouterLink>
          <RouterLink to="/amigos" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon">👥</span>
            <span>Amigos</span>
          </RouterLink>
          <RouterLink to="/mensajes" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon">💬</span>
            <span>Mensajes Privados</span>
          </RouterLink>
          <RouterLink to="/chat-global" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon">🌍</span>
            <span>Chat Global</span>
          </RouterLink>
          <RouterLink to="/mercado" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon">🛒</span>
            <span>Marketplace</span>
          </RouterLink>
          <RouterLink to="/eventos" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon">📅</span>
            <span>Noticias y Eventos</span>
          </RouterLink>
          <RouterLink to="/notificaciones" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon">🔔</span>
            <span>Notificaciones</span>
          </RouterLink>
        </nav>
      </aside>

      <!-- Contenido principal -->
      <main class="main-content">
        <RouterView />
      </main>

      <!-- Sidebar derecho -->
      <aside class="sidebar-right" :class="{ 'open': isRightSidebarOpen }">
        <div class="mobile-sidebar-header" v-if="isMobileView">
          <span>Sugerencias y Eventos</span>
          <button @click="toggleRightSidebar" class="close-sidebar-btn">✕</button>
        </div>
        <SuggestionsCard />
        
        <div class="widget">
           <h3>Próximos Eventos</h3>
           <p>No hay eventos próximos</p>
        </div>
      </aside>

    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import SearchBar from '@/components/Common/SearchBar.vue'
import NotificationDropdown from '@/components/Common/NotificationDropdown.vue'
import { logout } from '../services/auth'
import SuggestionsCard from '../components/Sidebar/SuggestionsCard.vue'

const router = useRouter()
const user = ref(null)
const showUserMenu = ref(false)
const notificationsCount = ref(0)
const isLeftSidebarOpen = ref(false)
const isRightSidebarOpen = ref(false)
const isMobileView = ref(false)

const checkMobileView = () => {
  isMobileView.value = window.innerWidth <= 1024
  if (!isMobileView.value) {
    isLeftSidebarOpen.value = false
    isRightSidebarOpen.value = false
  }
}

watch([isLeftSidebarOpen, isRightSidebarOpen], ([left, right]) => {
  if (left || right) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})

const apiUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'

// Cargar datos del usuario y checar pantalla
onMounted(() => {
  const userData = localStorage.getItem('user')
  if (userData) {
    user.value = JSON.parse(userData)
  }
  checkMobileView()
  window.addEventListener('resize', checkMobileView)
})

// Computed properties
const isAdmin = computed(() => user.value?.rol_id === 1)

const userName = computed(() => {
  if (!user.value) return 'Usuario'
  return user.value.nombre || 'Usuario'
})

const userAvatar = computed(() => {
  if (!user.value?.foto) return '/avatar-default.svg'
  return `${apiUrl}/storage/${user.value.foto}`
})

const carreraName = computed(() => {
  if (!user.value?.matricula) return ''
  
  // Extraer prefijo de matrícula (ej: al05 -> 05)
  const prefijo = user.value.matricula.substring(0, 4).toLowerCase()
  
  // Mapeo de carreras según tu base de datos
  const CARRERAS_MAP = {
    'al01': 'Administración',
    'al02': 'Agrobiotecnología',
    'al03': 'Mercadotecnia',
    'al04': 'Procesos Alimentarios',
    'al05': 'Desarrollo de Software',
    'al06': 'Acuicultura',
    'al07': 'Turismo',
    'al08': 'Gastronomía',
    'al09': 'Contaduria',
  }
  
  return CARRERAS_MAP[prefijo] || 'Sin carrera'
})

// Métodos
const toggleUserMenu = () => { showUserMenu.value = !showUserMenu.value }
const toggleLeftSidebar = () => { isLeftSidebarOpen.value = !isLeftSidebarOpen.value }
const toggleRightSidebar = () => { isRightSidebarOpen.value = !isRightSidebarOpen.value }
const closeAllSidebars = () => { 
  if(isMobileView.value) {
    isLeftSidebarOpen.value = false; 
    isRightSidebarOpen.value = false; 
  }
}

const handleLogout = async () => {
  try {
    await logout()
  } catch (err) {
    console.error('Error al cerrar sesión:', err)
  } finally {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    router.push('/login')
  }
}

// Cerrar menú al hacer clic fuera
const closeMenuOnClickOutside = (e) => {
  if (!e.target.closest('.user-menu')) {
    showUserMenu.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', closeMenuOnClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', closeMenuOnClickOutside)
  window.removeEventListener('resize', checkMobileView)
})
</script>

<style scoped>
.main-layout {
  min-height: 100vh;
  background: #f0f2f5;
}

/* === NAVBAR === */
.main-navbar {
  background: #033d3c;
  border-bottom: 1px solid #022a29;
  position: sticky;
  top: 0;
  z-index: 1000;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.navbar-container {
  max-width: 1920px;
  margin: 0 auto;
  padding: 0.5rem 1rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.navbar-brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 200px;
}

.navbar-logo {
  width: 60px;
  height: 60px;
}

.navbar-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: white;
}

.navbar-search {
  flex: 1;
  max-width: 600px;
}

.search-input {
  width: 100%;
  padding: 0.6rem 1rem;
  border: 1px solid #e4e6eb;
  border-radius: 20px;
  background: #f0f2f5;
  font-size: 0.95rem;
}

.search-input:focus {
  outline: none;
  background: white;
  border-color: #03837b;
}

.navbar-icons {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.nav-icon {
  position: relative;
  padding: 0.5rem;
  background: transparent;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: background 0.2s;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #e0f2f1;
  text-decoration: none;
}

.nav-icon:hover {
  background: rgba(255, 255, 255, 0.1);
}

.nav-icon svg {
  width: 24px;
  height: 24px;
}

.badge {
  position: absolute;
  top: 0;
  right: 0;
  background: #e41e3f;
  color: white;
  font-size: 0.7rem;
  padding: 0.1rem 0.4rem;
  border-radius: 10px;
  font-weight: 600;
}

.user-menu {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border-radius: 20px;
  cursor: pointer;
  transition: background 0.2s;
  color: white;
}

.user-menu:hover {
  background: rgba(255, 255, 255, 0.1);
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

.user-name {
  font-weight: 600;
  font-size: 0.9rem;
  color: white;
}

.dropdown-icon {
  width: 16px;
  height: 16px;
  color: #65676b;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 0.5rem;
  background: white;
  border: 1px solid #e4e6eb;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  min-width: 250px;
  overflow: hidden;
}

.dropdown-item {
  display: block;
  padding: 0.75rem 1rem;
  color: #050505;
  text-decoration: none;
  background: white;
  border: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s;
  font-size: 0.95rem;
}

.dropdown-item:hover {
  background: #f0f2f5;
}

.dropdown-divider {
  height: 1px;
  background: #e4e6eb;
  margin: 0.5rem 0;
}

.logout-btn {
  color: #e41e3f;
  font-weight: 600;
}

/* === MAIN CONTAINER === */
.main-container {
  max-width: 1920px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 280px 1fr 320px;
  gap: 1rem;
  padding: 1rem;
  background: rgb(0, 180, 156);
}

/* === SIDEBAR LEFT === */
.sidebar-left {
  position: sticky;
  top: 70px;
  height: fit-content;
}

.sidebar-nav {
  background: white;
  border-radius: 8px;
  padding: 0.5rem;
  margin-bottom: 1rem;
}

.sidebar-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 8px;
  color: #050505;
  text-decoration: none;
  transition: background 0.2s;
  font-weight: 500;
}

.sidebar-link:hover,
.sidebar-link.router-link-active {
  background: #f0f2f5;
}

.sidebar-icon {
  font-size: 1.5rem;
}

.sidebar-user-card {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  text-align: center;
}

.user-card-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 0.5rem;
}

.sidebar-user-card h4 {
  margin: 0.5rem 0;
  color: #050505;
}

.user-card-email {
  font-size: 0.85rem;
  color: #65676b;
  margin: 0.25rem 0;
}

.user-card-career {
  font-size: 0.8rem;
  color: #03837b;
  font-weight: 600;
}

/* === MAIN CONTENT === */
.main-content {
  min-height: 80vh;
  min-width: 0;
}

/* === SIDEBAR RIGHT === */
.sidebar-right {
  position: sticky;
  top: 70px;
  height: fit-content;
}

.widget {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
}

.widget h3 {
  font-size: 1.1rem;
  margin-bottom: 0.75rem;
  color: #050505;
}

.widget p {
  color: #65676b;
  font-size: 0.9rem;
}

/* === ANIMATIONS === */
.dropdown-enter-active, .dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from, .dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* === ELEMENTOS MÓVILES MÚLTIPLES === */
.mobile-menu-btn {
  background: transparent;
  border: none;
  color: white;
  width: 44px;
  height: 44px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  margin-right: 0.5rem;
}

.mobile-menu-btn svg { width: 28px; height: 28px; }

.mobile-floating-btn {
  position: fixed;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  background: #033d3c;
  color: white;
  border: 1px solid #00b49d;
  border-right: none;
  border-radius: 20px 0 0 20px;
  padding: 0.75rem 0.5rem 0.75rem 1rem;
  z-index: 999;
  cursor: pointer;
  box-shadow: -2px 0 5px rgba(0,0,0,0.2);
  font-size: 1.5rem;
}

.mobile-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1010;
}

.mobile-sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  font-weight: bold;
  font-size: 1.1rem;
  border-bottom: 1px solid #e4e6eb;
  color: #033d3c;
  margin-bottom: 1rem;
}

.close-sidebar-btn {
  background: transparent;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #65676b;
}

/* === RESPONSIVE MODERNO === */
@media (max-width: 1024px) {
  .main-container {
    grid-template-columns: 1fr;
    padding: 1rem 0.5rem;
  }

  .navbar-search {
    display: none;
  }

  .user-name {
    display: none;
  }

  /* SIDEBARS MÓVILES (OFF-CANVAS) */
  .sidebar-left, .sidebar-right {
    position: fixed;
    top: 0;
    height: 100vh;
    background: white;
    z-index: 1020;
    transition: transform 0.3s ease;
    padding: 0 1rem;
    overflow-y: auto;
    width: 280px;
  }

  .sidebar-left {
    left: 0;
    transform: translateX(-100%);
  }

  .sidebar-right {
    right: 0;
    transform: translateX(100%);
  }

  /* ESTADOS ABIERTOS */
  .sidebar-left.open, .sidebar-right.open {
    transform: translateX(0);
    box-shadow: 0 0 15px rgba(0,0,0,0.2);
  }

  /* Resetear links completos en caso de grid antiguo */
  .sidebar-link span:not(.sidebar-icon) {
    display: inline;
  }
}
</style>