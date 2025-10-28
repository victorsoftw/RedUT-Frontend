<template>
  <div class="min-h-screen flex">
    <!-- Form y branding... (usa el componente completo que ya tienes) -->
    <div class="w-full lg:w-1/2 flex items-center justify-center bg-white">
      <!-- ... -->
    </div>
    <div class="hidden lg:block w-1/2 bg-cover bg-center" style="background-image:url('https://www.utdelacosta.edu.mx/assets/img/universidad.webp')">
      <!-- ... -->
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
const email = ref('')
const password = ref('')
const login = async () => {
  try {
    const res = await axios.post('http://localhost:8000/api/login', { email: email.value, password: password.value })
    console.log(res.data)
  } catch (e) {
    console.error(e.response?.data || e.message)
  }
}
</script>

<style scoped>
/* estilos específicos si necesitas */
</style>
