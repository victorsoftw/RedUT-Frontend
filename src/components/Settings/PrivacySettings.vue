<!-- frontend/src/components/Settings/PrivacySettings.vue -->
<template>
  <div class="privacy-settings">
    <h2 class="section-title">Configuración de Privacidad</h2>
    <p class="section-description">Controla qué pueden ver de ti</p>

    <form @submit.prevent="handleSubmit" class="settings-form">
      
      <!-- SECCIÓN: VISIBILIDAD DEL PERFIL -->
      <div class="settings-section">
        <h3 class="section-subtitle">Visibilidad del perfil</h3>
        <p class="section-note">
          Controla qué información es visible en tu perfil público.<br>
          <em>El @username, universidad, dirección académica y carrera siempre serán visibles.
          El email y matrícula siempre seran visibles para administradores aunque estén desactivados aquí.</em>
        </p>

        <!-- Nombre completo -->
        <div class="setting-item">
          <div class="setting-info">
            <h4 class="setting-label">Mostrar nombre completo</h4>
            <p class="setting-description">Tu nombre y apellidos serán visibles en tu perfil</p>
          </div>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" v-model="formData.show_name" />
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>

        <!-- Email -->
        <div class="setting-item">
          <div class="setting-info">
            <h4 class="setting-label">Mostrar email institucional</h4>
            <p class="setting-description">Tu correo institucional será visible (siempre visible para administradores)</p>
          </div>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" v-model="formData.show_email" />
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>

        <!-- Matrícula -->
        <div class="setting-item">
          <div class="setting-info">
            <h4 class="setting-label">Mostrar matrícula</h4>
            <p class="setting-description">Tu número de matrícula será visible (siempre visible para administradores)</p>
          </div>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" v-model="formData.show_matricula" />
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>

        <!-- Fecha de nacimiento -->
        <div class="setting-item">
          <div class="setting-info">
            <h4 class="setting-label">Mostrar fecha de nacimiento</h4>
            <p class="setting-description">Tu fecha de nacimiento será visible en tu perfil</p>
          </div>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" v-model="formData.show_birthday" />
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>

        <!-- Biografía -->
        <div class="setting-item">
          <div class="setting-info">
            <h4 class="setting-label">Mostrar biografía</h4>
            <p class="setting-description">Tu descripción "Acerca de mí" será visible</p>
          </div>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" v-model="formData.show_bio" />
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>

        <!-- Género -->
        <div class="setting-item">
          <div class="setting-info">
            <h4 class="setting-label">Mostrar género</h4>
            <p class="setting-description">Tu género será visible en tu perfil</p>
          </div>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" v-model="formData.show_genero" />
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>

        <!-- Ubicación -->
        <div class="setting-item">
          <div class="setting-info">
            <h4 class="setting-label">Mostrar ubicación</h4>
            <p class="setting-description">Tu ciudad o estado será visible</p>
          </div>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" v-model="formData.show_ubicacion" />
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>

        <!-- Sitio web -->
        <div class="setting-item">
          <div class="setting-info">
            <h4 class="setting-label">Mostrar sitio web</h4>
            <p class="setting-description">Tu enlace personal será visible</p>
          </div>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" v-model="formData.show_website" />
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>

        <!-- Estado sentimental -->
        <div class="setting-item">
          <div class="setting-info">
            <h4 class="setting-label">Mostrar estado sentimental</h4>
            <p class="setting-description">Tu estado sentimental será visible</p>
          </div>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" v-model="formData.show_sentimental" />
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>

        <!-- Actividad extracurricular -->
        <div class="setting-item">
          <div class="setting-info">
            <h4 class="setting-label">Mostrar actividad extracurricular</h4>
            <p class="setting-description">Tu actividad extracurricular será visible</p>
          </div>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" v-model="formData.show_actividad" />
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>

        <!-- Hobbies -->
        <div class="setting-item">
          <div class="setting-info">
            <h4 class="setting-label">Mostrar hobbies</h4>
            <p class="setting-description">Tus hobbies serán visibles en tu perfil</p>
          </div>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" v-model="formData.show_hobbies" />
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>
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
import { updateProfile } from '../../services/profile'

