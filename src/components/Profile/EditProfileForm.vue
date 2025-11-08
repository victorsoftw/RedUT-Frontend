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
              <label for="nombre">Nombre</label>
              <input
                id="nombre"
                v-model="formData.nombre"
                type="text"
                placeholder="Tu nombre"
                disabled
              />
              <p class="field-hint">El nombre no se puede cambiar</p>
            </div>

            <div class="form-group">
              <label for="apellidos">Apellidos</label>
              <input
                id="apellidos"
                v-model="formData.apellidos"
                type="text"
                placeholder="Tus apellidos"
              />
            </div>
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
                <option value="">Selecciona...</option>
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
                <option value="">Selecciona...</option>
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

        <!-- Privacidad -->
        <div class="form-section">
          <h4 class="section-title">Privacidad</h4>
          
          <div class="privacy-options">
            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.show_email" />
              <span>Mostrar mi email en el perfil</span>
            </label>

            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.show_phone" />
              <span>Mostrar mi teléfono en el perfil</span>
            </label>

            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.show_birthday" />
              <span>Mostrar mi fecha de nacimiento</span>
            </label>
          </div>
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
import { ref, onMounted, defineProps, defineEmits } from 'vue'
import { updateProfile, getSentimentalStatuses, getExtracurricularActivities } from '../../services/profile'
import api from '../../services/api'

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
  birthday: '',
  genero: '',
  description: '',
  telefono: '',
  ubicacion: '',
  website: '',
  sentimental_status_id: '',
  actividad_extracurricular_id: '',
  show_email: true,
  show_phone: false,
  show_birthday: false
})

const sentimentalStatuses = ref([])
const extracurricularActivities = ref([])
const loading = ref(false)
const error = ref(null)
const success = ref(null)

// Cargar datos iniciales
onMounted(async () => {
  // Rellenar formulario con datos actuales
  if (props.profile) {
    formData.value = { ...formData.value, ...props.profile }
  }

  // Obtener usuario para nombre
  const userData = JSON.parse(localStorage.getItem('user') || '{}')
  formData.value.nombre = userData.nombre || ''

  // Cargar opciones de selects
  await loadOptions()
})

const loadOptions = async () => {
  try {
    // Cargar estados sentimentales
    const statusResponse = await api.get('/sentimental-statuses')
    sentimentalStatuses.value = statusResponse.data

    // Cargar actividades extracurriculares
    const activitiesResponse = await api.get('/actividades-extracurriculares')
    extracurricularActivities.value = activitiesResponse.data
  } catch (err) {
    console.error('Error al cargar opciones:', err)
  }
}

const handleSubmit = async () => {
  error.value = null
  success.value = null
  loading.value = true

  try {
    // Preparar datos (remover nombre que no se puede cambiar)
    const dataToSend = { ...formData.value }
    delete dataToSend.nombre

    const response = await updateProfile(dataToSend)
    
    success.value = 'Perfil actualizado correctamente'
    emit('updated', response.data)

    // Limpiar mensaje de éxito después de 3 segundos
    setTimeout(() => {
      success.value = null
    }, 3000)

  } catch (err) {
    console.error('Error al actualizar perfil:', err)
    error.value = err.response?.data?.message || 'Error al actualizar el perfil'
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
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.form-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #050505;
  margin: 0 0 1.5rem 0;
}

.form-section {
  margin-bottom: 2rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid #e4e6eb;
}

.form-section:last-of-type {
  border-bottom: none;
  margin-bottom: 1.5rem;
}

.section-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: #050505;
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
  color: #050505;
}

input,
select,
textarea {
  padding: 0.75rem;
  border: 1px solid #ccd0d5;
  border-radius: 6px;
  font-size: 0.95rem;
  font-family: inherit;
  transition: border-color 0.2s;
}

input:focus,
select:focus,
textarea:focus {
  outline: none;
  border-color: #00b49d;
}

input:disabled {
  background: #f0f2f5;
  color: #65676b;
  cursor: not-allowed;
}

textarea {
  resize: vertical;
  min-height: 100px;
}

.field-hint {
  font-size: 0.8rem;
  color: #65676b;
  margin-top: -0.25rem;
}

.char-counter {
  text-align: right;
  font-size: 0.8rem;
  color: #65676b;
  margin-top: -0.25rem;
}

/* Privacy options */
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
  color: #050505;
}

.checkbox-label input[type="checkbox"] {
  width: 20px;
  height: 20px;
  cursor: pointer;
}

/* Messages */
.error-msg,
.success-msg {
  padding: 0.75rem;
  border-radius: 6px;
  margin-bottom: 1rem;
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

/* Actions */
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
  background: #00b49d;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #009688;
}

.btn-primary:disabled {
  background: #ccd0d5;
  cursor: not-allowed;
}

.btn-secondary {
  background: #e4e6eb;
  color: #050505;
}

.btn-secondary:hover {
  background: #d8dadf;
}

/* Responsive */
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