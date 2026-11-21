<!-- frontend/src/layouts/MainLayout.vue - CORREGIDO -->
<template>
  <div class="main-layout">
    
    <!-- Navbar superior -->
    <header ref="navbarRef" class="main-navbar">
      <div class="navbar-container">
        
        <!-- Botón Menú Izquierdo (Móvil) -->
        <button class="mobile-menu-btn left-btn" @click="toggleLeftSidebar" v-show="isMobileView" aria-label="Abrir menú">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>
          <!-- Punto rojo fijo para que los estudiantes noten que el menú tiene más secciones -->
          <span class="menu-dot" aria-hidden="true"></span>
        </button>

        <!-- Logo y nombre -->
        <div class="navbar-brand">
          <img src="../assets/RU.png" alt="RedUT" class="navbar-logo" />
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
          
          <!-- Botón de Tema -->
          <button class="nav-icon" @click="toggleTheme" :title="getThemeTitle()">
            <!-- Icono Sol (para cuando está en Dark, al clickear cambia a Clean) -->
            <svg v-if="currentTheme === 'dark'" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58a.996.996 0 00-1.41 0 .996.996 0 000 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37a.996.996 0 00-1.41 0 .996.996 0 000 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41l-1.06-1.06zm1.06-10.96a.996.996 0 000-1.41.996.996 0 00-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36a.996.996 0 000-1.41.996.996 0 00-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z"/>
            </svg>
            <!-- Icono Luna (para cuando está en Clean, al clickear cambia a Dark) -->
            <svg v-else viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-3.03 0-5.5-2.47-5.5-5.5 0-1.82.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z"/>
            </svg>
          </button>
          
          <!-- Menú de usuario -->
          <div class="user-menu" @click="toggleUserMenu">
            <div class="avatar-wrapper">
              <img :src="userAvatar" alt="Usuario" class="user-avatar" />
            </div>
            <span class="user-name">{{ userName }}</span>
            <svg class="dropdown-icon" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7 10l5 5 5-5z"/>
            </svg>
            
            <!-- Dropdown menu -->
            <transition name="dropdown">
              <div v-if="showUserMenu" class="dropdown-menu" :style="userMenuStyle" @click.stop>
                <RouterLink to="/perfil" class="dropdown-item" @click="showUserMenu = false">
                  <User class="menu-icon-inline" /> Mi Perfil
                </RouterLink>
                <RouterLink to="/settings" class="dropdown-item" @click="showUserMenu = false">
                  <Settings class="menu-icon-inline" /> Configuración
                </RouterLink>
                <div v-if="isAdmin" class="dropdown-divider"></div>
                <RouterLink v-if="isAdmin" to="/admin" class="dropdown-item" @click="showUserMenu = false">
                  <Shield class="menu-icon-inline" /> Panel Admin
                </RouterLink>
                <div class="dropdown-divider"></div>
                <button @click="openFeedback" class="dropdown-item feedback-btn">
                  <Mail class="menu-icon-inline" /> Buzón de Quejas
                </button>
                <button @click="handleLogout" class="dropdown-item logout-btn">
                  <LogOut class="menu-icon-inline" /> Cerrar Sesión
                </button>
              </div>
            </transition>
          </div>
        </nav>
      </div>
    </header>

    <!-- Botón Menú Derecho Flotante (Móvil) -->
    <button class="mobile-floating-btn" @click="toggleRightSidebar" v-show="isMobileView && !isRightSidebarOpen">
      <Lightbulb class="w-6 h-6 text-white" />
      <span v-if="hasUnseenEvents" class="foco-badge"></span>
    </button>

    <!-- Overlay oscuro para menús en móvil -->
    <div class="mobile-overlay" v-if="isMobileView && (isLeftSidebarOpen || isRightSidebarOpen)" @click="closeAllSidebars"></div>

    <!-- Contenedor principal -->
    <div class="main-container">
      
      <!-- Sidebar izquierdo -->
      <aside class="sidebar-left" :class="{ 'open': isLeftSidebarOpen, 'collapsed': isLeftSidebarCollapsed }">
        <div class="mobile-sidebar-header" v-if="isMobileView">
          <span>Menú RedUT</span>
          <button @click="toggleLeftSidebar" class="close-sidebar-btn">✕</button>
        </div>
        <button @click="isLeftSidebarCollapsed = !isLeftSidebarCollapsed" class="collapse-btn" v-if="!isMobileView" title="Expandir/Contraer menú">
          <svg v-if="!isLeftSidebarCollapsed" viewBox="0 0 24 24" fill="currentColor"><path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6z"/></svg>
          <svg v-else viewBox="0 0 24 24" fill="currentColor"><path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z"/></svg>
        </button>
        <nav class="sidebar-nav">
          <RouterLink to="/dashboard" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon" style="position: relative;">
              <Home class="lucide-icon" />
              <span v-if="unread.dashboard" class="nav-badge"></span>
            </span>
            <span>Inicio</span>
          </RouterLink>
          <RouterLink to="/perfil" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon"><User class="lucide-icon" /></span>
            <span>Mi Perfil</span>
          </RouterLink>
          <RouterLink to="/amigos" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon"><Users class="lucide-icon" /></span>
            <span>Amigos</span>
          </RouterLink>
          <RouterLink to="/mensajes" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon" style="position: relative;">
              <MessageSquare class="lucide-icon" />
              <span v-if="unread.messages" class="nav-badge"></span>
            </span>
            <span>Mensajes Privados</span>
          </RouterLink>
          <RouterLink to="/chat-global" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon" style="position: relative;">
              <Building2 class="lucide-icon" />
              <span v-if="unread.globalChat" class="nav-badge"></span>
            </span>
            <span>Chat Universitario</span>
          </RouterLink>
          <RouterLink to="/mercado" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon" style="position: relative;">
              <ShoppingCart class="lucide-icon" />
              <span v-if="unread.marketplace" class="nav-badge"></span>
            </span>
            <span>Marketplace</span>
          </RouterLink>
          <RouterLink to="/mercado-ut" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon">
              <ShoppingBag class="lucide-icon" />
            </span>
            <span>Mercado UT</span>
          </RouterLink>
          <RouterLink to="/eventos" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon" style="position: relative;">
              <Calendar class="lucide-icon" />
              <span v-if="unread.events" class="nav-badge"></span>
            </span>
            <span>Noticias y Eventos</span>
          </RouterLink>
          <RouterLink to="/notificaciones" class="sidebar-link" @click="closeAllSidebars">
            <span class="sidebar-icon"><Bell class="lucide-icon" /></span>
            <span>Notificaciones</span>
          </RouterLink>
        </nav>
      </aside>

      <!-- Contenido principal -->
      <main class="main-content">
        <slot />
      </main>

      <!-- Sidebar derecho -->
      <aside class="sidebar-right" :class="{ 'open': isRightSidebarOpen }">
        <div class="mobile-sidebar-header" v-if="isMobileView">
          <span>Sugerencias y Eventos</span>
          <button @click="toggleRightSidebar" class="close-sidebar-btn">✕</button>
        </div>
        <SuggestionsCard />
        
        <div class="widget">
           <h3>Enterate</h3>
           <div v-if="upcomingEvents.length === 0" class="no-events">
             <p>No hay eventos próximos</p>
           </div>
           <div v-else class="upcoming-events-list">
             <div v-for="event in upcomingEvents" :key="event.id" class="upcoming-event-item" @click="router.push('/eventos')">
               <div class="upcoming-event-badge">
                 <Calendar v-if="event.type === 'event'" class="w-4 h-4" />
                 <Newspaper v-else class="w-4 h-4" />
               </div>
               <div class="upcoming-event-info">
                 <span class="upcoming-title">{{ event.title }}</span>
                 <span class="upcoming-date">{{ formatDateShort(event.event_date || event.created_at) }}</span>
               </div>
             </div>
           </div>
        </div>
      </aside>

    </div>

    <!-- Feedback Modal -->
    <FeedbackModal v-if="showFeedbackModal" @close="showFeedbackModal = false" />

    <!-- Bienvenida y novedades (una vez por versión) -->
    <NovedadesModal />

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import SearchBar from '@/components/Common/SearchBar.vue'
import NotificationDropdown from '@/components/Common/NotificationDropdown.vue'
import { logout } from '../services/auth'
import SuggestionsCard from '../components/Sidebar/SuggestionsCard.vue'
import FeedbackModal from '@/components/Common/FeedbackModal.vue'
import NovedadesModal from '@/components/Common/NovedadesModal.vue'
import { getNewsAndEvents } from '@/services/events'
import { useGlobalUnread } from '@/composables/useGlobalUnread'
import { 
  Home, User, Users, MessageSquare, Building2, ShoppingCart, ShoppingBag, Calendar, Bell,
  Settings, Shield, Mail, LogOut, Lightbulb, Newspaper 
} from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const user = ref(null)
const showUserMenu = ref(false)
const showFeedbackModal = ref(false)
const upcomingEvents = ref([])
const notificationsCount = ref(0)
const hasUnseenEvents = ref(false)
const isLeftSidebarOpen = ref(false)
const isRightSidebarOpen = ref(false)
const isMobileView = ref(false)
const _savedTheme = localStorage.getItem('theme') || 'clean'
const currentTheme = ref(_savedTheme === 'redut' ? 'clean' : _savedTheme)
const isLeftSidebarCollapsed = ref(false)

