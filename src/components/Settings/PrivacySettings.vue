<!-- frontend/src/components/Settings/PrivacySettings.vue -->
<template>
  <div class="privacy-settings">
    <h2 class="section-title">Configuración de Privacidad</h2>
    <p class="section-description">Controla quién puede ver tu información y actividad</p>

    <form @submit.prevent="handleSubmit" class="settings-form">
      
      <!-- Cuenta privada -->
      <div class="setting-item">
        <div class="setting-info">
          <h3 class="setting-label">Cuenta privada</h3>
          <p class="setting-description">Solo tus amigos pueden ver tus publicaciones y perfil</p>
        </div>
        <div class="setting-control">
          <label class="toggle-switch">
            <input type="checkbox" v-model="formData.private_account" />
            <span class="toggle-slider"></span>
          </label>
        </div>
      </div>

      <!-- Solicitudes de amistad -->
      <div class="setting-item">
        <div class="setting-info">
          <h3 class="setting-label">Permitir solicitudes de amistad</h3>
          <p class="setting-description">Permite que otros usuarios te envíen solicitudes de amistad</p>
        </div>
        <div class="setting-control">
          <label class="toggle-switch">
            <input type="checkbox" v-model="formData.allow_friend_requests" />
            <span class="toggle-slider"></span>
          </label>
        </div>
      </div>

      <!-- Etiquetado -->
      <div class="setting-item">
        <div class="setting-info">
          <h3 class="setting-label">Permitir etiquetado</h3>
          <p class="setting-description">Permite que otros usuarios te etiqueten en publicaciones</p>
        </div>
        <div class="setting-control">
          <label class="toggle-switch">
            <input type="checkbox" v-model="formData.allow_tagging" />
            <span class="toggle-slider"></span>
          </label>
        </div>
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
import { ref, watch, defineProps, defineEmits } from 'vue'
import { updateSettings } from '../../services/settings'

const props = defineProps({
  settings: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['updated'])

const formData = ref({
  private_account: false,
  allow_friend_requests: true,
  allow_tagging: true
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
    const response = await updateSettings(formData.value)
    success.value = 'Configuración de privacidad actualizada'
    emit('updated', response.data)

    setTimeout(() => {
      success.value = null
    }, 3000)
  } catch (err) {
    console.error('Error al actualizar privacidad:', err)
    error.value = err.response?.data?.message || 'Error al guardar cambios'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* Reutilizar estilos de GeneralSettings */
.privacy-settings {
  max-width: 700px;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #050505;
  margin: 0 0 0.5rem 0;
}

.section-description {
  font-size: 0.95rem;
  color: #65676b;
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
  background: #f8f9fa;
  border-radius: 8px;
  gap: 2rem;
}

.setting-info {
  flex: 1;
}

.setting-label {
  font-size: 1rem;
  font-weight: 600;
  color: #050505;
  margin: 0 0 0.25rem 0;
}

.setting-description {
  font-size: 0.85rem;
  color: #65676b;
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
  background-color: #ccd0d5;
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
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
}

.toggle-switch input:checked + .toggle-slider {
  background-color: #00b49d;
}

.toggle-switch input:checked + .toggle-slider:before {
  transform: translateX(24px);
}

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
  color: #00b49d;
  border: 1px solid #00b49d;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 1rem;
  border-top: 1px solid #e4e6eb;
}

.btn-primary {
  padding: 0.75rem 2rem;
  background: #00b49d;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.95rem;
}

.btn-primary:hover:not(:disabled) {
  background: #009688;
}

.btn-primary:disabled {
  background: #ccd0d5;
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
}
</style>