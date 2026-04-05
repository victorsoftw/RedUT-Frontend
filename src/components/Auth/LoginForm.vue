<!-- frontend/src/components/Auth/LoginForm.vue -->
<template>
  <form @submit.prevent="handleSubmit" class="login-form">
    
    <!-- Email -->
    <div class="form-group">
      <label for="email">Correo Electrónico</label>
      <input
        id="email"
        v-model="form.email"
        type="email"
        placeholder="tu@email.com"
        required
        :disabled="loading"
      />
    </div>

    <!-- Contraseña -->
    <div class="form-group">
      <label for="password">Contraseña</label>
      <input
        id="password"
        v-model="form.password"
        type="password"
        placeholder="••••••••"
        required
        :disabled="loading"
      />
    </div>

    <!-- Botón submit -->
    <button type="submit" class="btn-primary" :disabled="loading">
      {{ loading ? 'Ingresando...' : 'Ingresar' }}
    </button>

    <!-- Recuperar contraseña -->
    <div class="forgot-password-link">
      <router-link to="/forgot-password" class="forgot-link">
        ¿Olvidaste tu contraseña?
      </router-link>
    </div>

    <p v-if="error" class="error-msg">{{ error }}</p>

    <!-- Separador -->
    <div class="separator">
      <span>o</span>
    </div>

    <!-- Botón de Google OAuth -->
    <button type="button" @click="loginWithGoogle" class="btn-google" :disabled="loading">
      <svg class="google-icon" viewBox="0 0 24 24">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
      </svg>
      Continuar con Google
    </button>

    <!-- Modal de código de administrador -->
    <transition name="modal">
      <div v-if="showAdminCodeModal" class="modal-overlay" @click="closeAdminModal">
        <div class="modal-content" @click.stop>
          <div class="modal-icon">🔐</div>
          <h3>Verificación de Administrador</h3>
          <p>Se ha enviado un código de verificación a tu correo electrónico.</p>
          
          <div class="form-group">
            <label for="admin-code">Código de verificación</label>
            <input
              id="admin-code"
              v-model="adminCode"
              type="text"
              placeholder="Ingresa el código de 6 dígitos"
              maxlength="6"
              required
              class="code-input"
            />
          </div>

          <button @click="verifyAdminCode" class="btn-modal-verify" :disabled="verifyingCode">
            {{ verifyingCode ? 'Verificando...' : 'Verificar código' }}
          </button>

          <button @click="closeAdminModal" class="btn-modal-cancel">
            Cancelar
          </button>

          <p v-if="adminCodeError" class="error-msg">{{ adminCodeError }}</p>
        </div>
      </div>
    </transition>

  </form>
</template>

<script>
import { login, verifyAdminCode as verifyCode, getGoogleAuthUrl } from '../../services/auth'

export default {
  name: 'LoginForm',
  data() {
    return {
      form: {
        email: '',
        password: ''
      },
      error: null,
      loading: false,
      showAdminCodeModal: false,
      adminCode: '',
      adminCodeError: null,
      verifyingCode: false,
      tempAdminEmail: null
    }
  },
  methods: {
    async handleSubmit() {
      this.error = null
      this.loading = true

      try {
        const res = await login(this.form)
        
        // 🎯 CASO 1: Si requiere código de admin
        if (res.data.requires_admin_code) {
          console.log('🔐 Requiere código de admin')
          this.tempAdminEmail = this.form.email
          this.showAdminCodeModal = true
          this.loading = false
          return
        }

        // 🎯 CASO 2: Login exitoso
        if (res.data.access_token) {
          console.log('✅ Login exitoso')
          
          // Guardar token
          localStorage.setItem('access_token', res.data.access_token)
          
          // Guardar usuario completo
          if (res.data.user) {
            localStorage.setItem('user', JSON.stringify(res.data.user))
            console.log('✅ Usuario guardado:', res.data.user)
          }
          
          // 🎯 REDIRIGIR SEGÚN EL BACKEND
          const redirectPath = res.data.redirect || '/dashboard'
          const isAdmin = res.data.is_admin || false
          
          console.log(`🎯 Redirigiendo a: ${redirectPath}`)
          console.log(`👤 Es admin: ${isAdmin}`)
          
          this.$router.push(redirectPath)
        }
      } catch (err) {
        console.error('❌ Error en login:', err)
        
        if (err.response?.status === 403) {
          this.error = 'Debes verificar tu correo electrónico antes de iniciar sesión.'
        } else if (err.response?.status === 401) {
          this.error = 'Credenciales inválidas. Verifica tu email y contraseña.'
        } else {
          this.error = err.response?.data?.message || 'Error al iniciar sesión. Intenta nuevamente.'
        }
      } finally {
        this.loading = false
      }
    },

    async verifyAdminCode() {
      this.adminCodeError = null
      this.verifyingCode = true

      try {
        const res = await verifyCode({
          email: this.tempAdminEmail,
          code: this.adminCode
        })

        console.log('✅ Código verificado')

        // Guardar token
        localStorage.setItem('access_token', res.data.access_token)
        
        // Guardar usuario completo
        if (res.data.user) {
          localStorage.setItem('user', JSON.stringify(res.data.user))
          console.log('✅ Usuario admin guardado:', res.data.user)
        }

        this.closeAdminModal()
        
        // 🎯 REDIRIGIR SEGÚN EL BACKEND
        const redirectPath = res.data.redirect || '/admin/dashboard'
        console.log(`🎯 Redirigiendo admin a: ${redirectPath}`)
        
        this.$router.push(redirectPath)
      } catch (err) {
        console.error('❌ Error verificando código:', err)
        this.adminCodeError = err.response?.data?.message || 'Código inválido. Intenta nuevamente.'
      } finally {
        this.verifyingCode = false
      }
    },

    closeAdminModal() {
      this.showAdminCodeModal = false
      this.adminCode = ''
      this.adminCodeError = null
      this.tempAdminEmail = null
    },

    loginWithGoogle() {
      window.location.href = getGoogleAuthUrl()
    }
  }
}
</script>

