<!-- frontend/src/views/ResetPasswordView.vue - RF-006 -->
<template>
  <div class="reset-page">
    <div class="reset-card">

      <!-- Token inválido o expirado -->
      <div v-if="tokenError" class="token-error-state">
        <div class="state-icon">⚠️</div>
        <h1>Enlace inválido o expirado</h1>
        <p>El enlace que usaste ya no es válido. Los enlaces de recuperación expiran a los 60 minutos.</p>
        <router-link to="/forgot-password" class="btn-primary">
          Solicitar nuevo enlace
        </router-link>
        <div class="back-link">
          <router-link to="/login">← Volver al inicio de sesión</router-link>
        </div>
      </div>

      <!-- Formulario de nueva contraseña -->
      <template v-else-if="!passwordReset">
        <div class="reset-icon">🔐</div>
        <h1>Nueva contraseña</h1>
        <p class="reset-subtitle">Ingresa y confirma tu nueva contraseña.</p>

        <form @submit.prevent="handleSubmit" class="reset-form">
          <div class="form-group">
            <label for="password">Nueva contraseña</label>
            <div class="input-wrapper">
              <input
                id="password"
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Mín. 8 caracteres (A-Z, a-z, 0-9, !@#...)"
                required
                :disabled="loading"
                @input="validatePassword"
              />
              <button type="button" class="toggle-password" @click="showPassword = !showPassword">
                {{ showPassword ? '🙈' : '👁️' }}
              </button>
            </div>
            <div v-if="form.password" class="password-strength">
              <div class="strength-bar">
                <div class="strength-fill" :class="strengthClass" :style="{ width: strengthWidth }"></div>
              </div>
              <span class="strength-label" :class="strengthClass">{{ strengthLabel }}</span>
            </div>
            <p v-if="passwordError" class="field-error">{{ passwordError }}</p>
          </div>

          <div class="form-group">
            <label for="confirm">Confirmar contraseña</label>
            <input
              id="confirm"
              v-model="form.password_confirmation"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Repite tu contraseña"
              required
              :disabled="loading"
            />
            <p v-if="form.password_confirmation && form.password !== form.password_confirmation" class="field-error">
              Las contraseñas no coinciden
            </p>
          </div>

          <button
            type="submit"
            class="btn-primary"
            :disabled="loading || !canSubmit"
          >
            {{ loading ? 'Guardando...' : 'Guardar nueva contraseña' }}
          </button>

          <p v-if="error" class="error-msg">{{ error }}</p>
        </form>
      </template>

      <!-- Éxito -->
      <div v-else class="success-state">
        <div class="state-icon">✅</div>
        <h1>¡Contraseña actualizada!</h1>
        <p>Tu contraseña ha sido cambiada exitosamente. Ya puedes iniciar sesión.</p>
        <router-link to="/login" class="btn-primary">
          Ir al inicio de sesión
        </router-link>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { resetPassword } from '@/services/auth'

const route = useRoute()
const router = useRouter()

const form = ref({ password: '', password_confirmation: '' })
const loading = ref(false)
const error = ref(null)
const passwordError = ref(null)
const tokenError = ref(false)
const passwordReset = ref(false)
const showPassword = ref(false)

// Parámetros del enlace (vienen en la URL)
const token = computed(() => route.query.token || '')
const email = computed(() => route.query.email || '')

onMounted(() => {
  if (!token.value || !email.value) {
    tokenError.value = true
  }
})

// Fuerza de contraseña
const passwordStrength = computed(() => {
  const pwd = form.value.password
  if (!pwd) return 0
  let score = 0
  if (pwd.length >= 8) score++
  if (pwd.length >= 12) score++
  if (/[A-Z]/.test(pwd)) score++
  if (/[0-9]/.test(pwd)) score++
  if (/[^A-Za-z0-9]/.test(pwd)) score++
  return score
})

const strengthClass = computed(() => {
  const s = passwordStrength.value
  if (s <= 1) return 'weak'
  if (s <= 3) return 'medium'
  return 'strong'
})

const strengthWidth = computed(() => {
  return `${(passwordStrength.value / 5) * 100}%`
})

const strengthLabel = computed(() => {
  const labels = { weak: 'Débil', medium: 'Regular', strong: 'Fuerte' }
  return labels[strengthClass.value]
})

const validatePassword = () => {
  passwordError.value = null
  const pwd = form.value.password
  if (pwd.length === 0) return

  if (pwd.length < 8) {
    passwordError.value = 'La contraseña debe tener al menos 8 caracteres'
    return
  }

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&._-])[A-Za-z\d@$!%*?&._-]{8,}$/;
  if (!passwordRegex.test(pwd)) {
    passwordError.value = 'Debe incluir al menos una mayúscula, minúscula, número y carácter especial.'
  }
}

