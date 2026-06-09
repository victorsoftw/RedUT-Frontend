<!-- frontend/src/components/Settings/AccountSettings.vue -->
<template>
  <div class="account-settings">
    <h2 class="section-title">Cuenta</h2>
    <p class="section-description">Administra la información de tu cuenta</p>

    <!-- Información personal -->
    <div class="account-section">
      <h3 class="subsection-title">Información personal</h3>
      
      <form @submit.prevent="handleUpdateProfile" class="profile-form">
        
        <div class="form-row">
          <div class="form-group">
            <label for="name">Nombre completo</label>
            <input
              id="name"
              v-model="profileForm.name"
              type="text"
              placeholder="Tu nombre completo"
              required
            />
          </div>

          <div class="form-group">
            <label for="username">Nombre de usuario</label>
            <input
              id="username"
              v-model="profileForm.username"
              type="text"
              placeholder="@usuario"
              required
            />
          </div>
        </div>

        <div class="form-group">
          <label for="email">Correo electrónico</label>
          <input
            id="email"
            v-model="profileForm.email"
            type="email"
            placeholder="tu@email.com"
            required
          />
          <small class="input-hint">
            Recibirás un correo de confirmación si cambias tu email
          </small>
        </div>

        <div class="form-group">
          <label for="bio">Biografía</label>
          <textarea
            id="bio"
            v-model="profileForm.bio"
            rows="4"
            placeholder="Cuéntanos algo sobre ti..."
            maxlength="300"
          ></textarea>
          <small class="input-hint">
            {{ profileForm.bio?.length || 0 }}/300 caracteres
          </small>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="phone">Teléfono (opcional)</label>
            <input
              id="phone"
              v-model="profileForm.phone"
              type="tel"
              placeholder="+52 123 456 7890"
            />
          </div>

          <div class="form-group">
            <label for="birthday">Fecha de nacimiento</label>
            <input
              id="birthday"
              v-model="profileForm.birthday"
              type="date"
            />
          </div>
        </div>

        <div v-if="profileError" class="error-msg">{{ profileError }}</div>
        <div v-if="profileSuccess" class="success-msg">{{ profileSuccess }}</div>

        <button type="submit" class="btn-primary" :disabled="loadingProfile">
          {{ loadingProfile ? 'Guardando...' : 'Guardar cambios' }}
        </button>

      </form>
    </div>

    <!-- Email de verificación -->
    <div v-if="!emailVerified" class="account-section warning-section">
      <div class="warning-content">
        <div class="warning-icon"><AlertTriangle class="w-8 h-8" /></div>
        <div class="warning-text">
          <h3 class="subsection-title">Verifica tu correo electrónico</h3>
          <p class="subsection-description">
            Tu cuenta no está verificada. Por favor verifica tu correo para acceder a todas las funciones.
          </p>
        </div>
        <button 
          class="btn-secondary" 
          @click="sendVerificationEmail"
          :disabled="loadingVerification"
        >
          {{ loadingVerification ? 'Enviando...' : 'Enviar email' }}
        </button>
      </div>
    </div>

    <!-- Estadísticas de cuenta -->
    <div class="account-section">
      <h3 class="subsection-title">Estadísticas de tu cuenta</h3>
      
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon"><FileText class="w-6 h-6" /></div>
          <div class="stat-content">
            <p class="stat-value">{{ accountStats.posts }}</p>
            <p class="stat-label">Publicaciones</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon"><Users class="w-6 h-6" /></div>
          <div class="stat-content">
            <p class="stat-value">{{ accountStats.friends }}</p>
            <p class="stat-label">Amigos</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon"><Calendar class="w-6 h-6" /></div>
          <div class="stat-content">
            <p class="stat-value">{{ accountStats.memberSince }}</p>
            <p class="stat-label">Miembro desde</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon"><HardDrive class="w-6 h-6" /></div>
          <div class="stat-content">
            <p class="stat-value">{{ accountStats.storageUsed }}</p>
            <p class="stat-label">Almacenamiento</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Descargar datos -->
    <div class="account-section">
      <h3 class="subsection-title">Descargar tus datos</h3>
      <p class="subsection-description">
        Descarga una copia de toda tu información en RedUT
      </p>

      <button 
        class="btn-secondary" 
        @click="requestDataDownload"
        :disabled="loadingDownload"
      >
        <span class="btn-icon"><Download class="w-4 h-4" style="margin-right:0.5rem;" /></span>
        {{ loadingDownload ? 'Procesando...' : 'Solicitar descarga' }}
      </button>

      <p class="info-text">
        Te enviaremos un correo con un enlace de descarga cuando tus datos estén listos
      </p>
    </div>

    <!-- Zona de peligro -->
    <div class="account-section danger-section">
      <h3 class="subsection-title danger-title">Zona de peligro</h3>
      
      <div class="danger-actions">
        <div class="danger-item">
          <div class="danger-info">
            <h4>Desactivar cuenta temporalmente</h4>
            <p>Tu cuenta será ocultada pero podrás reactivarla en cualquier momento</p>
          </div>
          <button class="btn-warning" @click="showDeactivateModal = true">
            Desactivar
          </button>
        </div>

        <div class="danger-divider"></div>

        <div class="danger-item">
          <div class="danger-info">
            <h4>Eliminar cuenta permanentemente</h4>
            <p>Esta acción no se puede deshacer. Toda tu información será eliminada.</p>
          </div>
          <button class="btn-danger" @click="showDeleteModal = true">
            Eliminar cuenta
          </button>
        </div>
      </div>
    </div>

    <!-- Modal de confirmación de desactivación -->
    <div v-if="showDeactivateModal" class="modal-overlay" @click.self="showDeactivateModal = false">
      <div class="modal-content">
        <h3 class="modal-title">¿Desactivar tu cuenta?</h3>
        <p class="modal-description">
          Tu perfil será ocultado y tus publicaciones no serán visibles. 
          Podrás reactivar tu cuenta iniciando sesión nuevamente.
        </p>
        
        <div class="form-group">
          <label for="deactivate-password">Confirma tu contraseña</label>
          <input
            id="deactivate-password"
            v-model="deactivatePassword"
            type="password"
            placeholder="Tu contraseña actual"
          />
        </div>

        <div class="modal-actions">
          <button class="btn-secondary" @click="showDeactivateModal = false">
            Cancelar
          </button>
          <button 
            class="btn-warning" 
            @click="handleDeactivateAccount"
            :disabled="loadingDeactivate || !deactivatePassword"
          >
            {{ loadingDeactivate ? 'Desactivando...' : 'Confirmar desactivación' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal de confirmación de eliminación -->
    <div v-if="showDeleteModal" class="modal-overlay" @click.self="closeDeleteModal">
      <div class="modal-content">
        <h3 class="modal-title danger-title"><AlertTriangle class="w-6 h-6 inline-icon" /> Eliminar cuenta permanentemente</h3>
        
        <template v-if="deleteStep === 1">
          <p class="modal-description">
            Esta acción es <strong>irreversible</strong>. Se eliminará toda tu información personal, publicaciones y conexiones.
          </p>
          <div class="form-group">
            <label for="delete-password">Confirma tu contraseña para continuar</label>
            <input
              id="delete-password"
              v-model="deletePassword"
              type="password"
              placeholder="Tu contraseña actual"
            />
          </div>
          <div class="modal-actions">
            <button class="btn-secondary" @click="closeDeleteModal">Cancelar</button>
            <button 
              class="btn-danger" 
              @click="handleDeleteRequest"
              :disabled="loadingDeleteRequest || !deletePassword"
            >
              {{ loadingDeleteRequest ? 'Enviando...' : 'Enviar código por correo' }}
            </button>
          </div>
        </template>

        <template v-else>
          <p class="modal-description">
            Hemos enviado un código de 6 dígitos a tu correo. Ingrésalo a continuación para confirmar la eliminación de tu cuenta.
          </p>
          <div class="form-group">
            <label for="delete-code">Código de verificación (2FA)</label>
            <input
              id="delete-code"
              v-model="deleteCode"
              type="text"
              placeholder="000000"
              maxlength="6"
            />
          </div>
          <div class="modal-actions">
            <button class="btn-secondary" @click="deleteStep = 1">Volver</button>
            <button 
              class="btn-danger" 
              @click="handleDeleteAccount"
              :disabled="loadingDelete || deleteCode.length !== 6"
            >
              {{ loadingDelete ? 'Eliminando...' : 'Eliminar permanentemente' }}
            </button>
          </div>
        </template>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../../services/api'
import { AlertTriangle, FileText, Users, Calendar, HardDrive, Download } from 'lucide-vue-next'

const router = useRouter()

// Formulario de perfil
const profileForm = ref({
  name: '',
  username: '',
  email: '',
  bio: '',
  phone: '',
  birthday: ''
})

// Estados
const emailVerified = ref(true)
const loadingProfile = ref(false)
const loadingVerification = ref(false)
const loadingDownload = ref(false)
const loadingDeactivate = ref(false)
const loadingDelete = ref(false)
const profileError = ref(null)
const profileSuccess = ref(null)

// Modales
const showDeactivateModal = ref(false)
const deactivatePassword = ref('')

const showDeleteModal = ref(false)
const deleteStep = ref(1)
const deletePassword = ref('')
const deleteCode = ref('')
const loadingDeleteRequest = ref(false)

// Estadísticas
const accountStats = ref({
  posts: 0,
  friends: 0,
  memberSince: '-',
  storageUsed: '0 MB'
})

onMounted(() => {
  loadAccountData()
  loadAccountStats()
})

const loadAccountData = async () => {
  try {
    const response = await api.get('/user') // o /auth/user según tu setup final, pero en router se usa /user
    const userData = response.data

    profileForm.value = {
      name: userData.name || '',
      username: userData.username || '',
      email: userData.email || '',
      bio: userData.bio || '',
      phone: userData.phone || '',
      birthday: userData.birthday || ''
    }

    emailVerified.value = userData.email_verified || false
  } catch (error) {
    console.error('Error al cargar datos de cuenta:', error)
  }
}

const loadAccountStats = async () => {
  try {
    const response = await api.get('/user/stats')
    const stats = response.data

    accountStats.value = {
      posts: stats.posts_count || 0,
      friends: stats.friends_count || 0,
      memberSince: formatMemberSince(stats.created_at),
      storageUsed: formatStorage(stats.storage_used || 0)
    }
  } catch (error) {
    console.error('Error al cargar estadísticas:', error)
  }
}

const formatMemberSince = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
  return `${months[date.getMonth()]} ${date.getFullYear()}`
}

const formatStorage = (bytes) => {
  if (bytes === 0) return '0 MB'
  const mb = (bytes / (1024 * 1024)).toFixed(1)
  return `${mb} MB`
}

const handleUpdateProfile = async () => {
  profileError.value = null
  profileSuccess.value = null
  loadingProfile.value = true

  try {
    await api.put('/perfil', profileForm.value)
    profileSuccess.value = 'Perfil actualizado correctamente'

    setTimeout(() => {
      profileSuccess.value = null
    }, 5000)
  } catch (err) {
    console.error('Error al actualizar perfil:', err)
    profileError.value = err.response?.data?.message || 'Error al actualizar el perfil'
  } finally {
    loadingProfile.value = false
  }
}

const sendVerificationEmail = async () => {
  loadingVerification.value = true

  try {
    await api.post('/email/verification-notification')
    alert('Email de verificación enviado. Revisa tu bandeja de entrada.')
  } catch (error) {
    console.error('Error al enviar email:', error)
    alert('Error al enviar el email de verificación')
  } finally {
    loadingVerification.value = false
  }
}

const requestDataDownload = async () => {
  loadingDownload.value = true

  try {
    await api.post('/user/data-export')
    alert('Solicitud enviada. Te notificaremos por email cuando tus datos estén listos para descargar.')
  } catch (error) {
    console.error('Error al solicitar descarga:', error)
    alert('Error al solicitar la descarga de datos')
  } finally {
    loadingDownload.value = false
  }
}

const handleDeactivateAccount = async () => {
  if (!deactivatePassword.value) return
  loadingDeactivate.value = true

  try {
    await api.post('/desactivar-cuenta', { password: deactivatePassword.value })
    alert('Cuenta desactivada. Esperamos verte pronto.')
    localStorage.removeItem('access_token')
    router.push('/login')
  } catch (error) {
    console.error('Error al desactivar cuenta:', error)
    alert(error.response?.data?.message || 'Error al desactivar la cuenta')
  } finally {
    loadingDeactivate.value = false
    showDeactivateModal.value = false
    deactivatePassword.value = ''
  }
}

const handleDeleteRequest = async () => {
  if (!deletePassword.value) return
  loadingDeleteRequest.value = true

  try {
    await api.post('/eliminar-cuenta/solicitar', { password: deletePassword.value })
    deleteStep.value = 2
    alert('Se ha enviado un código de seguridad a tu correo electrónico.')
  } catch (error) {
    console.error('Error al solicitar eliminación:', error)
    alert(error.response?.data?.message || 'Error al solicitar la eliminación')
  } finally {
    loadingDeleteRequest.value = false
  }
}

const handleDeleteAccount = async () => {
  if (deleteCode.value.length !== 6) return
  loadingDelete.value = true

  try {
    await api.delete('/eliminar-cuenta', { data: { code: deleteCode.value } })
    alert('Tu cuenta ha sido eliminada permanentemente.')
    localStorage.removeItem('access_token')
    router.push('/')
  } catch (error) {
    console.error('Error al eliminar cuenta:', error)
    alert(error.response?.data?.message || 'El código es incorrecto o ha expirado')
  } finally {
    loadingDelete.value = false
    closeDeleteModal()
  }
}

const closeDeleteModal = () => {
  showDeleteModal.value = false
  deleteStep.value = 1
  deletePassword.value = ''
  deleteCode.value = ''
}
</script>

<style scoped>
.account-settings {
  max-width: 700px;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0 0 0.5rem 0;
}

.w-4 { width: 1rem; }
.h-4 { height: 1rem; }
.w-6 { width: 1.5rem; }
.h-6 { height: 1.5rem; }
.w-8 { width: 2rem; }
.h-8 { height: 2rem; }
.inline-icon { display: inline-block; vertical-align: middle; margin-top: -4px; margin-right: 4px; }

.section-description {
  font-size: 0.95rem;
  color: var(--text-secondary);
  margin: 0 0 2rem 0;
}

/* Account Sections */
.account-section {
  padding: 1.5rem;
  background: var(--bg-layout);
  border-radius: 8px;
  margin-bottom: 1.5rem;
}

.account-section:last-child {
  margin-bottom: 0;
}

.subsection-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-main);
  margin: 0 0 0.5rem 0;
}

