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
            </div>

            <div class="form-group">
              <label for="apellidos">Apellidos</label>
              <input
                id="apellidos"
                v-model="formData.apellidos"
                type="text"
                placeholder="Tus apellidos (opcional)"
              />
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

        <!-- Contacto (sin teléfono) -->
        <div class="form-section">
          <h4 class="section-title">Contacto</h4>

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

        <!-- Intereses -->
        <div class="form-section">
          <h4 class="section-title">Intereses</h4>
          
          <div class="form-row">
            <!-- Estado sentimental: ahora usa ENUM directo, no FK -->
            <div class="form-group">
              <label for="estado_sentimental">Estado sentimental</label>
              <select id="estado_sentimental" v-model="formData.estado_sentimental">
                <option value="">Selecciona...</option>
                <option value="solter@">Solter@</option>
                <option value="en_relacion">En relación</option>
                <option value="casad@">Casad@</option>
                <option value="divorciad@">Divorciad@</option>
                <option value="viud@">Viud@</option>
                <option value="es_complicado">Es complicado</option>
                <option value="prefiero_no_decir">Prefiero no decir</option>
              </select>
            </div>

            <!-- Actividad extracurricular: carga desde la API -->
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
              <p v-if="activitiesError" class="field-hint field-hint--warn">{{ activitiesError }}</p>
            </div>
          </div>
        </div>

        <!-- Mensajes de error/éxito -->
        <div v-if="error" class="error-msg">{{ error }}</div>
        <div v-if="success" class="success-msg">{{ success }}</div>

        <!-- Botones -->
        <div class="form-actions">
          <h5>Puedes configurar privacidad de perfil en configuraciones, en el menu arriba a la derecha.</h5>
          <br><br>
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
import { updateProfile, getExtracurricularActivities } from '../../services/profile'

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
  ubicacion: '',
  website: '',
  // Estado sentimental ahora es ENUM directo (string), no FK
  estado_sentimental: '',
  actividad_extracurricular_id: null,
})

const extracurricularActivities = ref([])
const activitiesError = ref(null)
const loading = ref(false)
const error = ref(null)
const success = ref(null)

onMounted(async () => {
  if (props.profile) {
    // Datos básicos del usuario
    formData.value.nombre = props.profile.nombre || ''
    formData.value.apellidos = props.profile.apellidos || ''
    formData.value.username = props.profile.username || ''
    
    // Datos del perfil
    formData.value.birthday = props.profile.birthday || ''
    formData.value.genero = props.profile.genero || ''
    formData.value.description = props.profile.description || ''
    formData.value.ubicacion = props.profile.ubicacion || ''
    formData.value.website = props.profile.website || ''

    // Estado sentimental: leer como string ENUM desde el perfil
    formData.value.estado_sentimental = props.profile.estado_sentimental || ''
    formData.value.actividad_extracurricular_id = props.profile.actividad_extracurricular_id || null
  }

  await loadActivities()
})

const loadActivities = async () => {
  activitiesError.value = null
  try {
    const response = await getExtracurricularActivities()
    // La API puede devolver directamente el array o envolverlo en { data: [...] }
    extracurricularActivities.value = Array.isArray(response)
      ? response
      : (response?.data || response?.actividades || [])
  } catch (err) {
    // Si el endpoint falla (500 o 404), mostrar aviso discreto sin romper el formulario
    const status = err?.response?.status
    if (status === 500) {
      activitiesError.value = 'Las actividades no están disponibles en este momento'
    } else if (status !== 404) {
      console.warn('No se pudieron cargar las actividades extracurriculares:', err?.message)
    }
    extracurricularActivities.value = []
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
    
    // Convertir vacíos a null
    if (!dataToSend.estado_sentimental) dataToSend.estado_sentimental = null
    if (dataToSend.actividad_extracurricular_id === '') dataToSend.actividad_extracurricular_id = null

    const response = await updateProfile(dataToSend)
    
    // Actualizar localStorage
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}')
    currentUser.nombre = dataToSend.nombre
    currentUser.apellidos = dataToSend.apellidos
    currentUser.username = dataToSend.username
    localStorage.setItem('user', JSON.stringify(currentUser))
    
    success.value = 'Perfil actualizado correctamente'
    emit('updated', response.profile || response)

    setTimeout(() => { success.value = null }, 3000)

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
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-section:last-of-type {
  border-bottom: none;
  margin-bottom: 1.5rem;
}

.section-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-main);
  margin: 0;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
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
  margin: 0;
}

.field-hint--warn {
  color: #e65100;
}

.char-counter {
  text-align: right;
  font-size: 0.8rem;
  color: var(--text-secondary);
  margin: 0;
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
  opacity: 0.9;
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

/* Username field */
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
</style>


