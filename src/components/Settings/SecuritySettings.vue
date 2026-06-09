<!-- frontend/src/components/Settings/SecuritySettings.vue -->
<template>
  <div class="security-settings">
    <h2 class="section-title">Seguridad</h2>
    <p class="section-description">Protege tu cuenta con estas opciones de seguridad</p>

    <!-- 1. Cambiar contraseña -->
    <div class="security-section">
      <h3 class="subsection-title">Cambiar contraseña</h3>
      
      <form @submit.prevent="handleChangePassword" class="password-form">
        
        <div class="form-group">
          <label for="current_password">Contraseña actual</label>
          <div class="input-wrapper">
            <input
              id="current_password"
              v-model="passwordForm.current_password"
              :type="showCurrentPwd ? 'text' : 'password'"
              placeholder="Tu contraseña actual"
              required
            />
            <button type="button" class="eye-btn" @click="showCurrentPwd = !showCurrentPwd">
              <EyeOff v-if="showCurrentPwd" class="w-5 h-5 text-gray-500" />
              <Eye v-else class="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        <div class="form-group">
          <label for="new_password">Nueva contraseña</label>
          <div class="input-wrapper">
            <input
              id="new_password"
              v-model="passwordForm.new_password"
              :type="showNewPwd ? 'text' : 'password'"
              placeholder="Mínimo 6 caracteres"
              required
            />
            <button type="button" class="eye-btn" @click="showNewPwd = !showNewPwd">
              <EyeOff v-if="showNewPwd" class="w-5 h-5 text-gray-500" />
              <Eye v-else class="w-5 h-5 text-gray-500" />
            </button>
          </div>
          <!-- Indicador de fortaleza -->
          <div v-if="passwordForm.new_password" class="strength-bar">
            <div class="strength-fill" :class="passwordStrengthClass" :style="{ width: passwordStrengthWidth }"></div>
          </div>
          <small class="input-hint" v-if="passwordForm.new_password">{{ passwordStrengthLabel }}</small>
        </div>

        <div class="form-group">
          <label for="new_password_confirmation">Confirmar nueva contraseña</label>
          <div class="input-wrapper">
            <input
              id="new_password_confirmation"
              v-model="passwordForm.new_password_confirmation"
              :type="showConfirmPwd ? 'text' : 'password'"
              placeholder="Repite la nueva contraseña"
              required
              :class="{ 'input-mismatch': passwordForm.new_password_confirmation && passwordForm.new_password !== passwordForm.new_password_confirmation }"
            />
            <button type="button" class="eye-btn" @click="showConfirmPwd = !showConfirmPwd">
              <EyeOff v-if="showConfirmPwd" class="w-5 h-5 text-gray-500" />
              <Eye v-else class="w-5 h-5 text-gray-500" />
            </button>
          </div>
          <small v-if="passwordForm.new_password_confirmation && passwordForm.new_password !== passwordForm.new_password_confirmation"
            class="mismatch-hint">Las contraseñas no coinciden</small>
        </div>

        <div v-if="passwordError" class="error-msg">{{ passwordError }}</div>
        <div v-if="passwordSuccess" class="success-msg">{{ passwordSuccess }}</div>

        <div class="form-actions">
          <button type="submit" class="btn-primary" :disabled="loadingPassword">
            {{ loadingPassword ? 'Cambiando...' : 'Cambiar contraseña' }}
          </button>
        </div>

      </form>
    </div>

    <!-- 2. Dispositivos conectados (2FA ELIMINADO según el plan) -->
    <div class="security-section">
      <h3 class="subsection-title">Dispositivos conectados</h3>
      <p class="subsection-description">
        Administra los dispositivos donde has iniciado sesión
      </p>

      <div class="devices-list">
        <div v-if="loadingDevices" class="loading-devices">
          <div class="spinner"></div>
          <p>Cargando dispositivos...</p>
        </div>

        <template v-else>
          <div
            v-for="device in devices"
            :key="device.id"
            :class="['device-item', { current: device.is_current }]"
          >
            <div class="device-icon">
              <component :is="getDeviceIcon(device.device_type)" class="w-6 h-6" />
            </div>
            <div class="device-info">
              <h4>{{ device.device_name || (device.is_current ? 'Este dispositivo' : 'Dispositivo desconocido') }}</h4>
              <p>{{ device.is_current ? 'Conectado actualmente' : `Última conexión: ${formatDate(device.last_active)}` }}</p>
              <p v-if="device.location" class="device-location">
                <MapPin class="w-4 h-4 inline-icon" /> {{ device.location }}
              </p>
            </div>
            <div class="device-right">
              <span v-if="device.is_current" class="device-badge current-badge">Actual</span>
              <button v-else class="btn-revoke" @click="revokeDevice(device.id)" :disabled="loadingRevoke === device.id">
                {{ loadingRevoke === device.id ? '...' : 'Cerrar sesión' }}
              </button>
            </div>
          </div>

          <div v-if="devices.length === 0" class="device-item current">
            <div class="device-icon"><Laptop class="w-6 h-6" /></div>
            <div class="device-info">
              <h4>Este dispositivo</h4>
              <p>Conectado actualmente</p>
            </div>
            <span class="device-badge current-badge">Actual</span>
          </div>
        </template>
      </div>
    </div>

    <!-- 3. Zona de peligro -->
    <div class="security-section danger-zone">
      <h3 class="subsection-title text-danger">Zona de Peligro</h3>
      <p class="subsection-description">
        Acciones irreversibles o críticas para tu cuenta
      </p>

      <div class="danger-actions">
        <div class="danger-action-item">
          <div class="action-info">
            <h4>Desactivar cuenta</h4>
            <p>Oculta tu perfil temporalmente. Tienes 4 meses para reactivarla iniciando sesión.</p>
          </div>
          <button @click="showDeactivateModal = true" class="btn-danger-outline">Desactivar</button>
        </div>

        <div class="danger-action-item">
          <div class="action-info">
            <h4>Eliminar cuenta permanentemente</h4>
            <p>Se borrarán todos tus datos de forma definitiva. Requiere verificación por correo.</p>
          </div>
          <button @click="showDeleteModal = true" class="btn-danger">Eliminar cuenta</button>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <!-- Modal Desactivar -->
    <div v-if="showDeactivateModal" class="modal-overlay" @click.self="closeDeactivateModal">
      <div class="modal-content">
        <h3>Desactivar cuenta</h3>
        <p>Tu cuenta se ocultará y nadie podrá ver tu perfil ni tus publicaciones. Tienes 4 meses para volver a iniciar sesión y reactivarla, de lo contrario se eliminará permanentemente.</p>
        <form @submit.prevent="handleDeactivate">
          <div class="form-group">
            <label>Ingresa tu contraseña para confirmar</label>
            <input type="password" v-model="deactivatePassword" required placeholder="Tu contraseña" class="form-input" />
          </div>
          <div v-if="deactivateError" class="error-msg mt-2">{{ deactivateError }}</div>
          <div class="modal-actions">
            <button type="button" class="btn-secondary" @click="closeDeactivateModal" :disabled="loadingDeactivate">Cancelar</button>
            <button type="submit" class="btn-danger" :disabled="loadingDeactivate">
              {{ loadingDeactivate ? 'Desactivando...' : 'Desactivar cuenta' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Eliminar -->
    <div v-if="showDeleteModal" class="modal-overlay" @click.self="closeDeleteModal">
      <div class="modal-content">
        <h3>Eliminar cuenta permanentemente</h3>
        
        <template v-if="deleteStep === 1">
          <p class="text-danger-strong">¡Atención! Esta acción es irreversible. Todos tus datos, publicaciones y mensajes se borrarán para siempre.</p>
          <form @submit.prevent="requestDelete">
            <div class="form-group">
              <label>Ingresa tu contraseña para continuar</label>
              <input type="password" v-model="deletePassword" required placeholder="Tu contraseña" class="form-input" />
            </div>
            <div v-if="deleteError" class="error-msg mt-2">{{ deleteError }}</div>
            <div class="modal-actions">
              <button type="button" class="btn-secondary" @click="closeDeleteModal" :disabled="loadingDelete">Cancelar</button>
              <button type="submit" class="btn-danger" :disabled="loadingDelete">
                {{ loadingDelete ? 'Solicitando...' : 'Continuar' }}
              </button>
            </div>
          </form>
        </template>

        <template v-else-if="deleteStep === 2">
          <p>Hemos enviado un código de verificación de 6 dígitos a tu correo electrónico. Ingrésalo a continuación para confirmar la eliminación.</p>
          <form @submit.prevent="confirmDelete">
            <div class="form-group">
              <label>Código de verificación (2FA)</label>
              <input type="text" v-model="deleteCode" required placeholder="123456" maxlength="6" class="form-input letter-spacing-lg text-center font-bold text-xl" />
            </div>
            <div v-if="deleteError" class="error-msg mt-2">{{ deleteError }}</div>
            <div class="modal-actions">
              <button type="button" class="btn-secondary" @click="closeDeleteModal" :disabled="loadingDelete">Cancelar</button>
              <button type="submit" class="btn-danger" :disabled="loadingDelete">
                {{ loadingDelete ? 'Eliminando...' : 'Eliminar permanentemente' }}
              </button>
            </div>
          </form>
        </template>

      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { logout } from '../../services/auth'
import { changePassword } from '../../services/settings'
import api from '../../services/api'
import { Eye, EyeOff, Monitor, Smartphone, Tablet, Laptop, MapPin, AlertCircle, AlertTriangle, CheckCircle, Check } from 'lucide-vue-next'

const router = useRouter()

const passwordForm = ref({
  current_password: '',
  new_password: '',
  new_password_confirmation: ''
})

const showCurrentPwd = ref(false)
const showNewPwd = ref(false)
const showConfirmPwd = ref(false)
const loadingPassword = ref(false)
const passwordError = ref(null)
const passwordSuccess = ref(null)

const devices = ref([])
const loadingDevices = ref(true)
const loadingRevoke = ref(null)

// Indicador de fortaleza de contraseña
const passwordStrength = computed(() => {
  const pwd = passwordForm.value.new_password
  if (!pwd) return 0
  let score = 0
  if (pwd.length >= 6) score++
  if (pwd.length >= 10) score++
  if (/[A-Z]/.test(pwd)) score++
  if (/[0-9]/.test(pwd)) score++
  if (/[^A-Za-z0-9]/.test(pwd)) score++
  return score
})

const passwordStrengthClass = computed(() => {
  const s = passwordStrength.value
  if (s <= 1) return 'strength-weak'
  if (s <= 3) return 'strength-medium'
  return 'strength-strong'
})

const passwordStrengthWidth = computed(() => {
  return `${(passwordStrength.value / 5) * 100}%`
})

const passwordStrengthLabel = computed(() => {
  const s = passwordStrength.value
  if (s <= 1) return 'Contraseña débil'
  if (s <= 3) return 'Contraseña media'
  return 'Contraseña fuerte'
})

onMounted(() => {
  loadDevices()
})

const loadDevices = async () => {
  loadingDevices.value = true
  try {
    const response = await api.get('/security/devices')
    // El backend devuelve { devices: [...] } o directamente el array
    devices.value = response.data?.devices || (Array.isArray(response.data) ? response.data : [])
  } catch (error) {
    // 404 o error → no loguear, simplemente mostrar "Este dispositivo" como fallback
    if (error?.response?.status !== 404) {
      console.warn('No se pudo cargar la lista de dispositivos:', error?.message)
    }
    devices.value = []
  } finally {
    loadingDevices.value = false
  }
}

const handleChangePassword = async () => {
  passwordError.value = null
  passwordSuccess.value = null

  if (passwordForm.value.new_password !== passwordForm.value.new_password_confirmation) {
    passwordError.value = 'Las contraseñas nuevas no coinciden'
    return
  }

  if (passwordForm.value.new_password.length < 6) {
    passwordError.value = 'La contraseña debe tener al menos 6 caracteres'
    return
  }

  loadingPassword.value = true

  try {
    await changePassword(passwordForm.value)
    
    passwordSuccess.value = 'Contraseña actualizada correctamente'
    
    passwordForm.value = {
      current_password: '',
      new_password: '',
      new_password_confirmation: ''
    }

    setTimeout(() => { passwordSuccess.value = null }, 5000)

  } catch (err) {
    console.error('Error al cambiar contraseña:', err)
    passwordError.value = err.response?.data?.message || 'Error al cambiar la contraseña'
  } finally {
    loadingPassword.value = false
  }
}

const revokeDevice = async (deviceId) => {
  loadingRevoke.value = deviceId
  try {
    // DELETE /api/security/devices/{id} → cierra la sesión de ese dispositivo
    await api.delete(`/security/devices/${deviceId}`)
    devices.value = devices.value.filter(d => d.id !== deviceId)
  } catch (err) {
    alert(err.response?.data?.message || 'Error al cerrar la sesión del dispositivo')
  } finally {
    loadingRevoke.value = null
  }
}

const getDeviceIcon = (type) => {
  if (!type) return Laptop
  const t = type.toLowerCase()
  if (t.includes('mobile') || t.includes('phone')) return Smartphone
  if (t.includes('tablet')) return Tablet
  return Laptop
}

const formatDate = (dateStr) => {
  if (!dateStr) return 'Desconocido'
  try {
    return new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(dateStr))
  } catch { return dateStr }
}

// ─── DEACTIVATE ACCOUNT ────────────────────────────────────────────────────────
const showDeactivateModal = ref(false)
const deactivatePassword = ref('')
const loadingDeactivate = ref(false)
const deactivateError = ref(null)

const closeDeactivateModal = () => {
  if (loadingDeactivate.value) return
  showDeactivateModal.value = false
  deactivatePassword.value = ''
  deactivateError.value = null
}

const handleDeactivate = async () => {
  loadingDeactivate.value = true
  deactivateError.value = null
  try {
    await api.post('/desactivar-cuenta', { password: deactivatePassword.value })
    await logout()
    router.push('/login?info=' + encodeURIComponent('Tu cuenta ha sido desactivada temporalmente. Tienes 4 meses para reactivarla.'))
  } catch (err) {
    deactivateError.value = err.response?.data?.message || 'Error al desactivar la cuenta'
  } finally {
    loadingDeactivate.value = false
  }
}

// ─── DELETE ACCOUNT ────────────────────────────────────────────────────────────
const showDeleteModal = ref(false)
const deleteStep = ref(1)
const deletePassword = ref('')
const deleteCode = ref('')
const loadingDelete = ref(false)
const deleteError = ref(null)

const closeDeleteModal = () => {
  if (loadingDelete.value) return
  showDeleteModal.value = false
  deleteStep.value = 1
  deletePassword.value = ''
  deleteCode.value = ''
  deleteError.value = null
}

const requestDelete = async () => {
  loadingDelete.value = true
  deleteError.value = null
  try {
    await api.post('/eliminar-cuenta/solicitar', { password: deletePassword.value })
    deleteStep.value = 2
  } catch (err) {
    deleteError.value = err.response?.data?.message || 'Error al solicitar la eliminación'
  } finally {
    loadingDelete.value = false
  }
}

const confirmDelete = async () => {
  loadingDelete.value = true
  deleteError.value = null
  try {
    await api.delete('/eliminar-cuenta', { data: { code: deleteCode.value } })
    await logout()
    router.push('/login?info=' + encodeURIComponent('Tu cuenta ha sido eliminada permanentemente.'))
  } catch (err) {
    deleteError.value = err.response?.data?.message || 'Código incorrecto o expirado'
  } finally {
    loadingDelete.value = false
  }
}
</script>

<style scoped>
.security-settings {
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

.security-section {
  padding: 1.5rem;
  background: var(--bg-layout);
  border-radius: 8px;
  margin-bottom: 1.5rem;
}

.security-section:last-child {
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

/* Password Form */
.password-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.form-group label {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-main);
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-wrapper input {
  width: 100%;
  padding: 0.75rem 2.5rem 0.75rem 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  font-size: 0.95rem;
  background: var(--bg-card);
  color: var(--text-main);
}

.input-wrapper input.input-mismatch {
  border-color: #c41e3a;
}

.input-wrapper input:focus {
  outline: none;
  border-color: var(--primary-color);
}

.eye-btn {
  position: absolute;
  right: 0.5rem;
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  padding: 0.25rem;
  line-height: 1;
}

.input-hint {
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.mismatch-hint {
  font-size: 0.8rem;
  color: #c41e3a;
}

/* Password strength */
.strength-bar {
  height: 4px;
  background: var(--border-color);
  border-radius: 2px;
  overflow: hidden;
  margin-top: 0.25rem;
}

.strength-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.3s, background 0.3s;
}

.strength-weak { background: #c41e3a; }
.strength-medium { background: #ffc107; }
.strength-strong { background: #03837b; }

/* Devices */
.loading-devices {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem;
  color: var(--text-secondary);
}

.spinner {
  width: 28px;
  height: 28px;
  border: 3px solid var(--border-color);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 0.75rem;
}

@keyframes spin { to { transform: rotate(360deg); } }

.devices-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.device-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: var(--bg-card);
  border-radius: 8px;
  border: 1px solid var(--border-color);
}

.device-item.current {
  border-color: var(--primary-color);
}

.device-icon {
  font-size: 1.75rem;
  flex-shrink: 0;
}

.device-info {
  flex: 1;
}

.device-info h4 {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-main);
  margin: 0 0 0.2rem 0;
}

.device-info p {
  font-size: 0.82rem;
  color: var(--text-secondary);
  margin: 0;
}

.device-location {
  margin-top: 0.2rem !important;
}

.device-right {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.device-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
}

.current-badge {
  background: #e7f3f1;
  color: #03837b;
}

.btn-revoke {
  padding: 0.4rem 0.9rem;
  background: transparent;
  color: #c41e3a;
  border: 1px solid #c41e3a;
  border-radius: 6px;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-revoke:hover:not(:disabled) {
  background: #c41e3a;
  color: white;
}

.btn-revoke:disabled {
  opacity: 0.5;
  cursor: not-allowed;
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

/* Buttons */
.form-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 0.5rem;
}

.btn-primary {
  padding: 0.75rem 1.5rem;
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
}

.btn-primary:disabled {
  background: var(--border-color);
  cursor: not-allowed;
}

@media (max-width: 640px) {
  .btn-primary { width: 100%; }
  
  .device-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }
  
  .device-icon {
    display: none; /* Ocultar icono para ahorrar espacio en móvil */
  }
  
  .device-right {
    width: 100%;
    justify-content: flex-end;
  }
}

.w-4 { width: 1rem; }
.h-4 { height: 1rem; }
.w-5 { width: 1.25rem; }
.h-5 { height: 1.25rem; }
.w-6 { width: 1.5rem; }
.h-6 { height: 1.5rem; }
.text-gray-500 { color: #6b7280; }
.inline-icon { display: inline-block; vertical-align: middle; margin-top: -2px; }

/* Zona de Peligro */
.danger-zone {
  border: 1px solid #c41e3a;
  background: #fffafa;
}
:root[data-theme="dark"] .danger-zone {
  background: rgba(196, 30, 58, 0.05);
}
.text-danger { color: #c41e3a; }
.text-danger-strong { color: #a11; font-weight: 600; margin-bottom: 1rem; }
:root[data-theme="dark"] .text-danger-strong { color: #ff6b6b; }
.danger-actions {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.danger-action-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-card);
}
.action-info h4 {
  margin: 0 0 0.25rem 0;
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-main);
}
.action-info p {
  margin: 0;
  font-size: 0.85rem;
  color: var(--text-secondary);
}
.btn-danger {
  padding: 0.6rem 1.2rem;
  background: #c41e3a;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
.btn-danger:hover:not(:disabled) { background: #a11; }
.btn-danger:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-danger-outline {
  padding: 0.6rem 1.2rem;
  background: transparent;
  color: #c41e3a;
  border: 1px solid #c41e3a;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
.btn-danger-outline:hover:not(:disabled) {
  background: #c41e3a;
  color: white;
}
.btn-danger-outline:disabled { opacity: 0.5; cursor: not-allowed; }

/* Modals */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.modal-content {
  background: var(--bg-card);
  padding: 2rem;
  border-radius: 12px;
  width: 90%;
  max-width: 400px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.2);
}
.modal-content h3 {
  margin: 0 0 1rem 0;
  color: var(--text-main);
}
.modal-content p {
  font-size: 0.9rem;
  color: var(--text-secondary);
  margin-bottom: 1.5rem;
  line-height: 1.4;
}
.form-input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  font-size: 1rem;
  background: var(--bg-layout);
  color: var(--text-main);
  box-sizing: border-box;
}
.form-input:focus {
  outline: none;
  border-color: var(--primary-color);
}
.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1.5rem;
}
.btn-secondary {
  padding: 0.6rem 1.2rem;
  background: var(--bg-layout);
  color: var(--text-main);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
}
.btn-secondary:hover:not(:disabled) {
  background: var(--border-color);
}
.mt-2 { margin-top: 0.5rem; }
.text-center { text-align: center; }
.letter-spacing-lg { letter-spacing: 0.5em; font-family: monospace; }
.text-xl { font-size: 1.5rem; }
.font-bold { font-weight: bold; }
@media (max-width: 640px) {
  .danger-action-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  .danger-action-item button { width: 100%; }
}
</style>


