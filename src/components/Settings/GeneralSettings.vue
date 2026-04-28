<!-- frontend/src/components/Settings/GeneralSettings.vue -->
<template>
  <div class="general-settings">
    <h2 class="section-title">Configuración General</h2>
    <p class="section-description">Personaliza tu experiencia en RedUT</p>

    <form @submit.prevent="handleSubmit" class="settings-form">
      
      <!-- Idioma -->
      <div class="setting-item">
        <div class="setting-info">
          <h3 class="setting-label">Idioma</h3>
          <p class="setting-description">Selecciona el idioma de la interfaz</p>
        </div>
        <div class="setting-control">
          <select v-model="formData.language" class="select-input">
            <option value="es">Español</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>

      <!-- Modo oscuro -->
      <div class="setting-item">
        <div class="setting-info">
          <h3 class="setting-label">Modo oscuro</h3>
          <p class="setting-description">Activa el tema oscuro para una mejor experiencia nocturna</p>
        </div>
        <div class="setting-control">
          <label class="toggle-switch">
            <input type="checkbox" v-model="formData.dark_mode" />
            <span class="toggle-slider"></span>
          </label>
        </div>
      </div>

      <!-- Estado en línea -->
      <div class="setting-item">
        <div class="setting-info">
          <h3 class="setting-label">Mostrar estado en línea</h3>
          <p class="setting-description">Permite que otros usuarios vean cuando estás conectado</p>
        </div>
        <div class="setting-control">
          <label class="toggle-switch">
            <input type="checkbox" v-model="formData.show_online_status" />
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
  language: 'es',
  dark_mode: false,
  show_online_status: true
})

const loading = ref(false)
const error = ref(null)
const success = ref(null)

// Watch settings prop para actualizar formData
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
    success.value = 'Configuración actualizada correctamente'
    emit('updated', response.data)

    // Limpiar mensaje de éxito
    setTimeout(() => {
      success.value = null
    }, 3000)
  } catch (err) {
    console.error('Error al actualizar configuración:', err)
    error.value = err.response?.data?.message || 'Error al guardar cambios'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.general-settings {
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

/* Setting Item */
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

/* Select */
.select-input {
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  font-size: 0.95rem;
  background: var(--bg-card);
  color: var(--text-main);
  cursor: pointer;
  min-width: 150px;
}

.select-input:focus {
  outline: none;
  border-color: var(--primary-color);
}

/* Toggle Switch */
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

/* Messages */
.error-msg,
.success-msg {
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-size: 0.9rem;
}

.error-msg {
  background: var(--hover-bg);
  color: var(--danger-color);
  border: 1px solid var(--danger-color);
}

.success-msg {
  background: var(--hover-bg);
  color: var(--primary-color);
  border: 1px solid var(--primary-color);
}

/* Actions */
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

/* Responsive */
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