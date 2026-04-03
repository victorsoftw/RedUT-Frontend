<template>
  <section class="page-section">
    <h1>Preguntas Frecuentes (FAQ)</h1>

    <div class="faq-item" v-for="(item, index) in faqs" :key="index">
      <h3>{{ item.pregunta }}</h3>
      <p>{{ item.respuesta }}</p>
    </div>
  </section>
</template>

<script setup>
const faqs = [
  { pregunta: '¿Qué es RedUT?', respuesta: 'Es una red social exclusiva para estudiantes y docentes de la Universidad Tecnológica de la Costa.' },
  { pregunta: '¿Cómo puedo registrarme?', respuesta: 'Puedes hacerlo desde la página principal usando tu correo institucional.' },
  { pregunta: '¿Es gratuita?', respuesta: 'Sí, el uso de RedUT es completamente gratuito.' },
  { pregunta: '¿Puedo eliminar mi cuenta?', respuesta: 'Sí, puedes hacerlo desde tu perfil en la sección “Configuración de cuenta”.' }
]
</script>

<style scoped>
.page-section {
  max-width: 900px;
  margin: 3rem auto;
  padding: 2rem;
  color: #c8e6d9;
}
h1 {
  color: #00b49d;
  margin-bottom: 2rem;
}
.faq-item {
  margin-bottom: 1.5rem;
}
h3 {
  color: #00b49d;
}
</style>
