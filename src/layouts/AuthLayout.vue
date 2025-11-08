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
          <slot name="form" />
        </div>
      </div>

      <!-- COLUMNA DERECHA: Información -->
      <div class="auth-info-section">
        <div class="info-content">
          <img src="../assets/logo_RedUT.png" alt="UT de la Costa" class="logo-large" />
          
          <h2 class="info-title">¡Bienvenido a RedUT!</h2>
          
          <p class="info-description">
            RedUT conecta estudiantes de la UT de la Costa. 
            Comparte experiencias, colabora y mantente conectado.
          </p>

          <ul class="features-list">
            <li>
              <span class="check-icon">✓</span>
              Conectar con estudiantes de tu carrera
            </li>
            <li>
              <span class="check-icon">✓</span>
              Participar en grupos
            </li>
            <li>
              <span class="check-icon">✓</span>
              Compartir recursos académicos
            </li>
            <li>
              <span class="check-icon">✓</span>
              Eventos universitarios
            </li>
          </ul>

          <div class="cta-actions">
            <slot name="actions" />
          </div>

          <p class="initiative-text">
            Una iniciativa de la Universidad Tecnológica de la Costa - DITI
          </p>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router'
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
  backdrop-filter: blur(15px);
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
  background: #00b49d;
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
}

.initiative-text {
  text-align: center;
  color: #00b49d;
  font-size: 0.9rem;
  margin-top: 1.5rem;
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
}
</style>