const { unreadState: unread, startPolling, stopPolling, markAsViewed } = useGlobalUnread()

// Watch routes to mark as viewed when entering a section
watch(() => route.path, (newPath) => {
  if (newPath === '/dashboard' || newPath === '/') markAsViewed('dashboard')
  else if (newPath === '/chat-global') markAsViewed('globalChat')
  else if (newPath === '/mensajes') markAsViewed('messages')
  else if (newPath === '/mercado') markAsViewed('marketplace')
  else if (newPath === '/eventos') markAsViewed('events')
})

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
const updateUserData = () => {
  const userData = localStorage.getItem('user')
  if (userData) {
    user.value = JSON.parse(userData)
  }
}

// Altura real de la barra superior → variable CSS --navbar-h.
// En celular la barra ocupa 2 renglones (logo/iconos + buscador), así que su
// altura cambia; los chats la usan para que la caja de escribir quepa en pantalla.
const navbarRef = ref(null)
let navbarObserver = null
const publicarAlturaNavbar = () => {
  const h = navbarRef.value?.offsetHeight
  if (h) document.documentElement.style.setProperty('--navbar-h', `${h}px`)
}
onMounted(() => {
  publicarAlturaNavbar()
  if (typeof ResizeObserver !== 'undefined' && navbarRef.value) {
    navbarObserver = new ResizeObserver(publicarAlturaNavbar)
    navbarObserver.observe(navbarRef.value)
  }
})
onUnmounted(() => navbarObserver?.disconnect())

