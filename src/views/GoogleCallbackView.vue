<!-- frontend/src/views/GoogleCallbackView.vue -->
<template>
  <div class="callback-view">
    <div class="callback-container">
      <div class="spinner"></div>
      <h2>{{ message }}</h2>
      <p v-if="error" class="error">{{ error }}</p>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const message = ref('Autenticando con Google...')
const error = ref(null)

onMounted(() => {
  const token = route.query.access_token
  const errorParam = route.query.error

  if (errorParam) {
    error.value = decodeURIComponent(errorParam)
    message.value = 'Error en la autenticación'
    
    setTimeout(() => {
      router.push('/login')
    }, 3000)
    return
  }

  if (token) {
    // Guardar token en localStorage
    localStorage.setItem('access_token', token)
    
    message.value = '¡Autenticación exitosa!'
    
    // Obtener datos del usuario
    fetchUserData(token)
  } else {
    error.value = 'No se recibió el token de autenticación'
    message.value = 'Error en la autenticación'
    
    setTimeout(() => {
      router.push('/login')
    }, 3000)
  }
})

const fetchUserData = async (token) => {
  try {
    const response = await fetch('http://localhost:8000/api/google/user', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json'
      }
    })

    if (response.ok) {
      const user = await response.json()
      localStorage.setItem('user', JSON.stringify(user))
      
      setTimeout(() => {
        router.push('/dashboard')
      }, 1000)
    } else {
      throw new Error('Error al obtener datos del usuario')
    }
  } catch (err) {
    console.error('Error:', err)
    error.value = 'Error al completar la autenticación'
    
    setTimeout(() => {
      router.push('/login')
    }, 3000)
  }
}
</script>

<style scoped>
.callback-view {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #03837b 0%, #007a6a 100%);
}

.callback-container {
  background: white;
  border-radius: 16px;
  padding: 3rem 2rem;
  text-align: center;
  max-width: 400px;
  width: 100%;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.spinner {
  width: 50px;
  height: 50px;
  margin: 0 auto 1.5rem;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #03837b;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

h2 {
  font-size: 1.5rem;
  color: #050505;
  margin: 0 0 0.5rem 0;
}

p {
  color: #65676b;
  margin: 0;
}

.error {
  color: #c41e3a;
  margin-top: 1rem;
}
</style>


