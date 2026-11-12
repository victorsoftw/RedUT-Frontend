<!-- frontend/src/views/HomeView.vue -->
<template>
  <div class="home-wrapper">
    <!-- Navbar superior -->
    <Navbar />

    <!-- Imagen de fondo con overlay -->
    <div class="background-image"></div>
    <div class="background-overlay"></div>

    <!-- Contenido principal -->
    <div class="home-container">
      <div class="home-grid">
        
        <!-- COLUMNA IZQUIERDA: Formularios dinámicos -->
        <div class="left-panel">
          
          <!-- Mostrar LoginForm si showLogin es true -->
          <div v-if="showLogin" class="auth-box">
            <h2 class="form-title">Iniciar Sesión</h2>
            <LoginForm />
            <button class="btn-outline" @click="showRegister = true; showLogin = false">
              Crear Cuenta Nueva
            </button>
          </div>

          <!-- Mostrar RegisterForm si showRegister es true -->
          <div v-else-if="showRegister" class="auth-box">
            <h2 class="form-title">Crear Cuenta Nueva</h2>
            <RegisterForm />
            <p class="switch-text">
              ¿Ya tienes cuenta? 
              <a href="#" @click.prevent="showLogin = true; showRegister = false">Inicia sesión</a>
            </p>
          </div>

          <!-- Vista por defecto: sin formulario -->
          <div v-else class="welcome-box">
            <div class="welcome-content">
              <h1 class="main-title">Bienvenido a RedUT</h1>
              <p class="subtitle">
              <strong>Una propuesta de plataforma digital para conectar y mejorar la comunidad universitaria de las universidades tecnológicas de México, dando inicio en 
              la Universidad Tecnológica de la Costa.</strong>
              </p>
              
              <!-- Estadísticas visuales -->
              <div class="stats-grid">
                <div class="stat-item">
                  <div class="stat-icon">👥</div>
                  <div class="stat-number">1000+</div>
                  <div class="stat-label">Estudiantes</div>
                </div>
                <div class="stat-item">
                  <div class="stat-icon">📚</div>
                  <div class="stat-number">3</div>
                  <div class="stat-label">Direcciones académicas</div>
                </div>
                <div class="stat-item">
                  <div class="stat-icon">🎓</div>
                  <div class="stat-number">9</div>
                  <div class="stat-label">Carreras</div>
                </div>
              </div>

              <div class="action-buttons">
                <button @click="showLogin = true" class="btn-login">
                  Iniciar Sesión
                </button>
                <button @click="showRegister = true" class="btn-register">
                  Registrarse
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- COLUMNA DERECHA: Información y botones de navegación -->
        <div class="right-panel">
          <div class="info-card">
            <div class="logo-container">
              <img src="../assets/RU.png" alt="RedUT" class="logo" />
            </div>
            
            <h3 class="card-title">¡Bienvenido a RedUT!</h3>
            
            <p class="card-description">
              RedUT es una propuesta de red social universitaria que conectará a estudiantes 
              de las universidades tecnológicas de México, empezando por la UT de la Costa. Comparte experiencias, colabora en proyectos y mantente 
              conectado con tu comunidad universitaria.
            </p>

            <div class="features">
              <div class="feature-item">
                <div class="feature-icon">👥</div>
                <div class="feature-text">
                  <strong>Conecta</strong> con estudiantes de tu carrera y universidad
                </div>
              </div>
              <div class="feature-item">
                <div class="feature-icon">📚</div>
                <div class="feature-text">
                  <strong>Colabora</strong> en proyectos académicos y personales
                </div>
              </div>
              <div class="feature-item">
                <div class="feature-icon">📅</div>
                <div class="feature-text">
                  <strong>Mantente al día</strong> con eventos y noticias universitarias
                </div>
              </div>
              <div class="feature-item">
                <div class="feature-icon">💬</div>
                <div class="feature-text">
                  <strong>Participa</strong> en eventos y discusiones 
                </div>
              </div>
              <div class="feature-item">
                <div class="feature-icon">☝️</div>
                <div class="feature-text">
                  <strong>Comparte</strong> información, encuestas y ventas si eres emprendedor
                </div>
              </div>
            </div>

            <div class="cta-section">
              <p class="cta-text">
                Para comenzar, regístrate a continuación. Si ya te has registrado, puedes iniciar sesión.
              </p>
              
            </div>

            <p class="footer-text">
              Una iniciativa de DITI - Universidad Tecnológica de la Costa
            </p>
            
          </div>
        </div>

      </div>
    </div>

    <!-- Footer -->
    <Footer />

    <!-- Bienvenida y novedades (también antes de iniciar sesión) -->
    <NovedadesModal invitado @registrarse="showRegister = true; showLogin = false" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import LoginForm from '../components/Auth/LoginForm.vue'
