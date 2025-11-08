<!-- frontend/src/layouts/MainLayout.vue -->
<template>
  <div class="main-layout">
    
    <!-- Navbar superior -->
    <header class="main-navbar">
      <div class="navbar-container">
        
        <!-- Logo y nombre -->
        <div class="navbar-brand">
          <img src="../assets/Logo_RedUT.png" alt="RedUT" class="navbar-logo" />
          <span class="navbar-title">RedUT</span>
        </div>

        <!-- Buscador -->
        <div class="navbar-search">
          <input type="text" placeholder="Buscar en RedUT..." class="search-input" />
        </div>

        <!-- Iconos de navegación -->
        <nav class="navbar-icons">
          <RouterLink to="/dashboard" class="nav-icon" title="Inicio">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
            </svg>
          </RouterLink>
          
          <button class="nav-icon" title="Notificaciones">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
            </svg>
            <span v-if="notificationsCount" class="badge">{{ notificationsCount }}</span>
          </button>

          <!-- Menú de usuario -->
          <div class="user-menu" @click="toggleUserMenu">
            <img :src="user?.foto || '/default-avatar.png'" alt="Usuario" class="user-avatar" />
            <span class="user-name">{{ user?.nombre || 'Usuario' }}</span>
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

    <!-- Contenedor principal -->
    <div class="main-container">
      
      <!-- Sidebar izquierdo -->
      <aside class="sidebar-left">
        <nav class="sidebar-nav">
          <RouterLink to="/dashboard" class="sidebar-link">
            <span class="sidebar-icon">🏠</span>
            <span>Inicio</span>
          </RouterLink>
          <RouterLink to="/perfil" class="sidebar-link">
            <span class="sidebar-icon">👤</span>
            <span>Mi Perfil</span>
          </RouterLink>
          <RouterLink to="/amigos" class="sidebar-link">
            <span class="sidebar-icon">👥</span>
            <span>Amigos</span>
          </RouterLink>
          <RouterLink to="/grupos" class="sidebar-link">
            <span class="sidebar-icon">🎓</span>
            <span>Grupos</span>
          </RouterLink>
          <RouterLink to="/mensajes" class="sidebar-link">
            <span class="sidebar-icon">💬</span>
            <span>Mensajes</span>
          </RouterLink>
          <RouterLink to="/eventos" class="sidebar-link">
            <span class="sidebar-icon">📅</span>
            <span>Eventos</span>
          </RouterLink>
        </nav>

        <!-- Info del usuario -->
        <div class="sidebar-user-card">
          <img :src="user?.foto || '/default-avatar.png'" alt="Tu foto" class="user-card-avatar" />
          <h4>{{ user?.nombre }}</h4>
          <p class="user-card-email">{{ user?.email }}</p>
          <p class="user-card-career">{{ carreraName }}</p>
        </div>
      </aside>

      <!-- Contenido principal -->
      <main class="main-content">
        <RouterView />
      </main>

      <!-- Sidebar derecho (opcional) -->
      <aside class="sidebar-right">
        <div class="widget">
          <h3>Sugerencias</h3>
          <p>Conecta con más estudiantes de tu carrera</p>
        </div>
        
        <div class="widget">
          <h3>Próximos Eventos</h3>
          <p>No hay eventos próximos</p>
        </div>
      </aside>

    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { logout } from '../services/auth'
import { CARRERAS_MAP } from '../services/auth'

const router = useRouter()
const user = ref(null)
const showUserMenu = ref(false)
const notificationsCount = ref(0)

// Cargar datos del usuario
onMounted(() => {
  const userData = localStorage.getItem('user')
  if (userData) {
    user.value = JSON.parse(userData)
  }
})

// Computed properties
const isAdmin = computed(() => user.value?.rol_id === 1)

const carreraName = computed(() => {
  if (!user.value?.matricula) return ''
  const prefijo = `al${user.value.matricula.substring(0, 2)}`
  return CARRERAS_MAP[prefijo]?.nombre || ''
})

// Métodos
const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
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
})
</script>

<style scoped>
.main-layout {
  min-height: 100vh;
  background: #f0f2f5;
}

/* === NAVBAR === */
.main-navbar {
  background: white;
  border-bottom: 1px solid #e4e6eb;
  position: sticky;
  top: 0;
  z-index: 1000;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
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
  width: 40px;
  height: 40px;
}

.navbar-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #00b49d;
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
  border-color: #00b49d;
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
  color: #65676b;
  text-decoration: none;
}

.nav-icon:hover {
  background: #f0f2f5;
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
}

.user-menu:hover {
  background: #f0f2f5;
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
  color: #050505;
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
  color: #00b49d;
  font-weight: 600;
}

/* === MAIN CONTENT === */
.main-content {
  min-height: 80vh;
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

/* === RESPONSIVE === */
@media (max-width: 1200px) {
  .main-container {
    grid-template-columns: 80px 1fr;
  }

  .sidebar-right {
    display: none;
  }

  .sidebar-link span:not(.sidebar-icon) {
    display: none;
  }

  .sidebar-user-card {
    display: none;
  }
}

@media (max-width: 768px) {
  .navbar-search {
    display: none;
  }

  .user-name {
    display: none;
  }

  .main-container {
    grid-template-columns: 1fr;
  }

  .sidebar-left {
    display: none;
  }
}
</style>