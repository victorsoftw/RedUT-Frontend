<!-- frontend/src/views/GoogleCallbackView.vue -->
<template>
  <div class="callback-container">
    <div class="callback-content">
      <div v-if="!error" class="spinner"></div>
      <div v-else class="error-icon">❌</div>
      
      <h2>{{ message }}</h2>
      <p v-if="error" class="error-text">{{ error }}</p>
      
      <div v-if="userInfo" class="user-info">
        <p><strong>Bienvenido:</strong> {{ userInfo.nombre }}</p>
        <p><strong>Email:</strong> {{ userInfo.email }}</p>
        <p v-if="userInfo.estado === 'egresado'" class="egresado-badge">
          🎓 Estudiante Egresado
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'

const router = useRouter()
const message = ref('Completando autenticación con Google...')
const error = ref(null)
const userInfo = ref(null)

onMounted(() => {
  try {
    // Obtener parámetros de la URL
    const urlParams = new URLSearchParams(window.location.search)
    const accessToken = urlParams.get('access_token')
    const userData = urlParams.get('user')
    const errorParam = urlParams.get('error')
    
    // Si hay error en la URL
    if (errorParam) {
      error.value = decodeURIComponent(errorParam)
      message.value = 'Error al autenticar con Google'
      
      setTimeout(() => {
        router.push('/login')
      }, 5000)
      return
    }
    
    // Si hay token de acceso
    if (accessToken) {
      // Guardar token
      localStorage.setItem('access_token', accessToken)
      
      // Parsear y guardar datos del usuario
      if (userData) {
        try {
          const user = JSON.parse(decodeURIComponent(userData))
          localStorage.setItem('user', JSON.stringify(user))
          userInfo.value = user
        } catch (e) {
          console.error('Error al parsear datos del usuario:', e)
        }
      }
      
      message.value = '¡Autenticación exitosa! Redirigiendo...'
      
      // Redirigir al home
      setTimeout(() => {
        router.push('/google/user')
      }, 2000)
    } else {
      error.value = 'No se recibió el token de acceso'
      message.value = 'Error en la autenticación'
      
      setTimeout(() => {
        router.push('/login')
      }, 3000)
    }
  } catch (err) {
    console.error('Error en callback de Google:', err)
    error.value = 'Error al procesar la autenticación'
    message.value = 'Hubo un problema'
    
    setTimeout(() => {
      router.push('/login')
    }, 3000)
  }
})
</script>

<style scoped>
.callback-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #0a4d3f 0%, #073529 50%, #05261c 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.callback-content {
  text-align: center;
  color: white;
  max-width: 500px;
}

.spinner {
  border: 4px solid rgba(255, 255, 255, 0.1);
  border-top: 4px solid #00b49d;
  border-radius: 50%;
  width: 60px;
  height: 60px;
  animation: spin 1s linear infinite;
  margin: 0 auto 2rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

h2 {
  font-size: 1.8rem;
  color: #dff6ee;
  margin-bottom: 1rem;
}

.error-text {
  color: #ff6b6b;
  margin-top: 1rem;
  padding: 1rem;
  background: rgba(255, 107, 107, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(255, 107, 107, 0.3);
}

.user-info {
  margin-top: 2rem;
  padding: 1.5rem;
  background: rgba(0, 180, 157, 0.1);
  border: 1px solid rgba(0, 180, 157, 0.3);
  border-radius: 12px;
}

.user-info p {
  color: #c8e6d9;
  margin: 0.5rem 0;
}

.user-info strong {
  color: #00b49d;
}

.egresado-badge {
  margin-top: 1rem;
  padding: 0.5rem 1rem;
  background: rgba(251, 191, 36, 0.2);
  border: 1px solid rgba(251, 191, 36, 0.4);
  border-radius: 8px;
  color: #fbbf24;
  font-weight: 600;
}
</style>