import RegisterForm from '../components/Auth/RegisterForm.vue'
import Navbar from '../components/Navbar.vue'
import Footer from '../components/Footer.vue'
import NovedadesModal from '../components/Common/NovedadesModal.vue'

// Estado reactivo para controlar qué formulario mostrar
const showLogin = ref(false)
const showRegister = ref(false)

const handleForgotPassword = () => {
  alert('Funcionalidad de recuperación de contraseña próximamente')
}
</script>

<style scoped>
.home-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
}

/* === IMAGEN DE FONDO === */
.background-image {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: url('../assets/UTC-aereo.webp');
  background-size: cover;
  background-position: center;
  /* background-attachment: fixed eliminado: conflicta con compositing layers en prod */
  z-index: -2;
}

.background-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    135deg,
    rgba(10, 77, 63, 0.7) 0%,
    rgba(7, 53, 41, 0.65) 50%,
    rgba(5, 38, 28, 0.6) 100%
  );
  z-index: -1;
}

.home-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
   padding-top: 80px;
  position: relative;
}

.home-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  max-width: 1100px;
  width: 100%;
}

/* === PANEL IZQUIERDO === */
.left-panel {
  display: flex;
  align-items: center;
  justify-content: center;
}

.welcome-box {
  width: 100%;
  max-width: 480px;
}

.welcome-content {
  text-align: center;
  color: white;
}

.main-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.75rem;
  color: #ffffff;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
  line-height: 1.1;
}

.subtitle {
  font-size: 1.05rem;
  color: #f8f9f8;
  margin-bottom: 2rem;
  line-height: 1.5;
  font-weight: 300;
}

/* Estadísticas - más compactas */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-bottom: 2rem;
  padding: 1.25rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  isolation: isolate;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
}

.stat-icon {
  font-size: 1.5rem;
}

.stat-number {
  font-size: 1.5rem;
  font-weight: 700;
  color: white;
}

.stat-label {
  font-size: 0.8rem;
  color: #b8e6d5;
}

.action-buttons {
  display: flex;
  gap: 0.75rem;
  justify-content: center;
}

.btn-login,
.btn-register {
  padding: 0.8rem 2rem;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
  font-family: inherit;
}

.btn-login {
  background: #03837b;
  color: white;
  box-shadow: 0 3px 12px rgba(0, 180, 157, 0.3);
}

.btn-login:hover {
  background: #00a088;
  transform: translateY(-2px);
  box-shadow: 0 5px 18px rgba(0, 180, 157, 0.4);
}

.btn-register {
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.3);
  color: white;
  backdrop-filter: blur(10px);
}

.btn-register:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.5);
  transform: translateY(-2px);
}

/* Auth Box - más compacto */
.auth-box {
  background: rgba(255, 255, 255, 0.08);
  -webkit-backdrop-filter: blur(20px);
  backdrop-filter: blur(20px);
  isolation: isolate;
  padding: 2rem;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  max-width: 420px;
  width: 100%;
}

