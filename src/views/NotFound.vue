<template>
  <div class="not-found-section">
    <div class="not-found-card">
      <div class="error-code">404</div>
      <h1>Página no encontrada</h1>
      <p class="subtitle">
        La ruta que buscas no existe o fue movida. Puede que hayas escrito mal la dirección
        o que el enlace esté desactualizado.
      </p>
      <div class="actions">
        <router-link to="/" class="btn-primary">Ir al inicio</router-link>
        <router-link to="/explorar" class="btn-secondary">Explorar RedUT</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
// No lógica adicional necesaria
</script>

<style scoped>
.not-found-section {
  min-height: 80vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.not-found-card {
  max-width: 600px;
  width: 100%;
  background: #015f59;
  border-radius: 16px;
  padding: 3rem 2.5rem;
  text-align: center;
  color: #e0f2ef;
}

.error-code {
  font-size: 7rem;
  font-weight: 800;
  color: #80cbc4;
  line-height: 1;
  margin-bottom: 1rem;
  letter-spacing: -4px;
}

h1 {
  color: #ffffff;
  font-size: 1.8rem;
  margin-bottom: 1rem;
  font-weight: 700;
}

.subtitle {
  color: #b2dfdb;
  font-size: 1rem;
  line-height: 1.7;
  margin-bottom: 2rem;
}

.actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

.btn-primary {
  display: inline-block;
  background: #80cbc4;
  color: #013a36;
  font-weight: 700;
  padding: 0.7rem 1.6rem;
  border-radius: 8px;
  text-decoration: none;
  font-size: 0.95rem;
  transition: background 0.2s;
}

.btn-primary:hover {
  background: #4db6ac;
}

.btn-secondary {
  display: inline-block;
  background: transparent;
  color: #80cbc4;
  font-weight: 600;
  padding: 0.7rem 1.6rem;
  border-radius: 8px;
  text-decoration: none;
  font-size: 0.95rem;
  border: 2px solid #80cbc4;
  transition: background 0.2s, color 0.2s;
}

.btn-secondary:hover {
  background: #80cbc4;
  color: #013a36;
}
</style>