onMounted(async () => {
  updateUserData()
  
  // Inicializar tema
  applyTheme(currentTheme.value)
  
  checkMobileView()
  window.addEventListener('resize', checkMobileView)
  window.addEventListener('profile-updated', updateUserData)

  startPolling()

  if (route.path === '/dashboard' || route.path === '/') markAsViewed('dashboard')
  else if (route.path === '/chat-global') markAsViewed('globalChat')
  else if (route.path === '/mensajes') markAsViewed('messages')
  else if (route.path === '/mercado') markAsViewed('marketplace')
  else if (route.path === '/eventos') markAsViewed('events')

  try {
    const events = await getNewsAndEvents()
    upcomingEvents.value = events.slice(0, 3)

    const lastViewed = localStorage.getItem('last_events_viewed')
    if (events.length > 0) {
      // Usar la fecha del evento más reciente (el primero)
      const latestEventDate = new Date(events[0].created_at || events[0].event_date).getTime()
      if (!lastViewed || latestEventDate > parseInt(lastViewed)) {
        hasUnseenEvents.value = true
      }
    }
  } catch (e) {
    console.error(e)
  }
})

const formatDateShort = (dateStr) => {
  if(!dateStr) return ''
  return new Intl.DateTimeFormat('es-MX', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(dateStr))
}