<style scoped>
.login-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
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
  padding: 0.7rem;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.06);
  color: white;
  font-size: 1rem;
  transition: all 0.2s;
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
  color: rgba(255, 255, 255, 0.4);
}

.code-input {
  text-align: center;
  font-size: 1.5rem;
  letter-spacing: 0.5rem;
  font-weight: 600;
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
  margin-top: 0.5rem;
  font-size: 1rem;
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

.separator {
  position: relative;
  text-align: center;
  margin: 1rem 0;
}

.separator::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 1px;
  background: rgba(255, 255, 255, 0.1);
}

.separator span {
  position: relative;
  background: rgba(10, 77, 63, 1);
  padding: 0 1rem;
  color: #b8e6d5;
  font-size: 0.9rem;
}

.btn-google {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 0.8rem;
  background: white;
  color: #444;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 1rem;
}

.btn-google:hover:not(:disabled) {
  background: #f8f8f8;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.btn-google:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.google-icon {
  width: 20px;
  height: 20px;
}

.forgot-password-link {
  text-align: center;
  margin-top: -0.25rem;
}

.forgot-link {
  color: #00b49d;
  font-size: 0.85rem;
  text-decoration: none;
  opacity: 0.85;
  transition: opacity 0.2s;
}

.forgot-link:hover {
  opacity: 1;
  text-decoration: underline;
}

.error-msg {
  color: #ff6b6b;
  text-align: center;
  font-size: 0.9rem;
  margin-top: 0.5rem;
  padding: 0.7rem;
  background: rgba(255, 107, 107, 0.1);
  border-radius: 6px;
  border: 1px solid rgba(255, 107, 107, 0.3);
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 1rem;
}

.modal-content {
  background: linear-gradient(135deg, #0a4d3f 0%, #073529 100%);
  padding: 2.5rem;
  border-radius: 20px;
  max-width: 500px;
  width: 100%;
  text-align: center;
  border: 1px solid rgba(0, 180, 157, 0.3);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

.modal-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.modal-content h3 {
  color: #ffffff;
  font-size: 1.8rem;
  margin-bottom: 1rem;
}

.modal-content p {
  color: #c8e6d9;
  margin-bottom: 1.5rem;
  line-height: 1.6;
}

.btn-modal-verify,
.btn-modal-cancel {
  padding: 0.8rem 2rem;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  margin: 0.5rem;
  font-size: 1rem;
}

.btn-modal-verify {
  background: #00b49d;
  color: white;
  border: none;
}

.btn-modal-verify:hover:not(:disabled) {
  background: #009688;
  transform: translateY(-2px);
}

.btn-modal-verify:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-modal-cancel {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
}

.btn-modal-cancel:hover {
  background: rgba(255, 255, 255, 0.1);
}

/* Transiciones */
.modal-enter-active, .modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from, .modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
  transition: transform 0.3s ease;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.9);
}
</style>