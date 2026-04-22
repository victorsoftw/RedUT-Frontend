<!-- frontend/src/views/LoginView.vue -->
<template>
  <div class="login-view">
    <div class="login-container">
      
      <!-- Logo -->
      <div class="logo">
        <img src="../assets/Logo_RedUT.png" alt="RedUT Logo" />
      </div>

      <!-- Formulario de login normal -->
      <div v-if="!showAdminCodeForm" class="login-form">
        <h1>Iniciar Sesión</h1>
        <p class="subtitle">Ingresa tus credenciales de UT de la Costa</p>

        <form @submit.prevent="handleLogin">
          <div class="form-group">
            <label for="email">Correo Electrónico</label>
            <input
              id="email"
              v-model="form.email"
              type="email"
              placeholder="tu@email.com"
              required
            />
          </div>

          <div class="form-group">
            <label for="password">Contraseña</label>
            <input
              id="password"
              v-model="form.password"
              type="password"
              placeholder="········"
              required
            />
          </div>

          <div v-if="error" class="error-msg">{{ error }}</div>
          <div v-if="needsVerification" class="warning-msg">
            Tu correo no está verificado. 
            <button type="button" @click="resendVerification" class="link-btn">
              Reenviar correo de verificación
            </button>
          </div>

          <button type="submit" class="btn-primary" :disabled="loading">
            {{ loading ? 'Iniciando...' : 'Ingresar' }}
          </button>
        </form>

        <div class="divider">
          <span>o</span>
        </div>

        <button @click="handleGoogleLogin" class="btn-google">
          <svg width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            <path fill="none" d="M0 0h48v48H0z"/>
          </svg>
          Continuar con Google
        </button>

        <div class="links">
          <router-link to="/forgot-password" class="link">¿Olvidaste tu contraseña?</router-link>
          <router-link to="/register" class="link">Crear Cuenta Nueva</router-link>
        </div>
      </div>

      <!-- Formulario de código de admin -->
      <div v-else class="admin-code-form">
        <h1>Verificación de Administrador</h1>
        <p class="subtitle">
          Se ha enviado un código de 6 dígitos a tu correo: <strong>{{ adminEmail }}</strong>
        </p>

        <form @submit.prevent="handleVerifyAdminCode">
          <div class="form-group">
            <label for="code">Código de Verificación</label>
            <input
              id="code"
              v-model="adminCode"
              type="text"
              placeholder="ABC123"
              maxlength="6"
              required
              style="text-transform: uppercase"
            />
          </div>

          <div v-if="error" class="error-msg">{{ error }}</div>

          <button type="submit" class="btn-primary" :disabled="loading">
            {{ loading ? 'Verificando...' : 'Verificar Código' }}
          </button>
        </form>

        <div class="links">
          <button @click="resendAdminCode" class="link-btn" :disabled="loading">
            Reenviar código
          </button>
          <button @click="cancelAdminLogin" class="link-btn">
            Volver al inicio
          </button>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login, verifyAdminCode, loginWithGoogle, resendVerificationEmail, resendAdminVerificationCode } from '../services/auth'

const router = useRouter()

const form = ref({
  email: '',
  password: ''
})

const loading = ref(false)
const error = ref(null)
const needsVerification = ref(false)

// Admin code form
const showAdminCodeForm = ref(false)
const adminEmail = ref('')
const adminCode = ref('')

const handleLogin = async () => {
  error.value = null
  needsVerification.value = false
  loading.value = true

  try {
    const response = await login(form.value)

    // Si requiere código de admin
    if (response.requires_admin_code) {
      showAdminCodeForm.value = true
      adminEmail.value = response.email
      return
    }

    // Login exitoso
    router.push('/dashboard')
  } catch (err) {
    console.error('Error en login:', err)
    
    if (err.response?.status === 403 && err.response?.data?.requires_verification) {
      needsVerification.value = true
      error.value = err.response.data.message
    } else {
      error.value = err.response?.data?.message || 'Error al iniciar sesión'
    }
  } finally {
    loading.value = false
  }
}

const handleVerifyAdminCode = async () => {
  error.value = null
  loading.value = true

  try {
    await verifyAdminCode(adminEmail.value, adminCode.value)
    router.push('/dashboard')
  } catch (err) {
    console.error('Error al verificar código:', err)
    error.value = err.response?.data?.message || 'Código incorrecto'
  } finally {
    loading.value = false
  }
}

const resendAdminCode = async () => {
  loading.value = true
  try {
    await resendAdminVerificationCode()
    alert('Código reenviado. Revisa tu correo.')
  } catch (err) {
    alert('Error al reenviar el código')
  } finally {
    loading.value = false
  }
}

const cancelAdminLogin = () => {
  showAdminCodeForm.value = false
  adminEmail.value = ''
  adminCode.value = ''
  form.value.email = ''
  form.value.password = ''
}

const resendVerification = async () => {
  try {
    await resendVerificationEmail()
    alert('Correo de verificación reenviado. Revisa tu bandeja.')
  } catch (err) {
    alert('Error al reenviar el correo')
  }
}

const handleGoogleLogin = () => {
  loginWithGoogle()
}
</script>

<style scoped>
.login-view {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #03837b 0%, #007a6a 100%);
  padding: 1rem;
}

.login-container {
  background: white;
  border-radius: 16px;
  padding: 2.5rem;
  max-width: 440px;
  width: 100%;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.logo {
  text-align: center;
  margin-bottom: 2rem;
}

.logo img {
  width: 120px;
  height: auto;
}

.login-form h1,
.admin-code-form h1 {
  font-size: 1.75rem;
  font-weight: 700;
  color: #050505;
  margin: 0 0 0.5rem 0;
  text-align: center;
}

.subtitle {
  color: #65676b;
  text-align: center;
  margin: 0 0 2rem 0;
  font-size: 0.95rem;
}

form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-size: 0.9rem;
  font-weight: 600;
  color: #050505;
}

.form-group input {
  padding: 0.875rem;
  border: 1px solid #ccd0d5;
  border-radius: 8px;
  font-size: 1rem;
}

.form-group input:focus {
  outline: none;
  border-color: #03837b;
}

.error-msg,
.warning-msg {
  padding: 0.75rem;
  border-radius: 8px;
  font-size: 0.9rem;
  text-align: center;
}

.error-msg {
  background: #fee;
  color: #c41e3a;
  border: 1px solid #c41e3a;
}

.warning-msg {
  background: #fff3cd;
  color: #856404;
  border: 1px solid #ffc107;
}

.btn-primary,
.btn-google {
  padding: 0.875rem;
  border-radius: 8px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-primary {
  background: #03837b;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #033d3c;
}

.btn-primary:disabled {
  background: #ccd0d5;
  cursor: not-allowed;
}

.btn-google {
  background: white;
  color: #050505;
  border: 1px solid #ccd0d5;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
}

.btn-google:hover {
  background: #f0f2f5;
}

.divider {
  display: flex;
  align-items: center;
  text-align: center;
  margin: 1.5rem 0;
  color: #65676b;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  border-bottom: 1px solid #e4e6eb;
}

.divider span {
  padding: 0 1rem;
  font-size: 0.9rem;
}

.links {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-top: 1.5rem;
  text-align: center;
}

.link,
.link-btn {
  color: #03837b;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
  background: none;
  border: none;
  cursor: pointer;
}

.link:hover,
.link-btn:hover {
  text-decoration: underline;
}

.link-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 480px) {
  .login-container {
    padding: 2rem 1.5rem;
  }
}
</style>