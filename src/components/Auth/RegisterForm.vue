<!-- frontend/src/components/Auth/RegisterForm.vue -->
<template>
  <form @submit.prevent="handleSubmit" class="register-form">
    
    <!-- Nombre completo -->
    <div class="form-group">
      <label for="nombre">Nombre completo</label>
      <input
        id="nombre"
        v-model="form.nombre"
        type="text"
        placeholder="Tu nombre"
        required
        :disabled="loading"
      />
    </div>

    <!-- Email institucional -->
    <div class="form-group">
      <label for="email">Correo Institucional</label>
      <input
        id="email"
        v-model="form.email"
        type="email"
        placeholder="tu correo @utdelacosta.edu.mx"
        required
        :disabled="loading"
        @blur="validateEmailFormat"
        @input="clearValidation"
      />
      <p v-if="emailError" class="field-error">{{ emailError }}</p>
      <p v-if="emailValid" class="field-success">✓ Formato de correo válido</p>
    </div>

    <!-- Información detectada (solo si email es válido) -->
    <transition name="fade">
      <div v-if="emailValid && matriculaInfo" class="info-box">
        <h4>📋 Información detectada:</h4>
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">Universidad:</span>
            <span class="info-value">UT de la Costa</span>
          </div>
          <div class="info-item">
            <span class="info-label">Dirección académica:</span>
            <span class="info-value">{{ carreraData?.direccion || 'N/A' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Carrera:</span>
            <span class="info-value">{{ carreraData?.nombre || 'N/A' }} <span class="nivel-badge">{{ carreraData?.nivel || 'TSU' }}</span></span>
          </div>
          <div class="info-item">
            <span class="info-label">Año de ingreso:</span>
            <span class="info-value">{{ matriculaInfo.anio_completo }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Plan de estudios:</span>
            <span class="info-value">{{ vigenciaInfo?.planEstudios === 'nuevo' ? 'Nuevo (3a 4m)' : 'Antiguo (3a 8m)' }}</span>
          </div>
          <div class="info-item" v-if="vigenciaInfo?.fechaEgreso">
            <span class="info-label">Graduación estimada:</span>
            <span class="info-value graduation-date">🎓 {{ formatDate(vigenciaInfo.fechaEgreso) }}</span>
          </div>
        </div>
        <p v-if="vigenciaInfo?.esEgresado" class="warning-egresado">
          ⚠️ Estudiante egresado ({{ formatDate(vigenciaInfo.fechaEgreso) }}) — No puede registrarse
        </p>
      </div>
    </transition>

    <!-- Contraseña -->
    <div class="form-group">
      <label for="password">Crear Contraseña</label>
      <input
        id="password"
        v-model="form.password"
        type="password"
        placeholder="Mínimo 6 caracteres"
        required
        :disabled="loading"
      />
    </div>

    <!-- Confirmar contraseña -->
    <div class="form-group">
      <label for="password_confirmation">Confirmar Contraseña</label>
      <input
        id="password_confirmation"
        v-model="form.password_confirmation"
        type="password"
        placeholder="Repite tu contraseña"
        required
        :disabled="loading"
      />
    </div>

    <!-- Botón submit -->
    <button 
      type="submit" 
      class="btn-primary" 
      :disabled="loading || !emailValid || (vigenciaInfo && vigenciaInfo.esEgresado)">
      {{ loading ? 'Creando cuenta...' : 'Crear Cuenta' }}
    </button>

    <!-- Separador -->
    <!--
    <div class="separator">
      <span>o</span>
    </div>

    Botón de Google OAuth
    <button type="button" @click="loginWithGoogle" class="btn-google" :disabled="loading">
      <svg class="google-icon" viewBox="0 0 24 24">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
      </svg>
      Continuar con Google
    </button>
    -->

    <!-- Mensaje de error -->
    <p v-if="error" class="error-msg">{{ error }}</p>

    <!-- Modal de verificación de email -->
    <transition name="modal">
  <div v-if="showVerificationModal" class="modal-overlay" @click="closeModal">
    <div class="modal-content" @click.stop>
      <div class="modal-icon">📧</div>
      <h3>¡Revisa tu correo!</h3>
      <p>Hemos enviado un enlace de verificación a:</p>
      <p class="modal-email">{{ form.email }}</p>
      <p class="modal-hint">Haz clic en el enlace para activar tu cuenta.</p>
      
      <!-- Temporizador para reenvío -->
      <div v-if="canResendEmail" class="resend-section">
        <p class="resend-text">¿No recibiste el correo?</p>
        <button 
          @click="resendVerificationEmail" 
          class="btn-resend"
          :disabled="resendingEmail"
        >
          {{ resendingEmail ? 'Reenviando...' : '📬 Reenviar correo' }}
        </button>
      </div>
      
      <!-- Contador para reenvío -->
      <div v-else class="countdown-section">
        <p class="countdown-text">
          Podrás reenviar el correo en {{ resendCountdown }} segundos
        </p>
      </div>

      <!-- Mensaje de éxito al reenviar -->
      <div v-if="resendSuccess" class="success-alert">
        ✅ Correo reenviado exitosamente
      </div>

      <!-- Mensaje de error al reenviar -->
      <div v-if="resendError" class="error-alert">
        ❌ {{ resendError }}
      </div>

      <button @click="closeModal" class="btn-modal-ok">Entendido</button>
    </div>
  </div>
</transition>

  </form>
</template>

<script>
import { 
  register, 
  validateInstitutionalEmail, 
  parseMatricula, 
  getGoogleAuthUrl,
  getCarreraInfo,
  calcularVigencia,
  resendVerificationEmail as resendEmail // ✅ Importar correctamente
} from '../../services/auth'

export default {
  name: 'RegisterForm',
  data() {
    return {
      // Formulario principal
      form: {
        nombre: '',
        email: '',
        password: '',
        password_confirmation: '',
      },
      
      // Información de matrícula
      matriculaInfo: null,
      carreraData: null,
      vigenciaInfo: null,
      
      // Validación de email
      emailValid: false,
      emailError: null,
      
      // Estados generales
      error: null,
      loading: false,
      showVerificationModal: false,
      
      // ✅ Estados de reenvío (FUERA de form)
      canResendEmail: false,
      resendCountdown: 60,
      resendingEmail: false,
      resendSuccess: false,
      resendError: null,
      resendInterval: null,
    }
  },
  
  methods: {
    validateEmailFormat() {
      this.emailError = null
      this.emailValid = false
      this.matriculaInfo = null
      this.carreraData = null
      this.vigenciaInfo = null
      
      if (!this.form.email) return

      // Validar formato
      if (!validateInstitutionalEmail(this.form.email)) {
        this.emailError = 'Formato inválido. Debe ser: al00-000-0000@utdelacosta.edu.mx'
        return
      }

      // Extraer datos de matrícula
      const data = parseMatricula(this.form.email)
      if (!data) {
        this.emailError = 'No se pudo procesar la matrícula'
        return
      }

      this.matriculaInfo = data

      // Obtener información de carrera
      const carrera = getCarreraInfo(data.prefijo)
      if (!carrera) {
        this.emailError = `Código de carrera no válido: ${data.prefijo}`
        return
      }

      this.carreraData = carrera

      // Calcular vigencia
      this.vigenciaInfo = calcularVigencia(data.anio_completo)

      if (this.vigenciaInfo.esEgresado) {
        this.emailError = `Estudiante egresado (fecha de egreso: ${this.vigenciaInfo.fechaEgreso}). No puedes registrarte.`
        return
      }

      this.emailValid = true
    },

    clearValidation() {
      if (this.emailValid) {
        this.emailValid = false
        this.matriculaInfo = null
        this.carreraData = null
        this.vigenciaInfo = null
      }
    },

    async handleSubmit() {
      this.error = null

      // Validación de contraseñas
      if (this.form.password !== this.form.password_confirmation) {
        this.error = 'Las contraseñas no coinciden'
        return
      }

      if (this.form.password.length < 6) {
        this.error = 'La contraseña debe tener al menos 6 caracteres'
        return
      }

      if (!this.emailValid) {
        this.error = 'Por favor ingresa un correo institucional válido'
        return
      }

      if (this.vigenciaInfo && this.vigenciaInfo.esEgresado) {
        this.error = 'Estudiantes egresados no pueden registrarse'
        return
      }

      this.loading = true

      try {
        const payload = {
          nombre: this.form.nombre,
          email: this.form.email,
          password: this.form.password,
          password_confirmation: this.form.password_confirmation,
          carrera_id: this.carreraData.carrera_id,
          direccion_academica_id: this.carreraData.direccion_academica_id,
          anio_ingreso: this.matriculaInfo.anio_completo,
          fecha_ingreso: this.vigenciaInfo.fechaIngreso,
          fecha_graduacion_esperada: this.vigenciaInfo.fechaEgreso,
          duracion_plan_meses: this.vigenciaInfo.mesesLimite
        }

        await register(payload)
        
        // Mostrar modal de verificación
        this.showVerificationModal = true
        
        // ✅ Iniciar temporizador para reenvío
        this.startResendTimer()
        
      } catch (err) {
        console.error(err)
        this.error = err.response?.data?.message || 'Error al registrarse. Intenta nuevamente.'
        
        if (err.response?.data?.errors) {
          const errors = err.response.data.errors
          this.error = Object.values(errors).flat().join(', ')
        }
      } finally {
        this.loading = false
      }
    },

    // ✅ NUEVO: Iniciar temporizador de 60 segundos
    startResendTimer() {
      this.canResendEmail = false
      this.resendCountdown = 60

      this.resendInterval = setInterval(() => {
        this.resendCountdown--
        
        if (this.resendCountdown <= 0) {
          this.canResendEmail = true
          clearInterval(this.resendInterval)
        }
      }, 1000)
    },

    // ✅ NUEVO: Reenviar email de verificación
    async resendVerificationEmail() {
      this.resendingEmail = true
      this.resendSuccess = false
      this.resendError = null

      try {
        await resendEmail(this.form.email)
        
        this.resendSuccess = true
        
        // Reiniciar temporizador
        this.startResendTimer()
        
        // Ocultar mensaje después de 5 segundos
        setTimeout(() => {
          this.resendSuccess = false
        }, 5000)
        
      } catch (err) {
        console.error(err)
        this.resendError = 'Error al reenviar el correo. Intenta nuevamente.'
        
        setTimeout(() => {
          this.resendError = null
        }, 5000)
      } finally {
        this.resendingEmail = false
      }
    },

    loginWithGoogle() {
      window.location.href = getGoogleAuthUrl()
    },

    closeModal() {
      // ✅ Limpiar temporizador
      if (this.resendInterval) {
        clearInterval(this.resendInterval)
      }

      this.showVerificationModal = false
      this.form = {
        nombre: '',
        email: '',
        password: '',
        password_confirmation: '',
      }
      this.emailValid = false
      this.matriculaInfo = null
      this.carreraData = null
      this.vigenciaInfo = null
      
      // ✅ Resetear estados de reenvío
      this.canResendEmail = false
      this.resendCountdown = 60
      this.resendSuccess = false
      this.resendError = null
    },

    formatDate(date) {
      if (!date) return '';
      // Si la fecha es un string (YYYY-MM-DD), la parseamos primero anexándole tiempo para evitar desajustes de zona horaria
      const d = new Date(typeof date === 'string' && !date.includes('T') ? date + 'T00:00:00' : date);
      return d.toLocaleDateString('es-MX', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })
    }
  },

  // ✅ Limpiar temporizador al destruir componente
  beforeUnmount() {
    if (this.resendInterval) {
      clearInterval(this.resendInterval)
    }
  }
}
</script>

<style scoped>
.register-form {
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
  font-family: inherit;
}

input:focus {
  outline: none;
  border-color: #03837b;
  background: rgba(255, 255, 255, 0.1);
}

input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

input::placeholder {
  color: rgba(255, 255, 255, 0.4);
}

.field-error {
  color: #ff6b6b;
  font-size: 0.8rem;
  margin-top: -0.25rem;
}

.field-success {
  color: #4ade80;
  font-size: 0.8rem;
  margin-top: -0.25rem;
}

/* Info Box */
.info-box {
  background: rgba(0, 180, 157, 0.08);
  border: 1px solid rgba(0, 180, 157, 0.3);
  border-radius: 12px;
  padding: 1.25rem;
  margin: 0.5rem 0;
}

.info-box h4 {
  color: #03837b;
  font-size: 1rem;
  margin: 0 0 1rem 0;
  font-weight: 600;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.nivel-badge {
  display: inline-block;
  background: rgba(0, 180, 157, 0.2);
  color: #03837b;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 0.1rem 0.4rem;
  border-radius: 4px;
  margin-left: 0.3rem;
  vertical-align: middle;
  letter-spacing: 0.5px;
}

.graduation-date {
  color: #4ade80;
  font-weight: 600;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.info-label {
  font-size: 0.75rem;
  color: #b8e6d5;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-value {
  font-size: 0.9rem;
  color: #ffffff;
  font-weight: 500;
}

.warning-egresado {
  margin-top: 1rem;
  padding: 0.75rem;
  background: rgba(251, 191, 36, 0.1);
  border: 1px solid rgba(251, 191, 36, 0.3);
  border-radius: 8px;
  color: #fbbf24;
  font-size: 0.9rem;
  text-align: center;
}

.btn-primary {
  padding: 0.8rem;
  background: #03837b;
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
  background: #033d3c;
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
  margin-bottom: 0.5rem;
  line-height: 1.6;
}

.modal-email {
  color: #03837b;
  font-weight: 600;
  font-size: 1.1rem;
  margin: 1rem 0;
}

.modal-hint {
  color: #b8e6d5;
  font-size: 0.9rem;
  margin-bottom: 2rem;
}

.btn-modal-ok {
  padding: 0.8rem 2rem;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  margin: 0.5rem;
  font-size: 1rem;
  background: #03837b;
  color: white;
  border: none;
}

.btn-modal-ok:hover {
  background: #033d3c;
  transform: translateY(-2px);
}

/* Transiciones */
.fade-enter-active, .fade-leave-active {
  transition: all 0.3s ease;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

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

@media (max-width: 640px) {
  .info-grid {
    grid-template-columns: 1fr;
  }
}

/* Sección de reenvío */
.resend-section {
  margin: 1.5rem 0;
  padding: 1rem;
  background: rgba(0, 180, 157, 0.1);
  border-radius: 12px;
  border: 1px solid rgba(0, 180, 157, 0.3);
}

.resend-text {
  color: #c8e6d9;
  font-size: 0.9rem;
  margin: 0 0 0.75rem 0;
}

.btn-resend {
  padding: 0.7rem 1.5rem;
  background: #03837b;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.95rem;
}

.btn-resend:hover:not(:disabled) {
  background: #033d3c;
  transform: translateY(-2px);
}

.btn-resend:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Countdown */
.countdown-section {
  margin: 1.5rem 0;
  padding: 0.75rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.countdown-text {
  color: #b8e6d5;
  font-size: 0.85rem;
  margin: 0;
}

/* Alertas */
.success-alert,
.error-alert {
  padding: 0.75rem;
  border-radius: 8px;
  margin: 1rem 0;
  font-size: 0.9rem;
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.success-alert {
  background: rgba(74, 222, 128, 0.1);
  color: #4ade80;
  border: 1px solid rgba(74, 222, 128, 0.3);
}

.error-alert {
  background: rgba(255, 107, 107, 0.1);
  color: #ff6b6b;
  border: 1px solid rgba(255, 107, 107, 0.3);
}
</style>