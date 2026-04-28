<!-- frontend/src/components/Settings/NotificationsSettings.vue -->
<template>
  <div class="notifications-settings">
    <h2 class="section-title">Notificaciones</h2>
    <p class="section-description">Elige cómo y cuándo recibir notificaciones</p>

    <form @submit.prevent="handleSubmit" class="settings-form">
      
      <!-- Notificaciones por email -->
      <div class="setting-item">
        <div class="setting-info">
          <h3 class="setting-label">Notificaciones por email</h3>
          <p class="setting-description">Recibe notificaciones importantes en tu correo electrónico</p>
        </div>
        <div class="setting-control">
          <label class="toggle-switch">
            <input type="checkbox" v-model="formData.email_notifications" />
            <span class="toggle-slider"></span>
          </label>
        </div>
      </div>

      <!-- Notificaciones push -->
      <div class="setting-item">
        <div class="setting-info">
          <h3 class="setting-label">Notificaciones push</h3>
          <p class="setting-description">Recibe notificaciones en tiempo real en tu navegador</p>
        </div>
        <div class="setting-control">
          <label class="toggle-switch">
            <input type="checkbox" v-model="formData.push_notifications" />
            <span class="toggle-slider"></span>
          </label>
        </div>
      </div>

      <!-- Divider -->
      <div class="settings-divider"></div>

      <!-- Tipos de notificaciones -->
      <div class="notification-types">
        <h3 class="types-title">Recibir notificaciones sobre:</h3>

        <label class="checkbox-item">
          <input type="checkbox" v-model="notificationTypes.likes" />
          <div class="checkbox-content">
            <span class="checkbox-icon">❤️</span>
            <div>
              <p class="checkbox-label">Me gusta en mis publicaciones</p>
              <p class="checkbox-description">Cuando alguien da me gusta a tus publicaciones</p>
            </div>
          </div>
        </label>

        <label class="checkbox-item">
          <input type="checkbox" v-model="notificationTypes.comments" />
          <div class="checkbox-content">
            <span class="checkbox-icon">💬</span>
            <div>
              <p class="checkbox-label">Comentarios</p>
              <p class="checkbox-description">Cuando alguien comenta en tus publicaciones</p>
            </div>
          </div>
        </label>

        <label class="checkbox-item">
          <input type="checkbox" v-model="notificationTypes.friend_requests" />
          <div class="checkbox-content">
            <span class="checkbox-icon">👥</span>
            <div>
              <p class="checkbox-label">Solicitudes de amistad</p>
              <p class="checkbox-description">Cuando recibes nuevas solicitudes de amistad</p>
            </div>
          </div>
        </label>

        <label class="checkbox-item">
          <input type="checkbox" v-model="notificationTypes.messages" />
          <div class="checkbox-content">
            <span class="checkbox-icon">✉️</span>
            <div>
              <p class="checkbox-label">Mensajes directos</p>
              <p class="checkbox-description">Cuando recibes nuevos mensajes</p>
            </div>
          </div>
        </label>

        <label class="checkbox-item">
          <input type="checkbox" v-model="notificationTypes.events" />
          <div class="checkbox-content">
            <span class="checkbox-icon">📅</span>
            <div>
              <p class="checkbox-label">Eventos</p>
              <p class="checkbox-description">Recordatorios de eventos próximos</p>
            </div>
          </div>
        </label>
      </div>

      <!-- Mensajes de error/éxito -->
      <div v-if="error" class="error-msg">{{ error }}</div>
      <div v-if="success" class="success-msg">{{ success }}</div>

      <!-- Botón guardar -->
      <div class="form-actions">
        <button type="submit" class="btn-primary" :disabled="loading">
          {{ loading ? 'Guardando...' : 'Guardar cambios' }}
        </button>
      </div>

    </form>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { updateSettings } from '../../services/settings'