.subsection-description {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0 0 1.5rem 0;
}

/* Profile Form */
.profile-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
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

.form-group label {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-main);
}

.form-group input,
.form-group textarea {
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  font-size: 0.95rem;
  background: var(--bg-card);
  color: var(--text-main);
  font-family: inherit;
}

.form-group textarea {
  resize: vertical;
  min-height: 100px;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: var(--primary-color);
}

.input-hint {
  font-size: 0.8rem;
  color: var(--text-secondary);
}

/* Warning Section */
.warning-section {
  background: #fff3cd;
  border: 1px solid #ffc107;
}

.warning-content {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.warning-icon {
  font-size: 2rem;
  flex-shrink: 0;
}

.warning-text {
  flex: 1;
}

.warning-text .subsection-title {
  margin-bottom: 0.25rem;
}

.warning-text .subsection-description {
  margin-bottom: 0;
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: var(--bg-card);
  border-radius: 8px;
  border: 1px solid var(--border-color);
}

.stat-icon {
  font-size: 2rem;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0 0 0.25rem 0;
}

.stat-label {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0;
}

.info-text {
  color: var(--text-secondary);
  font-size: 0.85rem;
  margin-top: 1rem;
}

/* Danger Section */
.danger-section {
  background: #fff5f5;
  border: 1px solid #ffcccb;
}

.danger-title {
  color: #c41e3a;
}

.danger-actions {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.danger-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2rem;
}

.danger-info {
  flex: 1;
}

.danger-info h4 {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-main);
  margin: 0 0 0.25rem 0;
}

