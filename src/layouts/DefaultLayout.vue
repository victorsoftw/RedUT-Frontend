<!-- frontend/src/layouts/DefaultLayout.vue -->
<template>
  <div class="flex flex-col min-h-screen bg-gradient-to-b from-green-800 to-green-700 text-white">
    <!-- Navbar -->
    <header class="bg-green-950/90 backdrop-blur-md shadow-md">
      <nav class="max-w-7xl mx-auto flex justify-between items-center py-4 px-6">
      <img src="../assets/Logo_RedUT2.png" :style="{width: '100px', height: '100px'}" alt="Imagen">
        <div class="text-2xl font-bold tracking-wide text-green-300">
          RedUT
        </div>
        <div class="space-x-6 text-sm font-medium">
          <RouterLink to="/" class="hover:text-green-300 transition">Inicio</RouterLink>
          <RouterLink to="/login" class="hover:text-green-300 transition">Iniciar sesión</RouterLink>
          <RouterLink to="/register" class="hover:text-green-300 transition">Registrarse</RouterLink>
        </div>
      </nav>
    </header>

    <!-- Main content -->
    <main class="flex-1">
      <RouterView />
    </main>

    <!-- Footer -->
    <footer class="bg-green-950/90 text-center py-4 text-sm">
      <div class="space-x-3">
        <RouterLink to="/about" class="hover:text-green-300">Acerca de</RouterLink>
        <span class="hover:text-green-300">|</span>
        <RouterLink to="/contact" class="hover:text-green-300">Contacto</RouterLink>
        <span class="hover:text-green-300">|</span>
        <RouterLink to="/privacy" class="hover:text-green-300">Privacidad</RouterLink>
        <span class="hover:text-green-300">|</span>
        <RouterLink to="/faq" class="hover:text-green-300">FAQ</RouterLink>
      </div>
      <p class="text-green-400 mt-2">&copy; {{ currentYear }} RedUT. Todos los derechos reservados.</p>
    </footer>
  </div>
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router'

const currentYear = new Date().getFullYear()
</script>

<style scoped>
body {
  background-image: url('https://www.utdelacosta.edu.mx/assets/img/universidad.webp');
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
}
</style>



