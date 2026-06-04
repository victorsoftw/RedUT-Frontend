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
              {{ showCurrentPwd ? '🙈' : '👁️' }}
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
              {{ showNewPwd ? '🙈' : '👁️' }}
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
              {{ showConfirmPwd ? '🙈' : '👁️' }}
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
            <div class="device-icon">{{ getDeviceIcon(device.device_type) }}</div>
            <div class="device-info">
              <h4>{{ device.device_name || (device.is_current ? 'Este dispositivo' : 'Dispositivo desconocido') }}</h4>
              <p>{{ device.is_current ? 'Conectado actualmente' : `Última conexión: ${formatDate(device.last_active)}` }}</p>
              <p v-if="device.location" class="device-location">📍 {{ device.location }}</p>
            </div>
            <div class="device-right">
              <span v-if="device.is_current" class="device-badge current-badge">Actual</span>
              <button v-else class="btn-revoke" @click="revokeDevice(device.id)" :disabled="loadingRevoke === device.id">
                {{ loadingRevoke === device.id ? '...' : 'Cerrar sesión' }}
              </button>
            </div>
          </div>

          <div v-if="devices.length === 0" class="device-item current">
            <div class="device-icon">💻</div>
            <div class="device-info">
              <h4>Este dispositivo</h4>
              <p>Conectado actualmente</p>
            </div>
            <span class="device-badge current-badge">Actual</span>
          </div>
        </template>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { changePassword } from '../../services/settings'
import api from '../../services/api'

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
  if (s <= 1) return '🔴 Contraseña débil'
  if (s <= 3) return '🟡 Contraseña media'
  return '🟢 Contraseña fuerte'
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
    
    passwordSuccess.value = '✅ Contraseña actualizada correctamente'
    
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
  if (!type) return '💻'
  const t = type.toLowerCase()
  if (t.includes('mobile') || t.includes('phone')) return '📱'
  if (t.includes('tablet')) return '📟'
  return '💻'
}

const formatDate = (dateStr) => {
  if (!dateStr) return 'Desconocido'
  try {
    return new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(dateStr))
  } catch { return dateStr }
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
</style>