.danger-info p {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0;
}

.danger-divider {
  height: 1px;
  background: var(--border-color);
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

/* Buttons */
.btn-primary,
.btn-secondary,
.btn-warning,
.btn-danger {
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.95rem;
  border: none;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  white-space: nowrap;
}

.btn-primary {
  background: var(--primary-color);
  color: white;
  width: 100%;
}

.btn-primary:hover:not(:disabled) {
  background: var(--hover-bg);
}

.btn-primary:disabled {
  background: var(--border-color);
  cursor: not-allowed;
}

.btn-secondary {
  background: var(--bg-card);
  color: var(--text-main);
  border: 1px solid var(--border-color);
}

.btn-secondary:hover:not(:disabled) {
  background: var(--hover-bg);
}

.btn-secondary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-warning {
  background: #ffc107;
  color: #000;
}

.btn-warning:hover:not(:disabled) {
  background: #ffb300;
}

.btn-warning:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-danger {
  background: #c41e3a;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #a01729;
}

.btn-danger:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-icon {
  font-size: 1.1rem;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-content {
  background: var(--bg-card);
  border-radius: 12px;
  padding: 2rem;
  max-width: 500px;
  width: 100%;
  box-shadow: 0 10px 40px var(--shadow-color);
}

.modal-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0 0 1rem 0;
}

.modal-description {
  font-size: 0.95rem;
  color: var(--text-secondary);
  margin: 0 0 1.5rem 0;
  line-height: 1.5;
}

.delete-list {
  list-style: none;
  padding: 0;
  margin: 0 0 1.5rem 0;
}

.delete-list li {
  padding: 0.5rem 0;
  padding-left: 1.5rem;
  position: relative;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.delete-list li:before {
  content: '•';
  position: absolute;
  left: 0.5rem;
  color: #c41e3a;
  font-weight: bold;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

.modal-actions button {
  flex: 1;
}

/* Responsive */
@media (max-width: 640px) {
  .form-row {
    grid-template-columns: 1fr;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .danger-item {
    flex-direction: column;
    align-items: stretch;
  }

  .warning-content {
    flex-direction: column;
    text-align: center;
  }

  .btn-secondary,
  .btn-warning,
  .btn-danger {
    width: 100%;
  }

  .modal-actions {
    flex-direction: column-reverse;
  }

  .modal-actions button {
    width: 100%;
  }
}
</style>


