<!-- frontend/src/layouts/CoordinatorLayout.vue -->
<template>
  <div class="admin-layout" :class="{ 'sidebar-open': isMobileView && isLeftSidebarOpen }">

    <!-- ── Top Navigation ─────────────────────────────────────── -->
    <header class="top-nav">
      <div class="top-nav-inner">
        <div class="brand-group">
          <button v-if="isMobileView" class="icon-btn menu-toggle" @click="toggleLeftSidebar" aria-label="Menú">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
          <router-link to="/coordinador/dashboard" class="brand-link">
            <img src="@/assets/Logo_RedUT2.png" alt="RedUT" class="brand-logo" />
            <span class="brand-name">RedUT <span class="brand-tag">Coordinador</span></span>
          </router-link>
        </div>

        <nav class="nav-right">
          <!-- Theme toggle -->
          <button class="icon-btn" @click="toggleTheme" :title="currentTheme === 'dark' ? 'Modo claro' : 'Modo oscuro'">
            <svg v-if="currentTheme === 'dark'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="5"/>
              <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
              <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
            </svg>
            <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
          </button>

          <!-- User menu -->
          <div class="user-pill" @click="toggleUserMenu">
            <img :src="userAvatar" alt="Avatar" class="user-avatar" />
            <span class="user-name-text" v-if="!isMobileView">{{ userName }}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="6 9 12 15 18 9"/>
            </svg>

            <transition name="dropdown-fade">
              <div v-if="showUserMenu" class="user-dropdown" @click.stop>
                <div class="dropdown-header">
                  <span class="dropdown-username">{{ userName }}</span>
                  <span class="dropdown-role">Coordinador</span>
                </div>
                <div class="dropdown-divider"></div>
                <router-link to="/coordinador/perfil" class="dropdown-item" @click="showUserMenu = false">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                  Mi Perfil
                </router-link>
                <div class="dropdown-divider"></div>
                <button @click="handleLogout" class="dropdown-item logout-item">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                    <polyline points="16 17 21 12 16 7"/>
                    <line x1="21" y1="12" x2="9" y2="12"/>
                  </svg>
                  Cerrar sesión
                </button>
              </div>
            </transition>
          </div>
        </nav>
      </div>
    </header>

    <!-- Mobile overlay -->
    <div v-if="isMobileView && isLeftSidebarOpen" class="mobile-overlay" @click="closeAllSidebars"></div>

    <!-- ── Page body ─────────────────────────────────────────── -->
    <div class="page-body">

      <!-- Left sidebar -->
      <aside class="sidebar" :class="{ open: isLeftSidebarOpen }">
        <div v-if="isMobileView" class="sidebar-mobile-header">
          <span>Menú Coordinador</span>
          <button class="icon-btn" @click="toggleLeftSidebar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <nav class="sidebar-nav">
          <p class="nav-group-label">Panel</p>

          <RouterLink to="/coordinador/dashboard" class="nav-item" @click="closeAllSidebars">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="1"/>
              <rect x="14" y="3" width="7" height="7" rx="1"/>
              <rect x="14" y="14" width="7" height="7" rx="1"/>
              <rect x="3" y="14" width="7" height="7" rx="1"/>
            </svg>
            <span>Dashboard</span>
          </RouterLink>

          <RouterLink to="/coordinador/eventos" class="nav-item" @click="closeAllSidebars">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            <span>Gestión de Eventos</span>
          </RouterLink>

          <RouterLink to="/coordinador/noticias" class="nav-item" @click="closeAllSidebars">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
            </svg>
            <span>Noticias y Anuncios</span>
          </RouterLink>

          <div class="nav-divider"></div>
          <p class="nav-group-label">Cuenta</p>

          <RouterLink to="/coordinador/mercado-ut" class="nav-item" @click="closeAllSidebars">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 01-8 0"/>
            </svg>
            <span>Mercado UT</span>
          </RouterLink>

          <RouterLink to="/coordinador/perfil" class="nav-item" @click="closeAllSidebars">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            <span>Mi Perfil</span>
          </RouterLink>
        </nav>
      </aside>

      <!-- Main content area -->
      <main class="content-area">
        <RouterView />
      </main>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { logout } from '@/services/auth'

const router = useRouter()
const route  = useRoute()

const user              = ref(null)
const showUserMenu      = ref(false)
const isLeftSidebarOpen = ref(false)
const isMobileView      = ref(false)

const _saved       = localStorage.getItem('theme') || 'clean'
const currentTheme = ref(_saved === 'redut' ? 'clean' : _saved)

/* ── helpers ─────────────────────────────────────────────────── */
const loadUser = () => {
  const raw = localStorage.getItem('user')
  if (raw) { try { user.value = JSON.parse(raw) } catch { user.value = null } }
}