const props = defineProps({
  profile: {
    type: Object,
    default: () => ({})
  },
  settings: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['updatedProfile', 'updatedSettings'])

const defaultForm = () => ({
  show_name: true,
  show_email: true,
  show_matricula: true,
  show_birthday: true,
  show_bio: true,
  show_genero: true,
  show_ubicacion: true,
  show_website: true,
  show_sentimental: true,
  show_actividad: true,
  show_hobbies: true,
})

const formData = ref(defaultForm())
const initialData = ref(defaultForm())

const loading = ref(false)
const error = ref(null)
const success = ref(null)

// Cargar datos cuando cambian los props (solo del perfil — los settings de cuenta están en General)
watch(() => props.profile, (newProfile) => {
  if (newProfile) {
    // El backend devuelve { user: {...}, profile: {...} }, así que la data está dentro de .profile
    // Si SettingsView manda el objeto completo, leemos .profile. Si ya es el profile, lo usamos directo.
    const pData = newProfile.profile || newProfile

    const loaded = {
      show_name: pData.show_name ?? true,
      show_email: pData.show_email ?? true,
      show_matricula: pData.show_matricula ?? true,
      show_birthday: pData.show_birthday ?? true,
      show_bio: pData.show_bio ?? true,
      show_genero: pData.show_genero ?? true,
      show_ubicacion: pData.show_ubicacion ?? true,
      show_website: pData.show_website ?? true,
      show_sentimental: pData.show_sentimental ?? true,
      show_actividad: pData.show_actividad ?? true,
      show_hobbies: pData.show_hobbies ?? true,
    }
    formData.value = { ...loaded }
    initialData.value = { ...loaded }
  }
}, { immediate: true, deep: true })

const resetForm = () => {
  formData.value = { ...initialData.value }
  error.value = null
  success.value = null
}

const handleSubmit = async () => {
  error.value = null
  success.value = null
  loading.value = true

  try {
    // Solo actualiza la visibilidad del perfil (campos show_*)
    const profileRes = await updateProfile(formData.value)
    
    success.value = 'Configuración de privacidad actualizada correctamente'
    initialData.value = { ...formData.value }
    emit('updatedProfile', profileRes?.profile || profileRes)

    setTimeout(() => { success.value = null }, 3000)
  } catch (err) {
    console.error('Error al actualizar privacidad:', err)
    error.value = err.response?.data?.message || 'Error al guardar cambios'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.privacy-settings {
  max-width: 800px;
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
  gap: 2rem;
}

.settings-section {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.section-subtitle {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0;
}

.section-note {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0 0 0.5rem 0;
  line-height: 1.5;
}

.section-note em {
  display: block;
  margin-top: 0.25rem;
  opacity: 0.85;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  background: var(--bg-layout);
  border-radius: 8px;
  gap: 2rem;
  transition: background 0.2s;
}

.setting-item:hover {
  background: var(--hover-bg);
}

.setting-info {
  flex: 1;
}

.setting-label {
  font-size: 0.95rem;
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
  flex-shrink: 0;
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
  box-shadow: 0 2px 4px var(--shadow-color);
}

.toggle-switch input:checked + .toggle-slider {
  background-color: var(--primary-color);
}

.toggle-switch input:checked + .toggle-slider:before {
  transform: translateX(24px);
}

.toggle-switch input:focus + .toggle-slider {
  box-shadow: 0 0 0 3px rgba(0, 180, 157, 0.2);
}

/* Messages */
.error-msg, .success-msg {
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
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
  padding-top: 1.5rem;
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
  opacity: 0.9;
  transform: translateY(-1px);
}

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
  .privacy-settings {
    max-width: 100%;
  }

  .setting-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
    padding: 1rem;
  }

  .setting-control {
    width: 100%;
    justify-content: flex-end;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .btn-primary, .btn-cancel {
    width: 100%;
    text-align: center;
  }
}
</style>


