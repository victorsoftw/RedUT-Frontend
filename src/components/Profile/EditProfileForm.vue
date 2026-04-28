<!-- frontend/src/components/Profile/EditProfileForm.vue -->
<template>
  <div class="edit-profile-form">
    <div class="form-card">
      <h3 class="form-title">Editar Perfil</h3>
      
      <form @submit.prevent="handleSubmit">
        
        <!-- Información básica -->
        <div class="form-section">
          <h4 class="section-title">Información básica</h4>
          
          <div class="form-row">
            <div class="form-group">
              <label for="nombre">Nombre *</label>
              <input
                id="nombre"
                v-model="formData.nombre"
                type="text"
                placeholder="Tu nombre"
                required
                minlength="1"
                maxlength="50"
              />
              <p class="field-hint">Este campo es obligatorio, pero puedes ocultarlo en la configuración de privacidad</p>
            </div>

            <div class="form-group">
              <label for="apellidos">Apellidos</label>
              <input
                id="apellidos"
                v-model="formData.apellidos"
                type="text"
                placeholder="Tus apellidos (opcional)"
              />
              <p class="field-hint">Puedes dejarlo en blanco o configurar su privacidad abajo</p>
            </div>
          </div>

          <div class="form-group">
            <label for="username">Nombre de usuario (username) *</label>
            <div class="username-input-group">
              <span class="username-prefix">@</span>
              <input
                id="username"
                v-model="formData.username"
                type="text"
                placeholder="username"
                pattern="[a-zA-Z0-9_-]+"
                minlength="6"
                maxlength="30"
                required
              />
            </div>
            <p class="field-hint">Solo letras, números, guiones y guiones bajos. Mínimo 6 caracteres. Siempre visible.</p>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="birthday">Fecha de nacimiento</label>
              <input
                id="birthday"
                v-model="formData.birthday"
                type="date"
              />
            </div>

            <div class="form-group">
              <label for="genero">Género</label>
              <select id="genero" v-model="formData.genero">
                <option value="">Selecciona...</option>
                <option value="masculino">Masculino</option>
                <option value="femenino">Femenino</option>
                <option value="otro">Otro</option>
                <option value="prefiero_no_decir">Prefiero no decir</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label for="description">Biografía</label>
            <textarea
              id="description"
              v-model="formData.description"
              rows="4"
              placeholder="Cuéntanos sobre ti..."
              maxlength="500"
            ></textarea>
            <p class="char-counter">{{ formData.description?.length || 0 }}/500</p>
          </div>
        </div>

        <!-- Contacto -->
        <div class="form-section">
          <h4 class="section-title">Contacto</h4>
          
          <div class="form-group">
            <label for="telefono">Teléfono</label>
            <input
              id="telefono"
              v-model="formData.telefono"
              type="tel"
              placeholder="+52 123 456 7890"
            />
          </div>

          <div class="form-group">
            <label for="ubicacion">Ubicación</label>
            <input
              id="ubicacion"
              v-model="formData.ubicacion"
              type="text"
              placeholder="Ciudad, Estado"
            />
          </div>

          <div class="form-group">
            <label for="website">Sitio web</label>
            <input
              id="website"
              v-model="formData.website"
              type="url"
              placeholder="https://tusitio.com"
            />
          </div>
        </div>

        <!-- Estado sentimental y actividades -->
        <div class="form-section">
          <h4 class="section-title">Intereses</h4>
          
          <div class="form-row">
            <div class="form-group">
              <label for="sentimental_status_id">Estado sentimental</label>
              <select id="sentimental_status_id" v-model="formData.sentimental_status_id">
                <option :value="null">Selecciona...</option>
                <option 
                  v-for="status in sentimentalStatuses" 
                  :key="status.id" 
                  :value="status.id"
                >
                  {{ status.status }}
                </option>
              </select>
            </div>

            <div class="form-group">
              <label for="actividad_extracurricular_id">Actividad extracurricular</label>
              <select id="actividad_extracurricular_id" v-model="formData.actividad_extracurricular_id">
                <option :value="null">Selecciona...</option>
                <option 
                  v-for="activity in extracurricularActivities" 
                  :key="activity.id" 
                  :value="activity.id"
                >
                  {{ activity.nombre }}
                </option>
              </select>
            </div>
          </div>
        </div>

        <!-- Privacidad - CORREGIDO -->
        <div class="form-section">
          <h4 class="section-title">Configuración de privacidad</h4>
          <p class="section-description">Selecciona qué información deseas mostrar en tu perfil público</p>
          
          <div class="privacy-options">
            
            <!-- NUEVO: Mostrar nombre completo -->
            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.show_name" :true-value="true" :false-value="false" />
              <span>Mostrar mi nombre completo</span>
            </label>

            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.show_email" :true-value="true" :false-value="false" />
              <span>Mostrar mi email</span>
            </label>

            <!-- NUEVO: Mostrar matrícula -->
            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.show_matricula" :true-value="true" :false-value="false" />
              <span>Mostrar mi matrícula</span>
            </label>

            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.show_phone" :true-value="true" :false-value="false" />
              <span>Mostrar mi teléfono</span>
            </label>

            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.show_birthday" :true-value="true" :false-value="false" />
              <span>Mostrar mi fecha de nacimiento</span>
            </label>

            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.show_bio" :true-value="true" :false-value="false" />
              <span>Mostrar mi biografía</span>
            </label>

            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.show_genero" :true-value="true" :false-value="false" />
              <span>Mostrar mi género</span>
            </label>

            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.show_ubicacion" :true-value="true" :false-value="false" />
              <span>Mostrar mi ubicación</span>
            </label>

            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.show_website" :true-value="true" :false-value="false" />
              <span>Mostrar mi sitio web</span>
            </label>

            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.show_sentimental" :true-value="true" :false-value="false" />
              <span>Mostrar mi estado sentimental</span>
            </label>

            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.show_actividad" :true-value="true" :false-value="false" />
              <span>Mostrar mi actividad extracurricular</span>
            </label>

            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.show_hobbies" :true-value="true" :false-value="false" />
              <span>Mostrar mis hobbies</span>
            </label>
          </div>

          <p class="privacy-note">
            ℹ️ Tu @username, universidad, dirección académica y carrera siempre serán visibles
          </p>
        </div>

        <!-- Mensajes de error/éxito -->
        <div v-if="error" class="error-msg">{{ error }}</div>
        <div v-if="success" class="success-msg">{{ success }}</div>

        <!-- Botones -->
        <div class="form-actions">
          <button type="button" class="btn-secondary" @click="$emit('cancel')">
            Cancelar
          </button>
          <button type="submit" class="btn-primary" :disabled="loading">
            {{ loading ? 'Guardando...' : 'Guardar cambios' }}
          </button>
        </div>

      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { updateProfile, getSentimentalStatuses, getExtracurricularActivities } from '../../services/profile'

