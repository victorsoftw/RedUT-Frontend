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
          <img src="@/assets/Logo_RedUT2.png" alt="RedUT" class="navbar-logo" />
          <span class="navbar-title">RedUT <span style="font-size: 0.8rem; background: #e41e3f; padding: 2px 6px; border-radius: 8px;">Coordinador</span></span>
        </div>

        <!-- Buscador 
        <div class="navbar-search">
           <input type="text" class="search-input" placeholder="Buscar en RedUT..." />
        </div> -->
        <br><br>
        <div></div>
        <nav class="navbar-icons">
          <!-- Botón de Tema -->
          <button class="nav-icon" @click="toggleTheme" :title="getThemeTitle()">
            <!-- Icono Sol (para cuando está en Dark, al clickear cambia a Clean) -->
            <svg v-if="currentTheme === 'dark'" viewBox="0 0 24 24" fill="currentColor" style="width: 24px; height: 24px; color: #fff;">
              <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58a.996.996 0 00-1.41 0 .996.996 0 000 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37a.996.996 0 00-1.41 0 .996.996 0 000 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41l-1.06-1.06zm1.06-10.96a.996.996 0 000-1.41.996.996 0 00-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36a.996.996 0 000-1.41.996.996 0 00-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z"/>
            </svg>
            <!-- Icono Luna (para cuando está en Clean, al clickear cambia a Dark) -->
            <svg v-else viewBox="0 0 24 24" fill="currentColor" style="width: 24px; height: 24px; color: #fff;">
              <path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-3.03 0-5.5-2.47-5.5-5.5 0-1.82.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z"/>
            </svg>
          </button>
          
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
                <RouterLink to="/coordinador/perfil" class="dropdown-item" @click="showUserMenu = false">
                  <User class="menu-icon-inline" /> Mi Perfil
                </RouterLink>
                <div class="dropdown-divider"></div>
                <button @click="handleLogout" class="dropdown-item logout-btn">
                  <LogOut class="menu-icon-inline" /> Cerrar Sesión
                </button>
              </div>
            </transition>
          </div>
        </nav>
      </div>
    </header>

    <!-- Overlay oscuro para menús en móvil -->
    <div class="mobile-overlay" v-if="isMobileView && isLeftSidebarOpen" @click="closeAllSidebars"></div>

    <!-- Contenedor principal -->
    <div class="main-container">
      
      <!-- Sidebar izquierdo -->
      <aside class="sidebar-left" :class="{ 'open': isLeftSidebarOpen }">
        <div class="mobile-sidebar-header" v-if="isMobileView">
          <span>Menú Coordinador</span>
          <button @click="toggleLeftSidebar" class="close-sidebar-btn">✕</button>
        </div>
        <nav class="sidebar-nav">
          <RouterLink to="/coordinador/dashboard" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon"><LayoutDashboard class="lucide-icon" /></span>
            <span>Dashboard</span>
          </RouterLink>
          <RouterLink to="/coordinador/eventos" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon"><Calendar class="lucide-icon" /></span>
            <span>Gestión de Eventos</span>
          </RouterLink>
          <RouterLink to="/coordinador/noticias" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon"><Megaphone class="lucide-icon" /></span>
            <span>Noticias y Anuncios</span>
          </RouterLink>
          <RouterLink to="/coordinador/perfil" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon"><User class="lucide-icon" /></span>
            <span>Mi Perfil</span>
          </RouterLink>
        </nav>
      </aside>

      <!-- Contenido principal -->
      <main class="main-content">
        <slot />
      </main>

    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { logout } from '@/services/auth'
import { User, LogOut, LayoutDashboard, Calendar, Megaphone } from 'lucide-vue-next'

const router = useRouter()
const user = ref(null)
const showUserMenu = ref(false)
const isLeftSidebarOpen = ref(false)
const isMobileView = ref(false)
const _savedTheme = localStorage.getItem('theme') || 'clean'
const currentTheme = ref(_savedTheme === 'redut' ? 'clean' : _savedTheme)

const applyTheme = (theme) => {
  document.documentElement.setAttribute('data-theme', theme)
  localStorage.setItem('theme', theme)
  currentTheme.value = theme
}

const toggleTheme = () => {
  const newTheme = currentTheme.value === 'clean' ? 'dark' : 'clean'
  applyTheme(newTheme)
}

const getThemeTitle = () => {
  if (currentTheme.value === 'clean') return 'Cambiar a Tema Oscuro'
  return 'Cambiar a Tema Claro'
}

const checkMobileView = () => {
  isMobileView.value = window.innerWidth <= 1024
  if (!isMobileView.value) {
    isLeftSidebarOpen.value = false
  }
}

