<template>
  <div class="admin-dashboard p-6">
    <h1 class="text-2xl font-bold mb-4 text-main">Dashboard General</h1>
    
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div class="stat-card">
        <h3>Usuarios Activos</h3>
        <p class="text-3xl font-bold text-primary">0</p>
      </div>
      <div class="stat-card">
        <h3>Reportes Pendientes</h3>
        <p class="text-3xl font-bold text-red-500">0</p>
      </div>
      <div class="stat-card">
        <h3>Publicaciones Totales</h3>
        <p class="text-3xl font-bold text-blue-500">0</p>
      </div>
    </div>
    
    <div class="card p-6">
      <h2 class="text-xl font-bold mb-4 text-main">Actividad Reciente</h2>
      <p class="text-secondary">Conectando con endpoints de estadísticas en breve...</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

onMounted(() => {
  console.log("Admin Dashboard Montado")
})
</script>

<style scoped>
.text-main {
  color: var(--text-main);
}
.text-secondary {
  color: var(--text-secondary);
}
.text-primary {
  color: var(--primary-color);
}
.stat-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
.stat-card h3 {
  color: var(--text-secondary);
  font-size: 1rem;
  margin-bottom: 0.5rem;
}
.card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
</style>
