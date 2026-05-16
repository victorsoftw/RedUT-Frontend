<!-- frontend/src/components/Settings/PrivacySettings.vue -->
<template>
  <div class="privacy-settings">
    <h2 class="section-title">Configuración de Privacidad</h2>
    <p class="section-description">Controla quién puede ver tu información y actividad</p>

    <form @submit.prevent="handleSubmit" class="settings-form">
      
      <!-- SECCIÓN: VISIBILIDAD DEL PERFIL -->
      <div class="settings-section">
        <h3 class="section-subtitle">Visibilidad del perfil</h3>
        <p class="section-note">Controla qué información es visible en tu perfil público</p>

        <!-- Nombre completo - CORRECTO -->
        <div class="setting-item">
          <div class="setting-info">
            <h4 class="setting-label">Mostrar nombre completo</h4>
            <p class="setting-description">Tu nombre y apellidos serán visibles en tu perfil. Tu @username siempre es visible y no se puede ocultar.</p>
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
            <p class="setting-description">Tu correo @utdelacosta.edu.mx será visible en tu perfil</p>
          </div>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" v-model="formData.show_email" />
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>

        <!-- Matrícula - NUEVO -->
        <div class="setting-item">
          <div class="setting-info">
            <h4 class="setting-label">Mostrar matrícula</h4>
            <p class="setting-description">Tu número de matrícula será visible en tu perfil (no se puede editar, es generada automáticamente)</p>
          </div>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" v-model="formData.show_matricula" />
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>

        <!-- Teléfono -->
        <div class="setting-item">
          <div class="setting-info">
            <h4 class="setting-label">Mostrar teléfono</h4>
            <p class="setting-description">Tu número de teléfono será visible si lo agregaste</p>
          </div>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" v-model="formData.show_phone" />
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>

        <!-- Cumpleaños -->
        <div class="setting-item">
          <div class="setting-info">
            <h4 class="setting-label">Mostrar cumpleaños</h4>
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

      <!-- SECCIÓN: CONFIGURACIÓN DE CUENTA -->
      <div class="settings-section">
        <h3 class="section-subtitle">Configuración de cuenta</h3>
        <p class="section-note">Opciones generales de privacidad</p>

        <!-- Cuenta privada -->
        <div class="setting-item">
          <div class="setting-info">
            <h4 class="setting-label">Cuenta privada</h4>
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
            <h4 class="setting-label">Permitir solicitudes de amistad</h4>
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
            <h4 class="setting-label">Permitir etiquetado</h4>
            <p class="setting-description">Permite que otros usuarios te etiqueten en publicaciones</p>
          </div>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" v-model="formData.allow_tagging" />
              <span class="toggle-slider"></span>
            </label>
          </div>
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
import { updateProfile } from '../../services/profile'
import { updateSettings } from '../../services/settings'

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

const formData = ref({
  // Visibilidad del perfil
  show_name: true,
  show_email: true,
  show_matricula: true, // NUEVO
  show_phone: false,
  show_birthday: true,
  show_bio: true,
  show_genero: true,
  show_ubicacion: true,
  show_website: true,
  show_sentimental: true,
  show_actividad: true,
  show_hobbies: true,
  // Configuración de cuenta
  private_account: false,
  allow_friend_requests: true,
  allow_tagging: true
})

const loading = ref(false)
const error = ref(null)
const success = ref(null)

// Cargar datos cuando cambian los props
watch(() => [props.profile, props.settings], ([newProfile, newSettings]) => {
  if (newProfile) {
    formData.value = { 
      ...formData.value, 
      show_name: newProfile.show_name ?? true,
      show_email: newProfile.show_email ?? true,
      show_matricula: newProfile.show_matricula ?? true,
      show_phone: newProfile.show_phone ?? false,
      show_birthday: newProfile.show_birthday ?? true,
      show_bio: newProfile.show_bio ?? true,
      show_genero: newProfile.show_genero ?? true,
      show_ubicacion: newProfile.show_ubicacion ?? true,
      show_website: newProfile.show_website ?? true,
      show_sentimental: newProfile.show_sentimental ?? true,
      show_actividad: newProfile.show_actividad ?? true,
      show_hobbies: newProfile.show_hobbies ?? true
    }
  }
  if (newSettings) {
    formData.value = {
      ...formData.value,
      private_account: newSettings.private_account ?? false,
      allow_friend_requests: newSettings.allow_friend_requests ?? true,
      allow_tagging: newSettings.allow_tagging ?? true
    }
  }
}, { immediate: true })

const handleSubmit = async () => {
  error.value = null
  success.value = null
  loading.value = true

  try {
    const profileData = {
      show_name: formData.value.show_name,
      show_email: formData.value.show_email,
      show_matricula: formData.value.show_matricula,
      show_phone: formData.value.show_phone,
      show_birthday: formData.value.show_birthday,
      show_bio: formData.value.show_bio,
      show_genero: formData.value.show_genero,
      show_ubicacion: formData.value.show_ubicacion,
      show_website: formData.value.show_website,
      show_sentimental: formData.value.show_sentimental,
      show_actividad: formData.value.show_actividad,
      show_hobbies: formData.value.show_hobbies
    }
    
    const settingsData = {
      private_account: formData.value.private_account,
      allow_friend_requests: formData.value.allow_friend_requests,
      allow_tagging: formData.value.allow_tagging
    }

    const [profileRes, settingsRes] = await Promise.all([
      updateProfile(profileData),
      updateSettings(settingsData)
    ])
    
    success.value = 'Configuración de privacidad actualizada correctamente'
    emit('updatedProfile', profileRes?.profile || profileRes)
    emit('updatedSettings', settingsRes?.settings || settingsRes?.data || settingsData)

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
  gap: 1rem;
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
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem;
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

.error-msg,
.success-msg {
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
  background: var(--hover-bg);
  transform: translateY(-1px);
  box-shadow: 0 4px 8px var(--shadow-color);
}

.btn-primary:disabled {
  background: var(--border-color);
  cursor: not-allowed;
  transform: none;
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
    justify-content: stretch;
  }

  .btn-primary {
    width: 100%;
  }
}
</style>