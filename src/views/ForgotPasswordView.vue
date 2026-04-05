<!-- frontend/src/views/ForgotPasswordView.vue - RF-006 -->
<template>
  <div class="forgot-page">
    <div class="forgot-card">
      <div class="forgot-icon">🔑</div>
      <h1>¿Olvidaste tu contraseña?</h1>
      <p class="forgot-subtitle">
        Ingresa tu correo institucional y te enviaremos un enlace para restablecerla.
      </p>

      <!-- Formulario -->
      <form v-if="!emailSent" @submit.prevent="handleSubmit" class="forgot-form">
        <div class="form-group">
          <label for="email">Correo Institucional</label>
          <input
            id="email"
            v-model="email"
            type="email"
            placeholder="al00-000-0000@utdelacosta.edu.mx"
            required
            :disabled="loading"
            @blur="validateEmail"
          />
          <p v-if="emailError" class="field-error">{{ emailError }}</p>
        </div>

        <button
          type="submit"
          class="btn-primary"
          :disabled="loading || !!emailError"
        >
          {{ loading ? 'Enviando...' : 'Enviar enlace de recuperación' }}
        </button>

        <p v-if="error" class="error-msg">{{ error }}</p>
      </form>

      <!-- Estado de éxito -->
      <div v-else class="success-state">
        <div class="success-icon">📬</div>
        <h2>Correo enviado</h2>
        <p>Hemos enviado un enlace de recuperación a:</p>
        <p class="email-sent">{{ email }}</p>
        <p class="hint">Revisa tu bandeja de entrada y spam. El enlace expira en 60 minutos.</p>
        <button @click="resetForm" class="btn-secondary">
          Intentar con otro correo
        </button>
      </div>

      <!-- Volver al login -->
      <div class="back-link">
        <router-link to="/login">← Volver al inicio de sesión</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { forgotPassword, validateInstitutionalEmail } from '@/services/auth'

const email = ref('')
const emailError = ref(null)
const error = ref(null)
const loading = ref(false)
const emailSent = ref(false)

const validateEmail = () => {
  emailError.value = null
  if (!email.value) return
  if (!validateInstitutionalEmail(email.value)) {
    emailError.value = 'Debe ser un correo institucional válido: al00-000-0000@utdelacosta.edu.mx'
  }
}

const handleSubmit = async () => {
  validateEmail()
  if (emailError.value) return

  error.value = null
  loading.value = true

  try {
    await forgotPassword(email.value)
    emailSent.value = true
  } catch (err) {
    console.error('Error al enviar:', err)
    if (err.response?.status === 404) {
      error.value = 'No encontramos una cuenta con ese correo. Verifica que esté registrado.'
    } else {
      error.value = err.response?.data?.message || 'Error al enviar el correo. Intenta nuevamente.'
    }
  } finally {
    loading.value = false
  }
}

const resetForm = () => {
  emailSent.value = false
  email.value = ''
  emailError.value = null
  error.value = null
}
</script>

<style scoped>
.forgot-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0a4d3f 0%, #073529 50%, #051e17 100%);
  padding: 2rem 1rem;
}

.forgot-card {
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

.forgot-icon {
  font-size: 3.5rem;
  margin-bottom: 1.25rem;
}

h1 {
  color: #ffffff;
  font-size: 1.75rem;
  font-weight: 700;
  margin: 0 0 0.75rem 0;
}

.forgot-subtitle {
  color: #b8e6d5;
  font-size: 0.95rem;
  line-height: 1.6;
  margin: 0 0 2rem 0;
}

.forgot-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  text-align: left;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

label {
  color: #dff6ee;
  font-size: 0.9rem;
  font-weight: 500;
}

input {
  padding: 0.75rem;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.06);
  color: white;
  font-size: 0.95rem;
  transition: all 0.2s;
  font-family: inherit;
}

input:focus {
  outline: none;
  border-color: #00b49d;
  background: rgba(255, 255, 255, 0.1);
}

input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

input::placeholder {
  color: rgba(255, 255, 255, 0.35);
  font-size: 0.85rem;
}

.field-error {
  color: #ff6b6b;
  font-size: 0.8rem;
  margin: 0;
}

.btn-primary {
  padding: 0.8rem;
  background: #00b49d;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 1rem;
  margin-top: 0.25rem;
}

.btn-primary:hover:not(:disabled) {
  background: #009688;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 180, 157, 0.3);
}

.btn-primary:disabled {
  opacity: 0.6;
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

/* Estado de éxito */
.success-state {
  text-align: center;
  padding: 1rem 0;
}

.success-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  animation: bounce 0.6s ease;
}

@keyframes bounce {
  0% { transform: scale(0.5); opacity: 0; }
  70% { transform: scale(1.1); }
  100% { transform: scale(1); opacity: 1; }
}

.success-state h2 {
  color: #ffffff;
  font-size: 1.5rem;
  margin: 0 0 0.75rem 0;
}

.success-state p {
  color: #b8e6d5;
  font-size: 0.95rem;
  margin: 0 0 0.5rem 0;
}

.email-sent {
  color: #00b49d !important;
  font-weight: 600;
  font-size: 1rem !important;
  margin: 0.5rem 0 !important;
}

.hint {
  font-size: 0.85rem !important;
  color: #87c4b0 !important;
  margin-bottom: 1.5rem !important;
}

.btn-secondary {
  padding: 0.7rem 1.5rem;
  background: transparent;
  border: 1px solid rgba(0, 180, 157, 0.5);
  color: #00b49d;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.95rem;
}

.btn-secondary:hover {
  background: rgba(0, 180, 157, 0.1);
  border-color: #00b49d;
}

/* Link de volver */
.back-link {
  margin-top: 1.75rem;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.back-link a {
  color: #87c4b0;
  font-size: 0.875rem;
  text-decoration: none;
  transition: color 0.2s;
}

.back-link a:hover {
  color: #00b49d;
}
</style>