const props = defineProps({
  profile: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['updated', 'cancel'])

const formData = ref({
  nombre: '',
  apellidos: '',
  username: '',
  birthday: '',
  genero: '',
  description: '',
  telefono: '',
  ubicacion: '',
  website: '',
  sentimental_status_id: null,
  actividad_extracurricular_id: null,
  show_name: true,        // NUEVO
  show_email: true,
  show_matricula: true,   // NUEVO
  show_phone: false,
  show_birthday: true,
  show_bio: true,
  show_genero: true,
  show_ubicacion: true,
  show_website: true,
  show_sentimental: true,
  show_actividad: true,
  show_hobbies: true
})

const sentimentalStatuses = ref([])
const extracurricularActivities = ref([])
const loading = ref(false)
const error = ref(null)
const success = ref(null)

onMounted(async () => {
  console.log('🔵 Props recibidos:', props.profile)
  
  if (props.profile) {
    // Datos básicos del usuario
    formData.value.nombre = props.profile.nombre || ''
    formData.value.apellidos = props.profile.apellidos || ''
    formData.value.username = props.profile.username || ''
    
    // Datos del perfil
    formData.value.birthday = props.profile.birthday || ''
    formData.value.genero = props.profile.genero || ''
    formData.value.description = props.profile.description || ''
    formData.value.telefono = props.profile.telefono || ''
    formData.value.ubicacion = props.profile.ubicacion || ''
    formData.value.website = props.profile.website || ''
    formData.value.sentimental_status_id = props.profile.sentimental_status_id || null
    formData.value.actividad_extracurricular_id = props.profile.actividad_extracurricular_id || null
    
    // Privacidad - CORREGIDO
    formData.value.show_name = Boolean(props.profile.show_name ?? true)           // NUEVO
    formData.value.show_email = Boolean(props.profile.show_email ?? true)
    formData.value.show_matricula = Boolean(props.profile.show_matricula ?? true) // NUEVO
    formData.value.show_phone = Boolean(props.profile.show_phone ?? false)
    formData.value.show_birthday = Boolean(props.profile.show_birthday ?? true)
    formData.value.show_bio = Boolean(props.profile.show_bio ?? true)
    formData.value.show_genero = Boolean(props.profile.show_genero ?? true)
    formData.value.show_ubicacion = Boolean(props.profile.show_ubicacion ?? true)
    formData.value.show_website = Boolean(props.profile.show_website ?? true)
    formData.value.show_sentimental = Boolean(props.profile.show_sentimental ?? true)
    formData.value.show_actividad = Boolean(props.profile.show_actividad ?? true)
    formData.value.show_hobbies = Boolean(props.profile.show_hobbies ?? true)
  }

  await loadOptions()
})

const loadOptions = async () => {
  try {
    const statusResponse = await getSentimentalStatuses()
    sentimentalStatuses.value = statusResponse

    const activitiesResponse = await getExtracurricularActivities()
    extracurricularActivities.value = activitiesResponse
  } catch (err) {
    console.error('Error al cargar opciones:', err)
  }
}

const handleSubmit = async () => {
  error.value = null
  success.value = null
  loading.value = true

  try {
    const dataToSend = { ...formData.value }
    
    // Validar username (mínimo 6 caracteres)
    if (!dataToSend.username || dataToSend.username.length < 6) {
      error.value = 'El username debe tener al menos 6 caracteres'
      loading.value = false
      return
    }
    
    // Convertir valores vacíos de select a null
    if (dataToSend.sentimental_status_id === '') {
      dataToSend.sentimental_status_id = null
    }
    if (dataToSend.actividad_extracurricular_id === '') {
      dataToSend.actividad_extracurricular_id = null
    }

    // Asegurar que los booleanos se envíen correctamente
    dataToSend.show_name = Boolean(dataToSend.show_name)           // NUEVO
    dataToSend.show_email = Boolean(dataToSend.show_email)
    dataToSend.show_matricula = Boolean(dataToSend.show_matricula) // NUEVO
    dataToSend.show_phone = Boolean(dataToSend.show_phone)
    dataToSend.show_birthday = Boolean(dataToSend.show_birthday)
    dataToSend.show_bio = Boolean(dataToSend.show_bio)
    dataToSend.show_genero = Boolean(dataToSend.show_genero)
    dataToSend.show_ubicacion = Boolean(dataToSend.show_ubicacion)
    dataToSend.show_website = Boolean(dataToSend.show_website)
    dataToSend.show_sentimental = Boolean(dataToSend.show_sentimental)
    dataToSend.show_actividad = Boolean(dataToSend.show_actividad)
    dataToSend.show_hobbies = Boolean(dataToSend.show_hobbies)

    console.log('📤 Datos a enviar:', dataToSend)

    const response = await updateProfile(dataToSend)
    
    console.log('✅ Respuesta del servidor:', response)
    
    // Actualizar localStorage
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}')
    currentUser.nombre = dataToSend.nombre
    currentUser.apellidos = dataToSend.apellidos
    currentUser.username = dataToSend.username
    localStorage.setItem('user', JSON.stringify(currentUser))
    
    success.value = 'Perfil actualizado correctamente'
    emit('updated', response.profile)

    setTimeout(() => {
      success.value = null
    }, 3000)

  } catch (err) {
    console.error('❌ Error al actualizar perfil:', err)
    error.value = err.response?.data?.message || 'Error al actualizar el perfil'
    
    if (err.response?.data?.errors) {
      const errors = Object.values(err.response.data.errors).flat()
      error.value = errors.join(', ')
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.edit-profile-form {
  width: 100%;
}

.form-card {
  background: var(--bg-card);
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 1px 2px var(--shadow-color);
}

.form-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0 0 1.5rem 0;
}

.form-section {
  margin-bottom: 2rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid var(--border-color);
}

.form-section:last-of-type {
  border-bottom: none;
  margin-bottom: 1.5rem;
}

.section-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-main);
  margin: 0 0 0.5rem 0;
}

