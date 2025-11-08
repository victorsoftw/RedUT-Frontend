<!-- frontend/src/views/LoginView.vue -->
<template>
  <AuthLayout>
    <!-- Slot del formulario -->
    <template #form>
      <div class="login-content">
        <h2 class="page-title">Iniciar Sesión</h2>
        <LoginForm />
        <p class="help-text">
          <a href="#" @click.prevent="handleForgotPassword">¿Olvidaste tu contraseña?</a>
        </p>
        <button class="btn-create" @click="$router.push('/register')">
          Crear Cuenta Nueva
        </button>
      </div>
    </template>

    <!-- Slot de acciones -->
    <template #actions>
      <div class="action-buttons">
        <button class="btn-register" @click="$router.push('/register')">
          Registrarse
        </button>
        <button class="btn-login-secondary" @click="$router.push('/login')">
          Iniciar Sesión
        </button>
      </div>
    </template>
  </AuthLayout>
</template>

<script setup>
import { useRouter } from 'vue-router'
import AuthLayout from '../layouts/AuthLayout.vue'
import LoginForm from '../components/Auth/LoginForm.vue'

const router = useRouter()

const handleForgotPassword = () => {
  alert('Funcionalidad de recuperación de contraseña próximamente')
}
</script>

<style scoped>
.login-content {
  max-width: 400px;
  margin: 0 auto;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: #dff6ee;
  margin-bottom: 2rem;
  text-align: center;
}

.help-text {
  text-align: center;
  margin-top: 1rem;
  font-size: 0.9rem;
}

.help-text a {
  color: #00b49d;
  text-decoration: none;
  transition: color 0.2s;
}

.help-text a:hover {
  color: #00d4b8;
  text-decoration: underline;
}

.btn-create {
  width: 100%;
  padding: 0.8rem;
  margin-top: 1.5rem;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.95rem;
  transition: all 0.2s;
}

.btn-create:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: #00b49d;
  color: #00b49d;
}

/* Botones del panel derecho */
.action-buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.btn-register,
.btn-login-secondary {
  padding: 0.8rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.95rem;
}

.btn-register {
  background: #00b49d;
  color: white;
  border: none;
}

.btn-register:hover {
  background: #009688;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 180, 157, 0.4);
}

.btn-login-secondary {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
}

.btn-login-secondary:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: white;
}
</style>