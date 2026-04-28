<!-- frontend/src/components/Settings/SecuritySettings.vue -->
<template>
  <div class="security-settings">
    <h2 class="section-title">Seguridad</h2>
    <p class="section-description">Protege tu cuenta con estas opciones de seguridad</p>

    <!-- Cambiar contraseña -->
    <div class="security-section">
      <h3 class="subsection-title">Cambiar contraseña</h3>
      
      <form @submit.prevent="handleChangePassword" class="password-form">
        
        <div class="form-group">
          <label for="current_password">Contraseña actual</label>
          <input
            id="current_password"
            v-model="passwordForm.current_password"
            type="password"
            placeholder="Tu contraseña actual"
            required
          />
        </div>

        <div class="form-group">
          <label for="new_password">Nueva contraseña</label>
          <input
            id="new_password"
            v-model="passwordForm.new_password"
            type="password"
            placeholder="Mínimo 6 caracteres"
            required
          />
        </div>

        <div class="form-group">
          <label for="new_password_confirmation">Confirmar nueva contraseña</label>
          <input
            id="new_password_confirmation"
            v-model="passwordForm.new_password_confirmation"
            type="password"
            placeholder="Repite la nueva contraseña"
            required
          />
        </div>

        <div v-if="passwordError" class="error-msg">{{ passwordError }}</div>
        <div v-if="passwordSuccess" class="success-msg">{{ passwordSuccess }}</div>

        <button type="submit" class="btn-primary" :disabled="loadingPassword">
          {{ loadingPassword ? 'Cambiando...' : 'Cambiar contraseña' }}
        </button>

      </form>
    </div>

    <!-- Autenticación de dos factores -->
    <div class="security-section">
      <h3 class="subsection-title">Autenticación de dos factores (2FA)</h3>
      <p class="subsection-description">
        Agrega una capa extra de seguridad a tu cuenta
      </p>

      <div class="two-factor-status">
        <div class="status-badge" :class="{ active: twoFactorEnabled }">
          <span class="status-icon">{{ twoFactorEnabled ? '✓' : '✕' }}</span>
          <span class="status-text">
            {{ twoFactorEnabled ? 'Activado' : 'Desactivado' }}
          </span>
        </div>

        <button 
          class="btn-secondary" 
          @click="toggleTwoFactor"
          :disabled="loadingTwoFactor"
        >
          {{ loadingTwoFactor ? 'Procesando...' : (twoFactorEnabled ? 'Desactivar 2FA' : 'Activar 2FA') }}
        </button>
      </div>
    </div>

    <!-- Dispositivos conectados -->
    <div class="security-section">
      <h3 class="subsection-title">Dispositivos conectados</h3>
      <p class="subsection-description">
        Administra los dispositivos donde has iniciado sesión
      </p>

      <div class="devices-list">
        <div class="device-item current">
          <div class="device-icon">💻</div>
          <div class="device-info">
            <h4>Este dispositivo</h4>
            <p>Conectado actualmente</p>
          </div>
          <span class="device-badge">Actual</span>
        </div>

        <p class="info-text">
          La gestión completa de dispositivos estará disponible próximamente
        </p>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { changePassword } from '../../services/settings'
import api from '../../services/api'

const passwordForm = ref({
  current_password: '',
  new_password: '',
  new_password_confirmation: ''
})

const twoFactorEnabled = ref(false)
const loadingPassword = ref(false)
const loadingTwoFactor = ref(false)
const passwordError = ref(null)
const passwordSuccess = ref(null)

onMounted(() => {
  // Cargar estado de 2FA
  loadTwoFactorStatus()
})

const loadTwoFactorStatus = async () => {
  try {
    const response = await api.get('/security/twofactor')
    twoFactorEnabled.value = response.data.enabled
  } catch (error) {
    console.error('Error al cargar estado de 2FA:', error)
  }
}

const handleChangePassword = async () => {
  passwordError.value = null
  passwordSuccess.value = null

  // Validar que las contraseñas coincidan
  if (passwordForm.value.new_password !== passwordForm.value.new_password_confirmation) {
    passwordError.value = 'Las contraseñas nuevas no coinciden'
    return
  }

  // Validar longitud mínima
  if (passwordForm.value.new_password.length < 6) {
    passwordError.value = 'La contraseña debe tener al menos 6 caracteres'
    return
  }

  loadingPassword.value = true

  try {
    await changePassword(passwordForm.value)
    
    passwordSuccess.value = 'Contraseña actualizada correctamente'
    
    // Limpiar formulario
    passwordForm.value = {
      current_password: '',
      new_password: '',
      new_password_confirmation: ''
    }

    // Limpiar mensaje después de 5 segundos
    setTimeout(() => {
      passwordSuccess.value = null
    }, 5000)

  } catch (err) {
    console.error('Error al cambiar contraseña:', err)
    passwordError.value = err.response?.data?.message || 'Error al cambiar la contraseña'
  } finally {
    loadingPassword.value = false
  }
}

const toggleTwoFactor = async () => {
  loadingTwoFactor.value = true

  try {
    if (twoFactorEnabled.value) {
      // Desactivar 2FA
      await api.post('/security/twofactor/disable')
      twoFactorEnabled.value = false
    } else {
      // Activar 2FA
      await api.post('/security/twofactor/enable')
      twoFactorEnabled.value = true
    }
  } catch (error) {
    console.error('Error al cambiar 2FA:', error)
    alert('Error al cambiar la configuración de 2FA')
  } finally {
    loadingTwoFactor.value = false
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

/* Security Sections */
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
  gap: 0.5rem;
}

.form-group label {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-main);
}

.form-group input {
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  font-size: 0.95rem;
  background: var(--bg-card);
  color: var(--text-main);
}

.form-group input:focus {
  outline: none;
  border-color: var(--primary-color);
}

/* Two Factor Status */
.two-factor-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.status-badge {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  background: #fee;
  border: 1px solid #c41e3a;
}

.status-badge.active {
  background: var(--hover-bg);
  border-color: var(--primary-color);
}

.status-icon {
  font-size: 1.2rem;
}

.status-text {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-main);
}

/* Devices */
.devices-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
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

.device-icon {
  font-size: 2rem;
}

.device-info {
  flex: 1;
}

.device-info h4 {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-main);
  margin: 0 0 0.25rem 0;
}

.device-info p {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0;
}

.device-badge {
  padding: 0.25rem 0.75rem;
  background: #e7f3f1;
  color: #03837b;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
}

.info-text {
  color: var(--text-secondary);
  font-size: 0.85rem;
  text-align: center;
  margin: 0;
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

/* Responsive */
@media (max-width: 640px) {
  .two-factor-status {
    flex-direction: column;
    align-items: stretch;
  }

  .btn-secondary {
    width: 100%;
  }
}
</style>