<!-- frontend/src/views/SinglePostView.vue -->
<template>
  <div class="single-post-view">
    <div class="header-action">
      <button class="back-btn" @click="$router.push('/dashboard')">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
        Volver al inicio
      </button>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Cargando publicación...</p>
    </div>

    <div v-else-if="error" class="error-state">
      <p>{{ error }}</p>
      <button class="btn-primary" @click="$router.push('/dashboard')">Ir al inicio</button>
    </div>

    <div v-else-if="post" class="post-container">
      <PostCard :post="post" @delete="handleDelete" @report="handleReport" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PostCard from '@/components/Feed/PostCard.vue'
import api from '@/services/api'

const route = useRoute()
const router = useRouter()
const post = ref(null)
const loading = ref(true)
const error = ref(null)

const fetchPost = async () => {
  const postId = route.params.id
  if (!postId) return
  
  loading.value = true
  error.value = null
  
  try {
    // Intentamos cargar la publicación específica si el backend lo soporta
    // Usualmente Laravel Resource Controllers tienen un show() en GET /api/posts/{id}
    const response = await api.get(`/posts/${postId}`)
    post.value = response.data
  } catch (err) {
    console.error('Error al cargar la publicación:', err)
    error.value = 'No se pudo cargar la publicación. Es posible que haya sido eliminada.'
  } finally {
    loading.value = false
  }
}

const handleDelete = (deletedPostId) => {
  if (post.value && post.value.id === deletedPostId) {
    router.push('/dashboard')
  }
}

const handleReport = () => {
  // Manejado internamente por el PostCard o emitido hacia aquí
}

onMounted(() => {
  fetchPost()
})

// Refetch si el parámetro id cambia
watch(() => route.params.id, () => {
  fetchPost()
})
</script>

<style scoped>
.single-post-view {
  max-width: 680px;
  margin: 0 auto;
  padding: 1rem 0;
}

.header-action {
  margin-bottom: 1rem;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: transparent;
  border: none;
  color: var(--text-secondary);
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  padding: 0.5rem 0;
  transition: color 0.2s;
}

.back-btn:hover {
  color: var(--primary-color);
}

.back-btn svg {
  width: 20px;
  height: 20px;
}

.loading-state, .error-state {
  text-align: center;
  padding: 4rem 2rem;
  background: var(--bg-card);
  border-radius: 12px;
  border: 1px solid var(--border-color);
}

.error-state {
  color: var(--text-secondary);
}

.error-state p {
  margin-bottom: 1.5rem;
}

.spinner {
  width: 36px;
  height: 36px;
  border: 4px solid var(--border-color);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>