.section-description {
  font-size: 0.9rem;
  color: var(--text-secondary);
  margin: 0 0 1rem 0;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

label {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-main);
}

input,
select,
textarea {
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  font-size: 0.95rem;
  font-family: inherit;
  background: var(--bg-card);
  color: var(--text-main);
  transition: border-color 0.2s;
}

input:focus,
select:focus,
textarea:focus {
  outline: none;
  border-color: var(--primary-color);
}

input:disabled {
  background: var(--bg-layout);
  color: var(--text-secondary);
  cursor: not-allowed;
}

textarea {
  resize: vertical;
  min-height: 100px;
}

.field-hint {
  font-size: 0.8rem;
  color: var(--text-secondary);
  margin-top: -0.25rem;
}

.char-counter {
  text-align: right;
  font-size: 0.8rem;
  color: var(--text-secondary);
  margin-top: -0.25rem;
}

.privacy-options {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  font-size: 0.95rem;
  color: var(--text-main);
  padding: 0.5rem;
  border-radius: 6px;
  transition: background 0.2s;
}

.checkbox-label:hover {
  background: var(--hover-bg);
}

.checkbox-label input[type="checkbox"] {
  width: 20px;
  height: 20px;
  cursor: pointer;
}

.privacy-note {
  margin-top: 1rem;
  padding: 0.75rem;
  background: var(--hover-bg);
  border-left: 3px solid var(--primary-color);
  border-radius: 4px;
  font-size: 0.85rem;
  color: var(--text-main);
}

