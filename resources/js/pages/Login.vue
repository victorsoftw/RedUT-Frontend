<template>
  <div class="min-h-screen flex">
    <!-- Panel Izquierdo: Formulario -->
    <div class="w-full lg:w-1/2 flex items-center justify-center bg-white">
      <div class="max-w-md w-full p-8 space-y-6">
        <!-- Logo -->
        <div class="text-center">
          <img
            src="/src/assets/Logo_RedUT.png"
            alt="RedUT Logo"
            class="mx-auto w-20 h-20 mb-2 drop-shadow-md"
          />
          <h1 class="text-3xl font-bold text-green-700">Bienvenido a RedUT</h1>
          <p class="text-gray-600 mt-1 text-sm">
            Conéctate con tu comunidad universitaria de la UTC.
          </p>
        </div>

        <!-- Formulario de Login -->
        <form @submit.prevent="login" class="mt-8 space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">Correo institucional</label>
            <input
              v-model="email"
              type="email"
              required
              class="w-full px-4 py-2 mt-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-600 focus:outline-none"
              placeholder="nombre@utdelacosta.edu.mx"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">Contraseña</label>
            <input
              v-model="password"
              type="password"
              required
              class="w-full px-4 py-2 mt-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-600 focus:outline-none"
              placeholder="********"
            />
          </div>

          <!-- Botón de acceso -->
          <button
            type="submit"
            class="w-full bg-green-700 hover:bg-green-800 text-white font-semibold py-2 rounded-lg transition duration-300"
          >
            Iniciar sesión
          </button>

          <!-- Opción de Google -->
          <div class="flex items-center justify-center mt-4">
            <span class="text-gray-400 text-sm">o</span>
          </div>
          <button
            type="button"
            class="w-full border border-gray-300 text-gray-700 py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-100 transition"
            @click="loginWithGoogle"
          >
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" class="w-5 h-5" />
            Continuar con Google
          </button>

          <!-- Enlaces -->
          <div class="text-center text-sm text-gray-500 mt-4">
            ¿No tienes cuenta?
            <a href="#" class="text-green-700 font-semibold hover:underline">Regístrate</a>
          </div>
        </form>

        <!-- Footer -->
        <footer class="pt-6 border-t border-gray-200 text-center text-xs text-gray-400 space-x-2">
          <a href="#" class="hover:underline">Acerca de</a>·
          <a href="#" class="hover:underline">Contacto</a>·
          <a href="#" class="hover:underline">Privacidad</a>·
          <a href="#" class="hover:underline">FAQ</a>
          <p class="mt-2">© 2025 RedUT - Universidad Tecnológica de la Costa</p>
        </footer>
      </div>
    </div>

    <!-- Panel Derecho: Imagen institucional -->
    <div
      class="hidden lg:block w-1/2 bg-cover bg-center relative"
      style="background-image: url('https://www.utdelacosta.edu.mx/assets/img/universidad.webp');"
    >
      <div class="absolute inset-0 bg-gradient-to-r from-green-900/70 to-green-700/50 flex flex-col justify-center items-center text-white p-10">
        <h2 class="text-4xl font-bold mb-4">RedUT</h2>
        <p class="text-lg text-center max-w-md leading-relaxed">
          La red social universitaria que conecta a estudiantes de la UT de la costa.
        </p>
        <ul class="mt-6 space-y-2 text-sm">
          <li>✅ Conecta con compañeros de tu carrera</li>
          <li>✅ Participa en proyectos y grupos</li>
          <li>✅ Mantente al tanto de eventos y noticias</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'

// Variables reactivas
const email = ref('')
const password = ref('')

// Función login
const login = async () => {
  try {
    const response = await axios.post('http://localhost:8000/api/login', {
      email: email.value,
      password: password.value
    })
    console.log('Login exitoso:', response.data)
    // Guardar token y redirigir después
  } catch (error) {
    console.error('Error al iniciar sesión:', error)
  }
}

// Función Google (pendiente de implementar)
const loginWithGoogle = () => {
  alert('Funcionalidad de Google aún no implementada')
}
</script>

<style scoped>
body {
  background-color: #ffffff;
}
</style>
