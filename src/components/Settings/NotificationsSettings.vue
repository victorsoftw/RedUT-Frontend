<!-- frontend/src/components/Settings/NotificationsSettings.vue -->
<template>
  <div class="notifications-settings">
    <h2 class="section-title">Notificaciones</h2>
    <p class="section-description">Elige cómo y cuándo recibir notificaciones</p>

    <form @submit.prevent="handleSubmit" class="settings-form">
      
      <!-- ===== NOTIFICACIONES POR EMAIL ===== -->
      <div class="notif-block">
        <div class="notif-block-header">
          <div class="notif-block-info">
            <h3 class="setting-label"><Mail class="w-5 h-5 inline-icon" /> Notificaciones por email</h3>
            <p class="setting-description">Recibe notificaciones importantes en tu correo electrónico</p>
          </div>
          <label class="toggle-switch">
            <input type="checkbox" v-model="formData.email_notifications" />
            <span class="toggle-slider"></span>
          </label>
        </div>

        <transition name="expand">
          <div v-if="formData.email_notifications" class="notif-subtypes">
            <p class="subtypes-label">Recibir notificaciones sobre:</p>

            <label class="checkbox-item">
              <input type="checkbox" v-model="formData.notification_preferences.email_new_device" />
              <div class="checkbox-content">
                <span class="checkbox-icon"><Lock class="w-6 h-6" /></span>
                <div>
                  <p class="checkbox-label">Inicio de sesión en nuevo dispositivo</p>
                  <p class="checkbox-description">Te avisamos si alguien inicia sesión desde un dispositivo diferente al tuyo</p>
                </div>
              </div>
            </label>

            <label class="checkbox-item">
              <input type="checkbox" v-model="formData.notification_preferences.email_report_status" />
              <div class="checkbox-content">
                <span class="checkbox-icon"><ClipboardList class="w-6 h-6" /></span>
                <div>
                  <p class="checkbox-label">Actualización de estado de mis reportes</p>
                  <p class="checkbox-description">Información sobre el progreso de un reporte que realizaste</p>
                </div>
              </div>
            </label>

            <label class="checkbox-item">
              <input type="checkbox" v-model="formData.notification_preferences.email_sanction" />
              <div class="checkbox-content">
                <span class="checkbox-icon"><Scale class="w-6 h-6" /></span>
                <div>
                  <p class="checkbox-label">Aviso de sanción recibida</p>
                  <p class="checkbox-description">Notificación si recibes una advertencia o suspensión</p>
                </div>
              </div>
            </label>
          </div>
        </transition>
      </div>

      <!-- ===== NOTIFICACIONES PUSH ===== -->
      <div class="notif-block">
        <div class="notif-block-header">
          <div class="notif-block-info">
            <h3 class="setting-label"><Bell class="w-5 h-5 inline-icon" /> Notificaciones push</h3>
            <p class="setting-description">Recibe notificaciones en tiempo real en tu navegador y teléfono (como WhatsApp, Facebook, Instagram)</p>
          </div>
          <label class="toggle-switch">
            <input type="checkbox" v-model="formData.push_notifications" />
            <span class="toggle-slider"></span>
          </label>
        </div>

        <transition name="expand">
          <div v-if="formData.push_notifications" class="notif-subtypes">
            <p class="subtypes-label">Recibir notificaciones sobre:</p>

            <label class="checkbox-item">
              <input type="checkbox" v-model="formData.notification_preferences.push_likes" />
              <div class="checkbox-content">
                <span class="checkbox-icon"><Heart class="w-6 h-6" /></span>
                <div>
                  <p class="checkbox-label">Me gusta en mis publicaciones</p>
                  <p class="checkbox-description">Cuando alguien da me gusta a tus publicaciones</p>
                </div>
              </div>
            </label>

            <label class="checkbox-item">
              <input type="checkbox" v-model="formData.notification_preferences.push_comments" />
              <div class="checkbox-content">
                <span class="checkbox-icon"><MessageCircle class="w-6 h-6" /></span>
                <div>
                  <p class="checkbox-label">Comentarios en mis publicaciones</p>
                  <p class="checkbox-description">Cuando alguien comenta en tus publicaciones</p>
                </div>
              </div>
            </label>

            <label class="checkbox-item">
              <input type="checkbox" v-model="formData.notification_preferences.push_comment_replies" />
              <div class="checkbox-content">
                <span class="checkbox-icon"><Reply class="w-6 h-6" /></span>
                <div>
                  <p class="checkbox-label">Respuestas a mis comentarios</p>
                  <p class="checkbox-description">Cuando alguien contesta un comentario tuyo</p>
                </div>
              </div>
            </label>

            <label class="checkbox-item">
              <input type="checkbox" v-model="formData.notification_preferences.push_comment_likes" />
              <div class="checkbox-content">
                <span class="checkbox-icon"><ThumbsUp class="w-6 h-6" /></span>
                <div>
                  <p class="checkbox-label">Me gusta en mis comentarios</p>
                  <p class="checkbox-description">Cuando alguien da me gusta a un comentario tuyo</p>
                </div>
              </div>
            </label>

            <label class="checkbox-item">
              <input type="checkbox" v-model="formData.notification_preferences.push_chat_replies" />
              <div class="checkbox-content">
                <span class="checkbox-icon"><Globe class="w-6 h-6" /></span>
                <div>
                  <p class="checkbox-label">Respuestas en el chat universitario</p>
                  <p class="checkbox-description">Cuando alguien te responde en el chat universitario</p>
                </div>
              </div>
            </label>

            <label class="checkbox-item">
              <input type="checkbox" v-model="formData.notification_preferences.push_messages" />
              <div class="checkbox-content">
                <span class="checkbox-icon"><MessageSquare class="w-6 h-6" /></span>
                <div>
                  <p class="checkbox-label">Mensajes directos</p>
                  <p class="checkbox-description">Cuando recibes nuevos mensajes privados</p>
                </div>
              </div>
            </label>

            <label class="checkbox-item">
              <input type="checkbox" v-model="formData.notification_preferences.push_message_requests" />
              <div class="checkbox-content">
                <span class="checkbox-icon"><Inbox class="w-6 h-6" /></span>
                <div>
                  <p class="checkbox-label">Solicitudes de mensaje nuevas</p>
                  <p class="checkbox-description">Cuando alguien te envía una solicitud de mensaje</p>
                </div>
              </div>
            </label>

            <label class="checkbox-item">
              <input type="checkbox" v-model="formData.notification_preferences.push_follows" />
              <div class="checkbox-content">
                <span class="checkbox-icon"><UserPlus class="w-6 h-6" /></span>
                <div>
                  <p class="checkbox-label">Nuevos seguidores</p>
                  <p class="checkbox-description">Cuando alguien te sigue o envía solicitud de seguimiento</p>
                </div>
              </div>
            </label>

            <label class="checkbox-item">
              <input type="checkbox" v-model="formData.notification_preferences.push_news" />
              <div class="checkbox-content">
                <span class="checkbox-icon"><Newspaper class="w-6 h-6" /></span>
                <div>
                  <p class="checkbox-label">Noticias y anuncios</p>
                  <p class="checkbox-description">Cuando el coordinador publica una noticia o anuncio nuevo</p>
                </div>
              </div>
            </label>

            <label class="checkbox-item">
              <input type="checkbox" v-model="formData.notification_preferences.push_events" />
              <div class="checkbox-content">
                <span class="checkbox-icon"><Calendar class="w-6 h-6" /></span>
                <div>
                  <p class="checkbox-label">Eventos</p>
                  <p class="checkbox-description">Cuando el coordinador publica un nuevo evento</p>
                </div>
              </div>
            </label>
          </div>
        </transition>
      </div>

      <!-- Mensajes de error/éxito -->
      <div v-if="error" class="error-msg">{{ error }}</div>
      <div v-if="success" class="success-msg">{{ success }}</div>

      <!-- Botones de acción -->
      <div class="form-actions">
        <button type="button" class="btn-cancel" @click="resetForm">Cancelar</button>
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
import { Mail, Lock, ClipboardList, Scale, Bell, Heart, MessageCircle, Reply, ThumbsUp, Globe, MessageSquare, Inbox, UserPlus, Newspaper, Calendar } from 'lucide-vue-next'

