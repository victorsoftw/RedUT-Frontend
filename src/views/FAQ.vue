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
  max-width: 1000px;
  margin: 3rem auto;
  padding: 2rem;
  background: #03837b;
  border-radius: 12px;
  color: white;
  line-height: 1.7;
}
h1 {
  color: white;
  margin-bottom: 1rem;
}
.faq-item {
  margin-bottom: 1.5rem;
}
h3 {
  color: white;
}
</style>



