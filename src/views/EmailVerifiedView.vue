<!-- frontend/src/views/EmailVerifiedView.vue -->
<template>
  <div class="email-verified-view">
    <div class="verification-container">
      
      <!-- Icono de éxito -->
      <div class="success-icon">
        <div class="checkmark-circle">
          <div class="checkmark"></div>
        </div>
      </div>

      <!-- Contenido -->
      <h1>¡Correo Verificado!</h1>
      <p class="success-message">
        Tu cuenta ha sido activada exitosamente. 
        Ya puedes iniciar sesión en RedUT.
      </p>

      <!-- Botones de acción -->
      <div class="actions">
        <router-link to="/login" class="btn-primary">
          Iniciar Sesión
        </router-link>
        <router-link to="/" class="btn-secondary">
          Volver al inicio
        </router-link>
      </div>

    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'

onMounted(() => {
  console.log('✅ Email verificado exitosamente')
})
</script>

<style scoped>
.email-verified-view {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #03837b 0%, #007a6a 100%);
  padding: 2rem;
}

.verification-container {
  background: white;
  border-radius: 24px;
  padding: 3rem 2rem;
  max-width: 500px;
  width: 100%;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.5s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.success-icon {
  margin-bottom: 2rem;
}

.checkmark-circle {
  width: 100px;
  height: 100px;
  margin: 0 auto;
  border-radius: 50%;
  background: #e7f3f1;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: scaleIn 0.5s ease-out 0.2s both;
}

@keyframes scaleIn {
  from {
    transform: scale(0);
  }
  to {
    transform: scale(1);
  }
}

.checkmark {
  width: 35px;
  height: 60px;
  border: solid #03837b;
  border-width: 0 6px 6px 0;
  transform: rotate(45deg);
  animation: checkmarkDraw 0.5s ease-out 0.5s both;
}

@keyframes checkmarkDraw {
  from {
    height: 0;
  }
  to {
    height: 60px;
  }
}

h1 {
  font-size: 2rem;
  font-weight: 700;
  color: #050505;
  margin: 0 0 1rem 0;
}

.success-message {
  font-size: 1.1rem;
  color: #65676b;
  margin: 0 0 2rem 0;
  line-height: 1.6;
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2rem;
}

.btn-primary,
.btn-secondary {
  padding: 1rem 2rem;
  border-radius: 12px;
  font-weight: 600;
  font-size: 1rem;
  text-decoration: none;
  transition: all 0.3s ease;
  display: inline-block;
}

.btn-primary {
  background: #03837b;
  color: white;
  box-shadow: 0 4px 12px rgba(0, 180, 157, 0.3);
}

.btn-primary:hover {
  background: #033d3c;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 180, 157, 0.4);
}

.btn-secondary {
  background: transparent;
  color: #03837b;
  border: 2px solid #03837b;
}

.btn-secondary:hover {
  background: #e7f3f1;
}

@media (max-width: 640px) {
  .verification-container {
    padding: 2rem 1.5rem;
  }

  h1 {
    font-size: 1.5rem;
  }

  .checkmark-circle {
    width: 80px;
    height: 80px;
  }

  .checkmark {
    width: 28px;
    height: 48px;
    border-width: 0 5px 5px 0;
  }
}
</style>


