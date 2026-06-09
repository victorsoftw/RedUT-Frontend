<!-- frontend/src/views/SettingsView.vue -->
<template>
  <div class="settings-view">
    
    <div class="settings-container">
      
      <!-- Header -->
      <div class="settings-header">
        <div class="header-user-info">
          <h1>Configuración</h1>
          <p class="header-subtitle">Administra tu cuenta y preferencias</p>
          <span v-if="memberSince" class="member-since-chip">
            <Calendar class="w-4 h-4" /> Miembro desde {{ memberSince }}
          </span>
        </div>
      </div>

      <!-- Tabs Navigation -->
      <div class="tabs-nav">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          :class="['tab-btn', { active: activeTab === tab.id }]"
          @click="activeTab = tab.id"
        >
          <span class="tab-icon"><component :is="tab.icon" class="w-5 h-5" /></span>
          <span class="tab-label">{{ tab.label }}</span>
        </button>
      </div>

      <!-- Tab Content -->
      <div class="tab-content">
        
        <!-- General Settings -->
        <div v-show="activeTab === 'general'" class="tab-panel">
          <GeneralSettings :settings="userSettings" @updated="handleSettingsUpdated" />
        </div>

        <!-- Privacy -->
        <div v-show="activeTab === 'privacy'" class="tab-panel">
          <PrivacySettings :settings="userSettings" :profile="userProfile" @updatedSettings="handleSettingsUpdated" @updatedProfile="handleProfileUpdated" />
        </div>

        <!-- Security -->
        <div v-show="activeTab === 'security'" class="tab-panel">
          <SecuritySettings />
        </div>

        <!-- Notifications -->
        <div v-show="activeTab === 'notifications'" class="tab-panel">
          <NotificationsSettings :settings="userSettings" @updated="handleSettingsUpdated" />
        </div>

        <!-- Mis Reportes y Sanciones -->
        <div v-show="activeTab === 'reports'" class="tab-panel">
          <ReportSettings />
        </div>

      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getSettings } from '../services/settings'
import GeneralSettings from '../components/Settings/GeneralSettings.vue'
import PrivacySettings from '../components/Settings/PrivacySettings.vue'
import SecuritySettings from '../components/Settings/SecuritySettings.vue'
import NotificationsSettings from '../components/Settings/NotificationsSettings.vue'
import ReportSettings from '../components/Settings/ReportSettings.vue'
import { getMyProfile } from '../services/profile'
import { Settings, Lock, Shield, Bell, Flag, Calendar } from 'lucide-vue-next'

const activeTab = ref('general')
const userSettings = ref({})
const userProfile = ref({})

// Tabs: sin "Cuenta" (eliminada según el plan)
const tabs = [
  { id: 'general', label: 'General', icon: Settings },
  { id: 'privacy', label: 'Privacidad', icon: Lock },
  { id: 'security', label: 'Seguridad', icon: Shield },
  { id: 'notifications', label: 'Notificaciones', icon: Bell },
  { id: 'reports', label: 'Mis Reportes', icon: Flag },
]

// "Miembro desde" extraído del perfil (se muestra en el header)
const memberSince = computed(() => {
  const date = userProfile.value?.created_at || userSettings.value?.created_at
  if (!date) return null
  const d = new Date(date)
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
  return `${months[d.getMonth()]} ${d.getFullYear()}`
})

onMounted(async () => {
  await loadSettings()
})

const loadSettings = async () => {
  try {
    const [resSettings, resProfile] = await Promise.all([
      getSettings(),
      getMyProfile()
    ])
    userSettings.value = resSettings.data || {}
    userProfile.value = resProfile.data || resProfile || {}
  } catch (error) {
    console.error('Error al cargar configuración o perfil:', error)
  }
}

const handleSettingsUpdated = (updatedSettings) => {
  if (updatedSettings) {
    userSettings.value = { ...userSettings.value, ...updatedSettings }
  }
}

const handleProfileUpdated = (updatedProfile) => {
  if (updatedProfile) {
    // El backend devuelve { user: {...}, profile: {...} } al obtener perfil completo
    // Pero updateProfile devuelve el objeto profile.
    // Nos aseguramos de guardarlo dentro de la propiedad profile si existe.
    if (userProfile.value.profile) {
      userProfile.value.profile = { ...userProfile.value.profile, ...updatedProfile }
    } else {
      userProfile.value = { ...userProfile.value, ...updatedProfile }
    }
  }
}
</script>

<style scoped>
.settings-view {
  background: var(--bg-layout);
  min-height: calc(100vh - 60px);
  padding: 2rem 0;
}

.settings-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 0 1rem;
}

/* Header */
.settings-header {
  margin-bottom: 2rem;
}

.header-user-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.settings-header h1 {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0;
}

.header-subtitle {
  font-size: 1rem;
  color: var(--text-secondary);
  margin: 0;
}

.member-since-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin-top: 0.5rem;
  padding: 0.3rem 0.85rem;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-secondary);
  width: fit-content;
}

/* Tabs */
.tabs-nav {
  display: flex;
  gap: 0.5rem;
  background: var(--bg-card);
  padding: 0.5rem;
  border-radius: 8px;
  box-shadow: 0 1px 2px var(--shadow-color);
  margin-bottom: 1.5rem;
  overflow-x: auto;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
  color: var(--text-secondary);
  font-weight: 600;
  font-size: 0.95rem;
}

.tab-btn:hover {
  background: var(--hover-bg);
  color: var(--text-main);
}

.tab-btn.active {
  background: var(--hover-bg);
  color: var(--primary-color);
}

.tab-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.w-4 { width: 1rem; }
.h-4 { height: 1rem; }
.w-5 { width: 1.25rem; }
.h-5 { height: 1.25rem; }

.tab-label {
  font-weight: 600;
}

/* Tab Content */
.tab-content {
  background: var(--bg-card);
  border-radius: 8px;
  box-shadow: 0 1px 2px var(--shadow-color);
}

.tab-panel {
  padding: 2rem;
}

/* Scrollbar para tabs en móvil */
.tabs-nav::-webkit-scrollbar {
  height: 4px;
}

.tabs-nav::-webkit-scrollbar-track {
  background: var(--bg-layout);
}

.tabs-nav::-webkit-scrollbar-thumb {
  background: var(--border-color);
  border-radius: 2px;
}

/* Responsive */
@media (max-width: 768px) {
  .settings-view {
    padding: 1rem 0;
  }

  .settings-header h1 {
    font-size: 1.5rem;
  }

  .tab-btn {
    padding: 0.5rem 1rem;
    font-size: 0.85rem;
  }

  .tab-panel {
    padding: 1.5rem;
  }
}
</style>


