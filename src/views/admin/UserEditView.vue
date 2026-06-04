<template>
  <div class="user-edit-view">
    <div class="view-header">
      <h1>Editar Usuario</h1>
      <p>Gestiona la información del usuario</p>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <p>Cargando información del usuario...</p>
    </div>

    <div v-else-if="user" class="user-edit-content">
      <!-- Aquí irá el formulario completo de edición -->
      <p>Formulario de edición para: {{ user.nombre }}</p>
    </div>

    <div v-else class="error-state">
      <p>Usuario no encontrado</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { adminUsersService } from '@/services/admin';

const route = useRoute();
const user = ref(null);
const loading = ref(true);

onMounted(async () => {
  try {
    const response = await adminUsersService.getUser(route.params.id);
    user.value = response.data.data.user;
  } catch (error) {
    console.error('Error loading user:', error);
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.user-edit-view {
  max-width: 1200px;
  margin: 0 auto;
}

.view-header {
  margin-bottom: 2rem;
}

.view-header h1 {
  font-size: 2rem;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 0.5rem;
}

.view-header p {
  color: #64748b;
  font-size: 1.1rem;
}

.loading-state,
.error-state {
  text-align: center;
  padding: 3rem;
  color: #64748b;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f1f5f9;
  border-top: 3px solid #03837b;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.user-edit-content {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
}
</style>