const props = defineProps({
  settings: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['updated'])

const defaultPrefs = () => ({
  // Email
  email_new_device: true,
  email_report_status: true,
  email_sanction: true,
  // Push
  push_likes: true,
  push_comments: true,
  push_comment_replies: true,
  push_comment_likes: true,
  push_chat_replies: true,
  push_messages: true,
  push_message_requests: true,
  push_follows: true,
  push_news: true,
  push_events: true,
})

const formData = ref({
  email_notifications: true,
  push_notifications: true,
  notification_preferences: defaultPrefs(),
})

const initialData = ref(null)

const loading = ref(false)
const error = ref(null)
const success = ref(null)

watch(() => props.settings, (newSettings) => {
  if (newSettings) {
    const prefs = typeof newSettings.notification_preferences === 'string'
      ? JSON.parse(newSettings.notification_preferences)
      : (newSettings.notification_preferences || {})

    const loaded = {
      email_notifications: newSettings.email_notifications ?? true,
      push_notifications: newSettings.push_notifications ?? true,
      notification_preferences: { ...defaultPrefs(), ...prefs },
    }
    formData.value = JSON.parse(JSON.stringify(loaded))
    initialData.value = JSON.parse(JSON.stringify(loaded))
  }
}, { immediate: true })

const resetForm = () => {
  if (initialData.value) {
    formData.value = JSON.parse(JSON.stringify(initialData.value))
  }
  error.value = null
  success.value = null
}

const handleSubmit = async () => {
  error.value = null
  success.value = null
  loading.value = true

  try {
    const dataToSend = {
      email_notifications: formData.value.email_notifications,
      push_notifications: formData.value.push_notifications,
      notification_preferences: formData.value.notification_preferences,
    }
    
    const response = await updateSettings(dataToSend)
    success.value = '✅ Preferencias de notificaciones actualizadas'
    initialData.value = JSON.parse(JSON.stringify(formData.value))
    emit('updated', response.data)
    setTimeout(() => { success.value = null }, 3000)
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
  gap: 1.25rem;
}

/* Notification Block */
.notif-block {
  background: var(--bg-layout);
  border-radius: 10px;
  overflow: hidden;
}

.notif-block-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem 1.5rem;
  gap: 2rem;
}

.notif-block-info {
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

/* Subtypes */
.notif-subtypes {
  padding: 0 1.5rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.subtypes-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-secondary);
  margin: 0 0 0.75rem 0;
  padding-top: 0.25rem;
  border-top: 1px solid var(--border-color);
}

/* Expand transition */
.expand-enter-active, .expand-leave-active {
  transition: all 0.3s ease;
  overflow: hidden;
}

.expand-enter-from, .expand-leave-to {
  opacity: 0;
  max-height: 0;
  padding-top: 0;
  padding-bottom: 0;
}

.expand-enter-to, .expand-leave-from {
  opacity: 1;
  max-height: 2000px;
}

/* Checkbox Items */
.checkbox-item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.85rem 1rem;
  background: var(--bg-card);
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
}