const props = defineProps({
  settings: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['updated'])

const formData = ref({
  email_notifications: true,
  push_notifications: true
})

const notificationTypes = ref({
  likes: true,
  comments: true,
  friend_requests: true,
  messages: true,
  events: true
})

const loading = ref(false)
const error = ref(null)
const success = ref(null)

watch(() => props.settings, (newSettings) => {
  if (newSettings) {
    formData.value = { ...formData.value, ...newSettings }
  }
}, { immediate: true })

const handleSubmit = async () => {
  error.value = null
  success.value = null
  loading.value = true

  try {
    const dataToSend = {
      ...formData.value,
      notification_types: notificationTypes.value
    }
    
    const response = await updateSettings(dataToSend)
    success.value = 'Preferencias de notificaciones actualizadas'
    emit('updated', response.data)

    setTimeout(() => {
      success.value = null
    }, 3000)
  } catch (err) {
    console.error('Error al actualizar notificaciones:', err)
    error.value = err.response?.data?.message || 'Error al guardar cambios'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.notifications-settings {
  max-width: 700px;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0 0 0.5rem 0;
}

.section-description {
  font-size: 0.95rem;
  color: var(--text-secondary);
  margin: 0 0 2rem 0;
}

.settings-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  background: var(--bg-layout);
  border-radius: 8px;
  gap: 2rem;
}

.setting-info {
  flex: 1;
}

.setting-label {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-main);
  margin: 0 0 0.25rem 0;
}

.setting-description {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.4;
}

.setting-control {
  display: flex;
  align-items: center;
}

.toggle-switch {
  position: relative;
  display: inline-block;
  width: 52px;
  height: 28px;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--border-color);
  transition: 0.3s;
  border-radius: 28px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 20px;
  width: 20px;
  left: 4px;
  bottom: 4px;
  background-color: var(--bg-card);
  transition: 0.3s;
  border-radius: 50%;
}

.toggle-switch input:checked + .toggle-slider {
  background-color: var(--primary-color);
}

.toggle-switch input:checked + .toggle-slider:before {
  transform: translateX(24px);
}

/* Divider */
.settings-divider {
  height: 1px;
  background: var(--border-color);
  margin: 1rem 0;
}

/* Notification Types */
.notification-types {
  padding: 1.5rem;
  background: var(--bg-layout);
  border-radius: 8px;
}

.types-title {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-main);
  margin: 0 0 1.5rem 0;
}

.checkbox-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem;
  background: var(--bg-card);
  border-radius: 8px;
  margin-bottom: 0.75rem;
  cursor: pointer;
  transition: background 0.2s;
}

.checkbox-item:last-child {
  margin-bottom: 0;
}

.checkbox-item:hover {
  background: var(--hover-bg);
}

.checkbox-item input[type="checkbox"] {
  width: 20px;
  height: 20px;
  cursor: pointer;
  flex-shrink: 0;
  margin-top: 0.2rem;
}

.checkbox-content {
  display: flex;
  gap: 1rem;
  flex: 1;
}

.checkbox-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.checkbox-label {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-main);
  margin: 0 0 0.25rem 0;
}

.checkbox-description {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0;
}

/* Messages */
.error-msg,
.success-msg {
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-size: 0.9rem;
}

.error-msg {
  background: #fee;
  color: #c41e3a;
  border: 1px solid #c41e3a;
}

.success-msg {
  background: #e7f3f1;
  color: #03837b;
  border: 1px solid #03837b;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 1rem;
  border-top: 1px solid var(--border-color);
}

.btn-primary {
  padding: 0.75rem 2rem;
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.95rem;
}

.btn-primary:hover:not(:disabled) {
  background: var(--hover-bg);
}

.btn-primary:disabled {
  background: var(--border-color);
  cursor: not-allowed;
}

@media (max-width: 640px) {
  .setting-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .setting-control {
    width: 100%;
    justify-content: flex-end;
  }

  .checkbox-content {
    flex-direction: column;
    gap: 0.5rem;
  }
}
</style>