const applyTheme = (t) => {
  document.documentElement.setAttribute('data-theme', t)
  localStorage.setItem('theme', t)
  currentTheme.value = t
}

const toggleTheme = () => applyTheme(currentTheme.value === 'clean' ? 'dark' : 'clean')

const checkMobile = () => {
  isMobileView.value = window.innerWidth <= 1024
  if (!isMobileView.value) isLeftSidebarOpen.value = false
}

const apiUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'

/* ── lifecycle ───────────────────────────────────────────────── */
onMounted(() => {
  loadUser()
  applyTheme(currentTheme.value)
  checkMobile()
  window.addEventListener('resize', checkMobile)
  document.addEventListener('click', onClickOutside)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
  document.removeEventListener('click', onClickOutside)
  document.body.style.overflow = ''
})

watch(() => route.path, loadUser)

watch(isLeftSidebarOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

/* ── computed ────────────────────────────────────────────────── */
const userName = computed(() => user.value?.nombre || 'Coordinador')

const userAvatar = computed(() => {
  if (!user.value?.foto) {
    const g = user.value?.genero
    if (g === 'masculino') return '/avatar-male.svg'
    if (g === 'femenino')  return '/avatar-female.svg'
    return '/avatar-default.svg'
  }
  if (user.value.foto.startsWith('http')) return user.value.foto
  return `${apiUrl}/media/file?path=${user.value.foto}`
})

/* ── methods ─────────────────────────────────────────────────── */
const toggleUserMenu    = () => { showUserMenu.value = !showUserMenu.value }
const toggleLeftSidebar = () => { isLeftSidebarOpen.value = !isLeftSidebarOpen.value }
const closeAllSidebars  = () => { if (isMobileView.value) isLeftSidebarOpen.value = false }

const handleLogout = async () => {
  try { await logout() } catch {}
  localStorage.removeItem('access_token')
  localStorage.removeItem('user')
  router.push('/login')
}

const onClickOutside = (e) => {
  if (!e.target.closest('.user-pill')) showUserMenu.value = false
}
</script>

<style scoped>
/* ── Tokens ──────────────────────────────────────────────────── */
:root {
  --nav-h: 60px;
  --sidebar-w: 248px;
}

/* ── Layout shell ────────────────────────────────────────────── */
.admin-layout {
  min-height: 100vh;
  background: var(--bg-layout, #f4f5f7);
}

/* ── Top nav ─────────────────────────────────────────────────── */
.top-nav {
  position: sticky;
  top: 0;
  z-index: 200;
  height: var(--nav-h);
  background: var(--navbar-bg, #111827);
  border-bottom: 1px solid rgba(255,255,255,0.06);
  box-shadow: 0 1px 3px rgba(0,0,0,0.25);
}

.top-nav-inner {
  max-width: 1920px;
  margin: 0 auto;
  height: 100%;
  padding: 0 1.25rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

/* Brand */
.brand-group {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  text-decoration: none;
}

.brand-logo {
  width: 36px;
  height: 36px;
  object-fit: contain;
  flex-shrink: 0;
}

.brand-name {
  font-size: 1.05rem;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: -0.01em;
  white-space: nowrap;
}

.brand-tag {
  font-weight: 400;
  color: rgba(255,255,255,0.55);
  margin-left: 2px;
}

/* Right nav */
.nav-right {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.icon-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  color: rgba(255,255,255,0.8);
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s, color 0.15s;
}

.icon-btn:hover { background: rgba(255,255,255,0.1); color: #fff; }

/* User pill */
.user-pill {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.3rem 0.65rem 0.3rem 0.35rem;
  border-radius: 9999px;
  cursor: pointer;
  color: rgba(255,255,255,0.85);
  transition: background 0.15s;
  user-select: none;
}

.user-pill:hover { background: rgba(255,255,255,0.1); }

.user-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  object-fit: cover;
  background: #374151;
}

.user-name-text {
  font-size: 0.875rem;
  font-weight: 500;
  color: #fff;
}

/* User dropdown */
.user-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 210px;
  background: var(--bg-card, #fff);
  border: 1px solid var(--border-color, #e5e7eb);
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.12), 0 2px 6px rgba(0,0,0,0.07);
  overflow: hidden;
  z-index: 300;
}

.dropdown-header {
  padding: 0.85rem 1rem 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dropdown-username {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-main, #111);
}

.dropdown-role {
  font-size: 0.75rem;
  color: var(--text-secondary, #6b7280);
}

.dropdown-divider {
  height: 1px;
  background: var(--border-color, #e5e7eb);
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
  padding: 0.7rem 1rem;
  font-size: 0.875rem;
  background: transparent;
  border: none;
  cursor: pointer;
  text-align: left;
  color: var(--text-main, #111);
  text-decoration: none;
  transition: background 0.15s;
}

.dropdown-item:hover { background: var(--hover-bg, #f3f4f6); }

.logout-item { color: #dc2626; }
.logout-item:hover { background: #fef2f2; }

/* Dropdown animation */
.dropdown-fade-enter-active, .dropdown-fade-leave-active { transition: all 0.15s ease; }
.dropdown-fade-enter-from, .dropdown-fade-leave-to { opacity: 0; transform: translateY(-6px); }

/* ── Page body ───────────────────────────────────────────────── */
.page-body {
  max-width: 1920px;
  margin: 0 auto;
  display: flex;
  min-height: calc(100vh - var(--nav-h));
}

/* ── Sidebar ─────────────────────────────────────────────────── */
.sidebar {
  width: var(--sidebar-w);
  flex-shrink: 0;
  background: var(--bg-sidebar, #ffffff);
  border-right: 1px solid var(--border-color, #e5e7eb);
  display: flex;
  flex-direction: column;
  position: sticky;
  top: var(--nav-h);
  height: calc(100vh - var(--nav-h));
  overflow-y: auto;
}

.sidebar::-webkit-scrollbar { width: 4px; }
.sidebar::-webkit-scrollbar-track { background: transparent; }
.sidebar::-webkit-scrollbar-thumb { background: var(--border-color, #e5e7eb); border-radius: 2px; }

/* Nav */
.sidebar-nav {
  padding: 0.75rem 0.75rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.nav-group-label {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--text-secondary, #9ca3af);
  padding: 0.75rem 0.5rem 0.35rem;
  margin: 0;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.575rem 0.75rem;
  border-radius: 8px;
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-secondary, #374151);
  transition: background 0.12s, color 0.12s;
}

.nav-item svg { flex-shrink: 0; color: var(--text-secondary, #6b7280); transition: color 0.12s; }

.nav-item:hover {
  background: var(--hover-bg, #f3f4f6);
  color: var(--text-main, #111827);
}

.nav-item:hover svg { color: var(--text-main, #111827); }

.nav-item.router-link-active,
.nav-item.router-link-exact-active {
  background: var(--accent-light, #eff6ff);
  color: var(--accent, #2563eb);
  font-weight: 600;
}

.nav-item.router-link-active svg,
.nav-item.router-link-exact-active svg {
  color: var(--accent, #2563eb);
}

.nav-divider {
  height: 1px;
  background: var(--border-color, #e5e7eb);
  margin: 0.75rem 0.5rem;
}

/* ── Content area ────────────────────────────────────────────── */
.content-area {
  flex: 1;
  min-width: 0;
  padding: 1.5rem;
}

/* ── Mobile sidebar header ───────────────────────────────────── */
.sidebar-mobile-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1rem 0.75rem;
  border-bottom: 1px solid var(--border-color, #e5e7eb);
  font-weight: 600;
  font-size: 0.9rem;
  color: var(--text-main, #111);
}

.sidebar-mobile-header .icon-btn {
  color: var(--text-secondary, #6b7280);
  width: 32px;
  height: 32px;
}

.sidebar-mobile-header .icon-btn:hover { background: var(--hover-bg, #f3f4f6); }

/* ── Mobile overlay ──────────────────────────────────────────── */
.mobile-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.45);
  z-index: 190;
}

/* ── Responsive ──────────────────────────────────────────────── */
@media (max-width: 1024px) {
  .page-body { display: block; }

  .sidebar {
    position: fixed;
    top: 0;
    left: calc(-1 * var(--sidebar-w));
    height: 100vh;
    width: var(--sidebar-w);
    z-index: 195;
    transition: left 0.25s ease;
    box-shadow: none;
  }

  .sidebar.open {
    left: 0;
    box-shadow: 4px 0 20px rgba(0,0,0,0.15);
  }

  .content-area { padding: 1rem; }
}

/* ── Dark mode overrides ─────────────────────────────────────── */
:root:not([data-theme="light"]) {
  @media (prefers-color-scheme: dark) {
    .top-nav { background: #0d1117; }
    .sidebar { background: #161b22; border-color: #21262d; }
    .nav-item.router-link-active { background: rgba(37,99,235,0.2); }
  }
}

[data-theme="dark"] .top-nav { background: #0d1117; }
[data-theme="dark"] .sidebar { background: #161b22; border-color: #21262d; }
[data-theme="dark"] .nav-item.router-link-active { background: rgba(37,99,235,0.2); }
</style>
