<!-- frontend/src/views/RegisterView.vue -->
<template>
  <AuthLayout>
    <!-- Slot del formulario -->
    <template #form>
      <div class="register-content">
        <h2 class="page-title">Crear Cuenta Nueva</h2>
        <RegisterForm />
        <p class="login-link">
          ¿Ya tienes cuenta? 
          <a href="#" @click.prevent="$router.push('/login')">Inicia sesión</a>
        </p>
      </div>
    </template>

    <!-- Slot de acciones -->
    <template #actions>
      <div class="action-buttons">
        <button class="btn-register-active" @click="$router.push('/register')">
          Registrarse
        </button>
        <button class="btn-login" @click="$router.push('/login')">
          Iniciar Sesión
        </button>
      </div>
    </template>
  </AuthLayout>
</template>

<script setup>
import { useRouter } from 'vue-router'
import AuthLayout from '../layouts/AuthLayout.vue'
import RegisterForm from '../components/Auth/RegisterForm.vue'

const router = useRouter()
</script>

<style scoped>
.register-content {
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

.login-link {
  text-align: center;
  margin-top: 1.5rem;
  color: #b8e6d5;
  font-size: 0.95rem;
}

.login-link a {
  color: #03837b;
  text-decoration: none;
  transition: color 0.2s;
}

.login-link a:hover {
  color: #00d4b8;
  text-decoration: underline;
}

/* Botones del panel derecho */
.action-buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.btn-register-active,
.btn-login {
  padding: 0.8rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.95rem;
}

.btn-register-active {
  background: #03837b;
  color: white;
  border: none;
}

.btn-register-active:hover {
  background: #033d3c;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 180, 157, 0.4);
}

.btn-login {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
}

.btn-login:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: white;
}
</style>