onUnmounted(() => {
  window.removeEventListener('resize', checkMobileView)
  window.removeEventListener('profile-updated', updateUserData)
})

// Computed properties
const isAdmin = computed(() => user.value?.rol_id === 1)

const userName = computed(() => {
  if (!user.value) return 'Usuario'
  return user.value.nombre || 'Usuario'
})

const userAvatar = computed(() => {
  if (!user.value?.foto) {
    const genero = user.value?.genero
    if (genero === 'masculino') return '/avatar-male.svg'
    if (genero === 'femenino') return '/avatar-female.svg'
    return '/avatar-default.svg'
  }
  if (user.value.foto.startsWith('http')) return user.value.foto
  
  const apiUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
  return `${apiUrl}/media/file?path=${user.value.foto}`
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
// En móvil el avatar queda cerca del borde izquierdo: el menú se coloca
// según la posición del avatar para que nunca se salga de la pantalla.
const userMenuStyle = ref({})
const toggleUserMenu = (event) => {
  showUserMenu.value = !showUserMenu.value
  if (!showUserMenu.value || !isMobileView.value) {
    userMenuStyle.value = {}
    return
  }
  const rect = event.currentTarget.getBoundingClientRect()
  const margin = 12
  const width = Math.min(250, window.innerWidth - margin * 2)
  const left = Math.min(Math.max(margin, rect.right - width), window.innerWidth - width - margin)
  userMenuStyle.value = {
    position: 'fixed',
    top: `${rect.bottom + 8}px`,
    left: `${left}px`,
    right: 'auto',
    width: `${width}px`,
    minWidth: '0',
    marginTop: '0'
  }
}
const toggleLeftSidebar = () => { isLeftSidebarOpen.value = !isLeftSidebarOpen.value }
const toggleRightSidebar = () => { 
  isRightSidebarOpen.value = !isRightSidebarOpen.value
  if (isRightSidebarOpen.value) {
    hasUnseenEvents.value = false
    localStorage.setItem('last_events_viewed', Date.now().toString())
  }
}
const closeAllSidebars = () => { 
  if(isMobileView.value) {
    isLeftSidebarOpen.value = false; 
    isRightSidebarOpen.value = false; 
  }
}

const handleLogout = async () => {
  const confirmed = window.confirm('¿Estás seguro de que quieres cerrar sesión?')
  if (!confirmed) return
  stopPolling() // dejar de consultar avisos antes de cerrar la sesión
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

const openFeedback = () => {
  showUserMenu.value = false
  showFeedbackModal.value = true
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
  stopPolling()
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
  border-radius: 50px;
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
  background: var(--bg-layout);
  color: var(--text-main);
  font-size: 0.95rem;
}

.search-input:focus {
  outline: none;
  background: var(--bg-card);
  border-color: var(--primary-color);
}

.search-input::placeholder {
  color: var(--text-secondary);
  opacity: 0.8;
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
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-wrapper {
  position: relative;
  display: flex;
}

.online-indicator {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 10px;
  height: 10px;
  background-color: #10B981;
  border: 2px solid white;
  border-radius: 50%;
  z-index: 2;
}

[data-theme='dark'] .online-indicator {
  border-color: #1E293B;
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
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: 0 4px 12px var(--shadow-color);
  min-width: 250px;
  overflow: hidden;
  z-index: 1000;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  color: var(--text-main);
  text-decoration: none;
  background: var(--bg-card);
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

.feedback-btn {
  color: var(--primary-color);
  font-weight: 600;
}

/* === MAIN CONTAINER === */
.main-container {
  max-width: 1920px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: auto 1fr 280px; /* Reducido el sidebar derecho un poco */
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
  transition: width 0.3s ease;
}

.collapse-btn {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  color: var(--text-main);
  border-radius: 50%;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  margin-bottom: 0.5rem;
  margin-left: auto;
  transition: all 0.2s;
}

.collapse-btn:hover {
  background: var(--hover-bg);
}

.collapse-btn svg {
  width: 20px;
  height: 20px;
}

.sidebar-left.collapsed .sidebar-nav span:not(.sidebar-icon) {
  display: none;
}

.sidebar-left.collapsed .collapse-btn {
  margin: 0 auto 0.5rem auto;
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

.sidebar-user-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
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
  color: var(--text-main);
}

.user-card-email {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0.25rem 0;
}

.user-card-career {
  font-size: 0.8rem;
  color: var(--primary-color);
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
  height: calc(100vh - 70px);
  overflow-y: auto;
}

.sidebar-right::-webkit-scrollbar {
  width: 4px;
}

.sidebar-right::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar-right::-webkit-scrollbar-thumb {
  background: rgba(0,0,0,0.1);
  border-radius: 4px;
}

[data-theme='dark'] .sidebar-right::-webkit-scrollbar-thumb {
  background: rgba(255,255,255,0.1);
}

.widget {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 1rem;
  margin-bottom: 1rem;
}

.widget h3 {
  font-size: 1.1rem;
  margin-bottom: 0.75rem;
  color: var(--text-main);
}

.widget p {
  color: var(--text-secondary);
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

/* Punto rojo del menú: siempre visible, con un pulso suave para llamar la atención */
.mobile-menu-btn { position: relative; }

.menu-dot {
  position: absolute;
  top: 7px;
  right: 5px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--danger-color, #e41e3f);
  border: 2px solid var(--navbar-bg, #033d3c);
  pointer-events: none;
  animation: menu-dot-pulse 1.8s ease-out infinite;
}

@keyframes menu-dot-pulse {
  0%   { box-shadow: 0 0 0 0 rgba(228, 30, 63, 0.75); }
  70%  { box-shadow: 0 0 0 8px rgba(228, 30, 63, 0); }
  100% { box-shadow: 0 0 0 0 rgba(228, 30, 63, 0); }
}

@media (prefers-reduced-motion: reduce) {
  .menu-dot { animation: none; }
}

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

.foco-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 12px;
  height: 12px;
  background-color: #e41e3f;
  border-radius: 50%;
  border: 2px solid #033d3c;
  animation: pulse-badge 2s infinite;
}

.nav-badge {
  position: absolute;
  top: 0;
  right: -5px;
  width: 10px;
  height: 10px;
  background-color: #e41e3f;
  border-radius: 50%;
  border: 2px solid var(--bg-card);
  animation: pulse-badge 2s infinite;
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
  .sidebar-left, .sidebar-right {
    position: fixed;
    top: 0;
    height: 100vh;
    background: var(--bg-card);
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
.no-events p {
  color: var(--text-secondary);
  font-size: 0.9rem;
  margin: 0;
}

.upcoming-events-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.upcoming-event-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
}

.upcoming-event-item:hover {
  background: var(--hover-bg);
}

.upcoming-event-badge {
  font-size: 1.2rem;
}

.upcoming-event-info {
  display: flex;
  flex-direction: column;
}

.upcoming-title {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-main);
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.upcoming-date {
  font-size: 0.75rem;
  color: var(--text-secondary);
}
</style>