.form-title {
  color: #ffffff;
  font-size: 1.6rem;
  margin-bottom: 1.25rem;
  text-align: center;
  font-weight: 600;
}

.switch-text {
  text-align: center;
  margin-top: 0.75rem;
  color: #b8e6d5;
  font-size: 0.85rem;
}

.switch-text a {
  color: #03837b;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s;
}

.switch-text a:hover {
  color: #00d4b8;
  text-decoration: underline;
}

.btn-outline {
  width: 100%;
  padding: 0.65rem;
  margin-top: 0.75rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.9rem;
}

.btn-outline:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: #03837b;
}

/* === PANEL DERECHO - más compacto === */
.right-panel {
  display: flex;
  align-items: center;
  justify-content: center;
}

.info-card {
  background: rgba(255, 255, 255, 0.1);
  -webkit-backdrop-filter: blur(20px);
  backdrop-filter: blur(20px);
  isolation: isolate;
  padding: 2rem;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
  color: white;
  max-width: 480px;
}

.logo-container {
  text-align: center;
  margin-bottom: 1.25rem;
}

.logo {
  width: 100px;
  height: auto;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2));
  border-radius: 70px;
}

.card-title {
  font-size: 1.6rem;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 0.75rem;
  text-align: center;
}

.card-description {
  color: #c8e6d9;
  line-height: 1.6;
  margin-bottom: 1.5rem;
  text-align: center;
  font-size: 0.9rem;
}

.features {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  margin-bottom: 1.5rem;
}

.feature-item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.75rem;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 10px;
  transition: all 0.3s;
}

.feature-item:hover {
  background: rgba(255, 255, 255, 0.06);
  transform: translateX(5px);
}

.feature-icon {
  font-size: 1.3rem;
  flex-shrink: 0;
}

.feature-text {
  color: #cdeedd;
  font-size: 0.85rem;
  line-height: 1.4;
}

.feature-text strong {
  color: white;
  font-weight: 600;
}

.cta-section {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.cta-text {
  text-align: center;
  color: #b8e6d5;
  margin-bottom: 1.25rem;
  font-size: 0.85rem;
}

.cta-buttons {
  display: flex;
  gap: 0.75rem;
  justify-content: center;
}

.btn-primary-solid,
.btn-secondary-outline {
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  text-decoration: none;
  font-size: 0.9rem;
}

.btn-primary-solid {
  background: #03837b;
  color: white;
  border: none;
  box-shadow: 0 3px 12px rgba(0, 180, 157, 0.3);
}

.btn-primary-solid:hover {
  background: #00a088;
  transform: translateY(-2px);
  box-shadow: 0 5px 18px rgba(0, 180, 157, 0.4);
}

.btn-secondary-outline {
  background: rgba(255, 255, 255, 0.05);
  border: 2px solid rgba(255, 255, 255, 0.3);
  color: white;
}

.btn-secondary-outline:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.5);
  transform: translateY(-2px);
}

.footer-text {
  margin-top: 1.5rem;
  text-align: center;
  color: white;
  font-size: 0.8rem;
  font-weight: 500;
}

/* === RESPONSIVE === */
@media (max-width: 968px) {
  .home-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  .main-title {
    font-size: 2rem;
  }

  .stats-grid {
    padding: 1rem;
  }

  .info-card {
    padding: 1.5rem;
  }
}

@media (max-width: 768px) {
  .home-container {
    padding-top: 70px; /* Ajuste para móviles */
  }
}

@media (max-width: 640px) {
  .home-container {
    padding: 1rem 0.5rem;
    padding-top: 70px; /* Asegura el padding-top en móviles */
  }


  .stats-grid {
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }

  .action-buttons {
    flex-direction: column;
  }

  .btn-login,
  .btn-register {
    width: 100%;
  }

  .cta-buttons {
    flex-direction: column;
  }

  .btn-primary-solid,
  .btn-secondary-outline {
    width: 100%;
  }
}
</style>
