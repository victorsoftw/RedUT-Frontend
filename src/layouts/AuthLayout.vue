<!-- frontend/src/layouts/AuthLayout.vue -->
<template>
  <div class="auth-layout">
    <!-- Contenedor con dos columnas -->
    <div class="auth-container">
      
      <!-- COLUMNA IZQUIERDA: Formulario -->
      <div class="auth-form-section">
        <div class="back-link">
          <RouterLink to="/" class="back-btn">
            ← Volver al inicio
          </RouterLink>
        </div>
        
        <div class="form-wrapper">
          <!-- Toggle entre Registro y Login -->
          <transition name="fade" mode="out-in">
            
            <!-- REGISTRO -->
            <div v-if="showRegister" key="register">
              <h2 class="form-title">Crear Cuenta Nueva</h2>
              <RegisterForm />
              <p class="toggle-text">
                ¿Ya tienes cuenta? 
                <a @click.prevent="showRegister = false">Inicia sesión</a>
              </p>
            </div>

            <!-- LOGIN -->
            <div v-else key="login">
              <h2 class="form-title">Iniciar Sesión</h2>
              <LoginForm />
              <p class="toggle-text">
                ¿No tienes cuenta? 
                <a @click.prevent="showRegister = true">Crear Cuenta Nueva</a>
              </p>
            </div>

          </transition>
        </div>
      </div>

      <!-- COLUMNA DERECHA: Información -->
      <div class="auth-info-section">
        <div class="info-content">
          <img src="../assets/Logo_RedUT2.png" alt="UT de la Costa" class="logo-large" />
          
          <h2 class="info-title">¡Bienvenido a RedUT!</h2>
          
          <p class="info-description">
            RedUT conecta estudiantes de la UT de la Costa. 
            Comparte experiencias, colabora y mantente conectado.
          </p>

          <ul class="features-list">
            <li>
              <span class="check-icon">✓</span>
              Conoce a otras personas 
            </li>
            <li>
              <span class="check-icon">✓</span>
              Colabora en proyectos
            </li>
            <li>
              <span class="check-icon">✓</span>
              Mantente al día con eventos y anuncios
            </li>
            <li>
              <span class="check-icon">✓</span>
              participa en discusiones
            </li>
          </ul>

          <div class="cta-actions">
            <button 
              class="cta-btn"
              :class="{ active: showRegister }"
              @click="showRegister = true"
            >
              Registrarse
            </button>
            <button 
              class="cta-btn"
              :class="{ active: !showRegister }"
              @click="showRegister = false"
            >
              Iniciar Sesión
            </button>
          </div>

          <p class="initiative-text">
            Una iniciativa de DITI - Universidad Tecnológica de la Costa
          </p>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import RegisterForm from '../components/Auth/RegisterForm.vue'
import LoginForm from '../components/Auth/LoginForm.vue'

const route = useRoute()

// Determinar qué mostrar según la ruta
const showRegister = ref(route.path === '/register')
</script>

<style scoped>
.auth-layout {
  min-height: 100vh;
  background: linear-gradient(135deg, #0d5f4f 0%, #08402f 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.auth-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3rem;
  max-width: 1200px;
  width: 100%;
  background: rgba(255, 255, 255, 0.05);
  -webkit-backdrop-filter: blur(15px);
  backdrop-filter: blur(15px);
  isolation: isolate;
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  overflow: hidden;
}

/* === SECCIÓN IZQUIERDA (FORMULARIO) === */
.auth-form-section {
  padding: 3rem;
  display: flex;
  flex-direction: column;
}

.back-link {
  margin-bottom: 2rem;
}

.back-btn {
  color: white;
  text-decoration: none;
  font-size: 0.95rem;
  transition: color 0.2s;
}

.back-btn:hover {
  color: #00d4b8;
}

.form-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

/* Título del formulario */
.form-title {
  font-size: 2rem;
  font-weight: 700;
  color: #dff6ee;
  margin-bottom: 2rem;
  text-align: center;
}

/* Link de toggle */
.toggle-text {
  text-align: center;
  margin-top: 1.5rem;
  color: #b8e6d5;
  font-size: 0.95rem;
}

.toggle-text a {
  color: #03837b;
  cursor: pointer;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.2s;
}

.toggle-text a:hover {
  color: #00d4b8;
  text-decoration: underline;
}

/* === SECCIÓN DERECHA (INFO) === */
.auth-info-section {
  background: rgba(0, 180, 157, 0.08);
  padding: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-left: 1px solid rgba(255, 255, 255, 0.1);
}

.info-content {
  max-width: 450px;
  color: white;
}

.logo-large {
  width: 140px;
  height: auto;
  margin: 0 auto 2rem;
  display: block;
}

.info-title {
  font-size: 2rem;
  font-weight: 700;
  color: #dff6ee;
  margin-bottom: 1rem;
  text-align: center;
}

.info-description {
  color: #b8e6d5;
  line-height: 1.7;
  margin-bottom: 2rem;
  text-align: center;
}

.features-list {
  list-style: none;
  padding: 0;
  margin-bottom: 2rem;
}

.features-list li {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin-bottom: 1rem;
  color: #cdeedd;
  font-size: 0.95rem;
}

.check-icon {
  background: #03837b;
  color: white;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 0.8rem;
  flex-shrink: 0;
}

.cta-actions {
  margin: 2rem 0;
  padding: 1.5rem 0;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  gap: 1rem;
}

.cta-btn {
  flex: 1;
  padding: 0.8rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.95rem;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
}

.cta-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: white;
}

.cta-btn.active {
  background: #03837b;
  border-color: #03837b;
  color: white;
}

.initiative-text {
  text-align: center;
  color: #03837b;
  font-size: 0.9rem;
  margin-top: 1.5rem;
}

/* Animación de fade */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* === RESPONSIVE === */
@media (max-width: 968px) {
  .auth-container {
    grid-template-columns: 1fr;
  }

  .auth-info-section {
    border-left: none;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
  }

  .auth-form-section,
  .auth-info-section {
    padding: 2rem;
  }

  .info-title {
    font-size: 1.5rem;
  }

  .form-title {
    font-size: 1.75rem;
  }
}
</style>