watch([isLeftSidebarOpen], ([left]) => {
  if (left) {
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
  
  // Inicializar tema
  applyTheme(currentTheme.value)
  
  checkMobileView()
  window.addEventListener('resize', checkMobileView)
})

// Computed properties
const userName = computed(() => {
  if (!user.value) return 'Coordinador'
  return user.value.nombre || 'Coordinador'
})

const userAvatar = computed(() => {
  if (!user.value?.foto) {
    const genero = user.value?.genero
    if (genero === 'masculino') return '/avatar-male.svg'
    if (genero === 'femenino') return '/avatar-female.svg'
    return '/avatar-default.svg'
  }
  if (user.value.foto.startsWith('http')) return user.value.foto
  return `${apiUrl}/media/file?path=${user.value.foto}`
})

// Métodos
const toggleUserMenu = () => { showUserMenu.value = !showUserMenu.value }
const toggleLeftSidebar = () => { isLeftSidebarOpen.value = !isLeftSidebarOpen.value }
const closeAllSidebars = () => { 
  if(isMobileView.value) {
    isLeftSidebarOpen.value = false; 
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
  background-color: var(--bg-layout);
}

/* === NAVBAR === */
.main-navbar {
  background: var(--navbar-bg);
  border-bottom: 1px solid rgba(0,0,0,0.1);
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
  border: 1px solid var(--border-color);
  border-radius: 20px;
  background: var(--bg-card);
  color: var(--text-main);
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
  color: var(--text-secondary);
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 0.5rem;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  min-width: 250px;
  overflow: hidden;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  color: var(--text-main);
  text-decoration: none;
  background: transparent;
  border: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s;
  font-size: 0.95rem;
}

.dropdown-item:hover {
  background: var(--hover-bg);
}

.menu-icon-inline {
  width: 18px;
  height: 18px;
  opacity: 0.8;
}

.dropdown-divider {
  height: 1px;
  background: var(--border-color);
  margin: 0.5rem 0;
}

.logout-btn {
  color: #e41e3f;
  font-weight: 600;
}

.nav-icon {
  background: transparent;
  border: none;
  color: white;
  padding: 0.5rem;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
  margin-right: 0.5rem;
}
.nav-icon:hover { background: rgba(255,255,255,0.1); }


/* === MAIN CONTAINER === */
.main-container {
  max-width: 1920px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 1rem;
  padding: 1rem;
  background-color: var(--bg-container);
}

/* === SIDEBAR LEFT === */
.sidebar-left {
  position: sticky;
  top: 70px;
  height: fit-content;
}

.sidebar-nav {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 0.5rem;
  margin-bottom: 1rem;
}

.sidebar-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 8px;
  color: var(--text-main);
  text-decoration: none;
  transition: background 0.2s;
  font-weight: 500;
}

.sidebar-link:hover,
.sidebar-link.router-link-active {
  background: var(--hover-bg);
}

.sidebar-icon {
  font-size: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.lucide-icon {
  width: 24px;
  height: 24px;
}

/* === MAIN CONTENT === */
.main-content {
  min-height: 80vh;
  min-width: 0;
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
  border-bottom: 1px solid var(--border-color);
  color: var(--text-main);
  margin-bottom: 1rem;
}

.close-sidebar-btn {
  background: transparent;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: var(--text-secondary);
}

/* === RESPONSIVE MODERNO === */
@media (max-width: 1024px) {
  .main-container {
    grid-template-columns: 1fr;
    padding: 1rem 0.5rem;
  }

  .navbar-container {
    flex-wrap: wrap;
    gap: 0.5rem;
    justify-content: space-between;
  }

  .navbar-brand {
    min-width: auto;
  }

  .navbar-logo {
    width: 40px;
    height: 40px;
  }

  .navbar-title {
    font-size: 1.2rem;
  }

  .navbar-search {
    display: block;
    order: 3;
    flex-basis: 100%;
    margin-top: 0.5rem;
    max-width: 100%;
  }

  .user-name {
    display: none;
  }

  .navbar-icons {
    gap: 0.2rem;
  }

  .nav-icon {
    width: 36px;
    height: 36px;
    padding: 0.4rem;
  }

  .nav-icon svg {
    width: 22px;
    height: 22px;
  }

  .user-avatar {
    width: 30px;
    height: 30px;
  }

  /* SIDEBARS MÓVILES (OFF-CANVAS) */
  .sidebar-left {
    position: fixed;
    top: 0;
    height: 100vh;
    background: var(--bg-card);
    z-index: 1020;
    transition: transform 0.3s ease;
    padding: 0 1rem;
    overflow-y: auto;
    width: 280px;
    left: 0;
    transform: translateX(-100%);
  }

  /* ESTADOS ABIERTOS */
  .sidebar-left.open {
    transform: translateX(0);
    box-shadow: 0 0 15px rgba(0,0,0,0.2);
  }

  /* Resetear links completos en caso de grid antiguo */
  .sidebar-link span:not(.sidebar-icon) {
    display: inline;
  }
}
</style>