.checkbox-item:hover {
  background: var(--hover-bg);
}

.checkbox-item input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
  flex-shrink: 0;
  margin-top: 0.2rem;
  accent-color: var(--primary-color);
}

.checkbox-content {
  display: flex;
  gap: 0.75rem;
  flex: 1;
}

.checkbox-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.checkbox-label {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-main);
  margin: 0 0 0.2rem 0;
}

.checkbox-description {
  font-size: 0.8rem;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.4;
}

/* Toggle Switch */
.toggle-switch {
  position: relative;
  display: inline-block;
  width: 52px;
  height: 28px;
  flex-shrink: 0;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0; left: 0; right: 0; bottom: 0;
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

/* Messages */
.error-msg, .success-msg {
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
  gap: 1rem;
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

.btn-primary:hover:not(:disabled) { opacity: 0.9; }
.btn-primary:disabled {
  background: var(--border-color);
  cursor: not-allowed;
}

.btn-cancel {
  padding: 0.75rem 1.5rem;
  background: transparent;
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.95rem;
}

.btn-cancel:hover {
  background: var(--hover-bg);
  color: var(--text-main);
}

@media (max-width: 640px) {
  .notif-block-header {
    flex-direction: row;
    gap: 1rem;
  }

  .checkbox-content {
    flex-direction: row;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .btn-primary, .btn-cancel {
    width: 100%;
    text-align: center;
  }
}

.w-5 { width: 1.25rem; }
.h-5 { height: 1.25rem; }
.w-6 { width: 1.5rem; }
.h-6 { height: 1.5rem; }
.inline-icon { display: inline-block; vertical-align: middle; margin-top: -3px; margin-right: 4px; }
</style>


