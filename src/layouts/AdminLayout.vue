<!-- frontend/src/layouts/AdminLayout.vue -->
<template>
  <div class="main-layout" :class="{ 'mobile-open': isMobileView && isLeftSidebarOpen }">
    
    <!-- Navbar -->
    <header class="main-navbar">
      <div class="navbar-container">
        <!-- Logo y botón de menú (móvil) -->
        <div class="navbar-brand">
          <button class="mobile-menu-btn" @click="toggleLeftSidebar" v-show="isMobileView">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
            </svg>
          </button>
          
          <router-link to="/admin/dashboard" class="navbar-brand">
            <img src="@/assets/Logo_RedUT2.png" alt="RedUT Logo" class="navbar-logo" />
            <span class="navbar-title" v-if="!isMobileView">RedUT Admin</span>
          </router-link>
        </div>

        <div class="navbar-search" v-if="!isMobileView">
          <!-- Espacio vacío en admin, o buscador global futuro -->
        </div>

        <nav class="navbar-icons">
          <!-- Botón de Tema -->
          <button class="nav-icon" @click="toggleTheme" :title="getThemeTitle()">
            <!-- Icono Sol -->
            <svg v-if="currentTheme === 'dark'" viewBox="0 0 24 24" fill="currentColor" style="width: 24px; height: 24px; color: #fff;">
              <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58a.996.996 0 00-1.41 0 .996.996 0 000 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37a.996.996 0 00-1.41 0 .996.996 0 000 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41l-1.06-1.06zm1.06-10.96a.996.996 0 000-1.41.996.996 0 00-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36a.996.996 0 000-1.41.996.996 0 00-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z"/>
            </svg>
            <!-- Icono Luna -->
            <svg v-else viewBox="0 0 24 24" fill="currentColor" style="width: 24px; height: 24px; color: #fff;">
              <path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-3.03 0-5.5-2.47-5.5-5.5 0-1.82.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z"/>
            </svg>
          </button>
          
          <!-- Menú de usuario -->
          <div class="user-menu" @click="toggleUserMenu">
            <img :src="userAvatar" alt="Avatar" class="user-avatar" />
            <span class="user-name" v-if="!isMobileView">{{ userName }}</span>
            <svg class="dropdown-icon" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7 10l5 5 5-5z"/>
            </svg>

            <!-- Dropdown -->
            <transition name="dropdown">
              <div v-if="showUserMenu" class="dropdown-menu">
                <!-- <router-link to="/admin/profile" class="dropdown-item">Mi Perfil</router-link> -->
                <div class="dropdown-divider"></div>
                <button @click="handleLogout" class="dropdown-item logout-btn">
                  Cerrar Sesión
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
      
      <!-- Sidebar izquierdo (Navegación Admin) -->
      <aside class="sidebar-left" :class="{ 'open': isLeftSidebarOpen }">
        <div class="mobile-sidebar-header" v-if="isMobileView">
          <span>Menú Admin</span>
          <button @click="toggleLeftSidebar" class="close-sidebar-btn">✕</button>
        </div>
        
        <nav class="sidebar-nav">
          <RouterLink to="/admin/dashboard" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon">📊</span>
            <span>Dashboard</span>
          </RouterLink>
          <RouterLink to="/admin/users" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon">👥</span>
            <span>Estudiantes</span>
          </RouterLink>
          <RouterLink to="/admin/posts" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon">📝</span>
            <span>Publicaciones</span>
          </RouterLink>
          <RouterLink to="/admin/comments" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon">💬</span>
            <span>Comentarios</span>
          </RouterLink>
          <RouterLink to="/admin/global-chat" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon">🏛️</span>
            <span>Chat Universitario</span>
          </RouterLink>
          <RouterLink to="/admin/marketplace" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon">🛒</span>
            <span>Marketplace</span>
          </RouterLink>
          <RouterLink to="/admin/reports" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon">🚩</span>
            <span>Reportes</span>
          </RouterLink>
          <RouterLink to="/admin/sanctions" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon">⚖️</span>
            <span>Sanciones</span>
          </RouterLink>
          <RouterLink to="/admin/logs" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon">📋</span>
            <span>Logs del Sistema</span>
          </RouterLink>

          <!-- Menú exclusivo de Superadmin -->
          <template v-if="user && user.rol_id == 1">
            <div class="sidebar-divider"></div>
            <p class="sidebar-section-title">SUPERADMIN</p>
            <RouterLink to="/admin/coordinators" class="sidebar-link" @click="closeAllSidebars">
              <span class="sidebar-icon">🎓</span>
              <span>Coordinadores</span>
            </RouterLink>
            <RouterLink to="/admin/admins" class="sidebar-link" @click="closeAllSidebars">
              <span class="sidebar-icon">⚙️</span>
              <span>Administradores</span>
            </RouterLink>
            <RouterLink to="/admin/maintenance" class="sidebar-link" @click="closeAllSidebars">
              <span class="sidebar-icon">🛠️</span>
              <span>Mantenimiento</span>
            </RouterLink>
            <RouterLink to="/admin/security" class="sidebar-link" @click="closeAllSidebars">
              <span class="sidebar-icon">🔒</span>
              <span>Logs y Seguridad</span>
            </RouterLink>
            <RouterLink to="/admin/stats" class="sidebar-link" @click="closeAllSidebars">
              <span class="sidebar-icon">📈</span>
              <span>Estadísticas Avanzadas</span>
            </RouterLink>
            <RouterLink to="/admin/notifications" class="sidebar-link" @click="closeAllSidebars">
              <span class="sidebar-icon">📣</span>
              <span>Avisos Masivos</span>
            </RouterLink>
            <RouterLink to="/admin/feedback" class="sidebar-link" @click="closeAllSidebars">
              <span class="sidebar-icon">📬</span>
              <span>Buzón de Sugerencias</span>
            </RouterLink>
            <!-- <RouterLink to="/admin/profile" class="sidebar-link" @click="closeAllSidebars">
              <span class="sidebar-icon">👤</span>
              <span>Mi Perfil</span>
            </RouterLink> -->
          </template>
        </nav>
      </aside>

      <!-- Contenido principal -->
      <main class="main-content">
        <RouterView />
      </main>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { logout } from '@/services/auth'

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
  document.addEventListener('click', closeMenuOnClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', closeMenuOnClickOutside)
  window.removeEventListener('resize', checkMobileView)
})

// Computed properties
const userName = computed(() => {
  if (!user.value) return 'Administrador'
  return user.value.nombre || 'Administrador'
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
  text-decoration: none;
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
  color: #e4e6eb;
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
  display: block;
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
  background-color: var(--bg-layout);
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
}

.sidebar-divider {
  height: 1px;
  background: var(--border-color);
  margin: 1rem 0 0.5rem;
}

.sidebar-section-title {
  font-size: 0.75rem;
  font-weight: 800;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 0 0.75rem;
  margin: 0.5rem 0;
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

/* === ELEMENTOS MÓVILES === */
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

  .sidebar-left {
    position: fixed;
    top: 0;
    left: -280px;
    height: 100vh;
    width: 280px;
    background: var(--bg-card);
    z-index: 1020;
    transition: left 0.3s ease;
    overflow-y: auto;
    padding: 0;
    box-shadow: 2px 0 8px rgba(0,0,0,0.1);
  }

  .sidebar-left.open {
    left: 0;
  }
}
</style>