const canSubmit = computed(() => {
  return form.value.password.length >= 8 &&
    form.value.password === form.value.password_confirmation &&
    !passwordError.value
})

const handleSubmit = async () => {
  if (!canSubmit.value) return

  error.value = null
  loading.value = true

  try {
    await resetPassword({
      email: email.value,
      token: token.value,
      password: form.value.password,
      password_confirmation: form.value.password_confirmation
    })
    passwordReset.value = true
  } catch (err) {
    console.error('Error al resetear:', err)
    if (err.response?.status === 422) {
      tokenError.value = true
    } else {
      error.value = err.response?.data?.message || 'Error al cambiar la contraseña. El enlace puede haber expirado.'
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.reset-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0a4d3f 0%, #073529 50%, #051e17 100%);
  padding: 2rem 1rem;
}

.reset-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(0, 180, 157, 0.2);
  border-radius: 20px;
  padding: 2.5rem;
  width: 100%;
  max-width: 440px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
}

.reset-icon, .state-icon {
  font-size: 3.5rem;
  margin-bottom: 1.25rem;
}

h1 {
  color: #ffffff;
  font-size: 1.75rem;
  font-weight: 700;
  margin: 0 0 0.75rem 0;
}

.reset-subtitle {
  color: #b8e6d5;
  font-size: 0.95rem;
  margin: 0 0 2rem 0;
}

.reset-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  text-align: left;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

label {
  color: #dff6ee;
  font-size: 0.9rem;
  font-weight: 500;
}

.input-wrapper {
  position: relative;
}

input {
  width: 100%;
  padding: 0.75rem;
  padding-right: 2.5rem;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.06);
  color: white;
  font-size: 0.95rem;
  transition: all 0.2s;
  font-family: inherit;
  box-sizing: border-box;
}

input:focus {
  outline: none;
  border-color: #03837b;
  background: rgba(255, 255, 255, 0.1);
}

input::placeholder {
  color: rgba(255, 255, 255, 0.35);
  font-size: 0.85rem;
}

.toggle-password {
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  padding: 0;
  line-height: 1;
}

/* Fuerza de contraseña */
.password-strength {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 0.25rem;
}

.strength-bar {
  flex: 1;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  overflow: hidden;
}

.strength-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.3s ease, background 0.3s ease;
}

.strength-fill.weak { background: #ef4444; }
.strength-fill.medium { background: #f59e0b; }
.strength-fill.strong { background: #22c55e; }

.strength-label {
  font-size: 0.75rem;
  font-weight: 600;
  min-width: 50px;
}
.strength-label.weak { color: #ef4444; }
.strength-label.medium { color: #f59e0b; }
.strength-label.strong { color: #22c55e; }

.field-error {
  color: #ff6b6b;
  font-size: 0.8rem;
  margin: 0;
}

.btn-primary {
  display: block;
  padding: 0.8rem;
  background: #03837b;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 1rem;
  text-decoration: none;
  text-align: center;
}

.btn-primary:hover:not(:disabled) {
  background: #033d3c;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 180, 157, 0.3);
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.error-msg {
  color: #ff6b6b;
  text-align: center;
  font-size: 0.875rem;
  padding: 0.7rem;
  background: rgba(255, 107, 107, 0.1);
  border-radius: 6px;
  border: 1px solid rgba(255, 107, 107, 0.3);
  margin: 0;
}

/* Success / Error states */
.token-error-state,
.success-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.token-error-state p,
.success-state p {
  color: #b8e6d5;
  font-size: 0.95rem;
  line-height: 1.6;
  margin: 0;
}

.back-link {
  margin-top: 0.5rem;
}

.back-link a {
  color: #87c4b0;
  font-size: 0.875rem;
  text-decoration: none;
}

.back-link a:hover {
  color: #03837b;
}
</style>