.error-msg,
.success-msg {
  padding: 0.75rem;
  border-radius: 6px;
  margin-bottom: 1rem;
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

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

.btn-primary,
.btn-secondary {
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.95rem;
  border: none;
}

.btn-primary {
  background: var(--primary-color);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: var(--hover-bg);
}

.btn-primary:disabled {
  background: var(--border-color);
  cursor: not-allowed;
}

.btn-secondary {
  background: var(--bg-layout);
  color: var(--text-main);
}

.btn-secondary:hover {
  background: var(--hover-bg);
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .btn-primary,
  .btn-secondary {
    width: 100%;
  }
}
.username-input-group {
  display: flex;
  align-items: center;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  overflow: hidden;
  transition: border-color 0.2s;
  background: var(--bg-card);
}

.username-input-group:focus-within {
  border-color: var(--primary-color);
}

.username-prefix {
  padding: 0.75rem 0 0.75rem 0.75rem;
  background: var(--bg-layout);
  color: var(--text-secondary);
  font-size: 0.95rem;
  font-weight: 600;
  border-right: 1px solid var(--border-color);
}

.username-input-group input {
  flex: 1;
  border: none;
  background: transparent;
  color: var(--text-main);
  padding: 0.75rem;
  font-size: 0.95rem;
  font-family: inherit;
}

.username-input-group input:focus {
  outline: none;
  border: none;
}

.privacy-indicator-inline {
  font-size: 0.8rem;
  margin-left: 0.5rem;
}
</style>