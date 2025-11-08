<!-- frontend/src/views/DashboardView.vue -->
<template>
  <div class="dashboard">
    
    <!-- Crear nuevo post -->
    <div class="create-post-card">
      <div class="create-post-header">
        <img :src="currentUser?.foto || '/default-avatar.png'" alt="Tu foto" class="create-post-avatar" />
        <button @click="showCreatePostModal = true" class="create-post-input">
          ¿Qué estás pensando, {{ currentUser?.nombre?.split(' ')[0] }}?
        </button>
      </div>
      <div class="create-post-actions">
        <button class="action-btn" @click="showCreatePostModal = true">
          <span class="action-icon">📷</span>
          Foto/Video
        </button>
        <button class="action-btn" @click="showCreatePostModal = true">
          <span class="action-icon">😊</span>
          Sentimiento
        </button>
      </div>
    </div>

    <!-- Filtros del feed -->
    <div class="feed-filters">
      <button 
        :class="['filter-btn', { active: feedFilter === 'all' }]" 
        @click="feedFilter = 'all'"
      >
        🌐 Todos
      </button>
      <button 
        :class="['filter-btn', { active: feedFilter === 'friends' }]" 
        @click="feedFilter = 'friends'"
      >
        👥 Amigos
      </button>
      <button 
        :class="['filter-btn', { active: feedFilter === 'carrera' }]" 
        @click="feedFilter = 'carrera'"
      >
        🎓 Mi Carrera
      </button>
    </div>

    <!-- Loading state -->
    <div v-if="loading" class="loading-posts">
      <div class="spinner"></div>
      <p>Cargando publicaciones...</p>
    </div>

    <!-- Lista de posts -->
    <div v-else class="posts-list">
      <PostCard 
        v-for="post in filteredPosts" 
        :key="post.id" 
        :post="post"
        @like="handleLike"
        @comment="handleComment"
        @share="handleShare"
      />

      <!-- Empty state -->
      <div v-if="filteredPosts.length === 0" class="empty-state">
        <div class="empty-icon">📭</div>
        <h3>No hay publicaciones</h3>
        <p>Sé el primero en compartir algo con la comunidad</p>
        <button @click="showCreatePostModal = true" class="btn-primary">
          Crear publicación
        </button>
      </div>
    </div>

    <!-- Modal para crear post -->
    <CreatePostModal 
      v-if="showCreatePostModal" 
      @close="showCreatePostModal = false"
      @created="handlePostCreated"
    />

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import PostCard from '../components/Feed/PostCard.vue'
import CreatePostModal from '../components/Feed/CreatePostModal.vue'

const currentUser = ref(null)
const posts = ref([])
const loading = ref(true)
const showCreatePostModal = ref(false)
const feedFilter = ref('all')

// Cargar usuario actual
onMounted(() => {
  const userData = localStorage.getItem('user')
  if (userData) {
    currentUser.value = JSON.parse(userData)
  }
  loadPosts()
})

// Cargar posts (simulado - luego conectar con API)
const loadPosts = async () => {
  loading.value = true
  
  // Simulación - reemplazar con llamada real a API
  setTimeout(() => {
    posts.value = [
      {
        id: 1,
        user: {
          id: 2,
          nombre: 'María González',
          foto: null,
          carrera: 'Tecnologías de la Información'
        },
        texto: '¡Acabo de terminar mi proyecto final! 🎉 Gracias a todos por el apoyo.',
        images: [],
        tiene_video: false,
        likes_count: 15,
        comments_count: 3,
        shares_count: 1,
        liked_by_me: false,
        created_at: '2025-01-15T10:30:00Z'
      },
      {
        id: 2,
        user: {
          id: 3,
          nombre: 'Carlos Ramírez',
          foto: null,
          carrera: 'Administración'
        },
        texto: '¿Alguien quiere formar equipo para el hackathon del próximo mes? 💻',
        images: [],
        tiene_video: false,
        likes_count: 8,
        comments_count: 5,
        shares_count: 0,
        liked_by_me: true,
        created_at: '2025-01-15T09:15:00Z'
      }
    ]
    loading.value = false
  }, 1000)
}

// Filtrar posts según el filtro seleccionado
const filteredPosts = computed(() => {
  if (feedFilter.value === 'all') return posts.value
  if (feedFilter.value === 'friends') {
    // Filtrar solo posts de amigos (implementar lógica)
    return posts.value
  }
  if (feedFilter.value === 'carrera') {
    // Filtrar solo posts de la misma carrera
    return posts.value.filter(post => 
      post.user.carrera === currentUser.value?.carrera
    )
  }
  return posts.value
})

// Handlers
const handleLike = (postId) => {
  const post = posts.value.find(p => p.id === postId)
  if (post) {
    post.liked_by_me = !post.liked_by_me
    post.likes_count += post.liked_by_me ? 1 : -1
  }
}

const handleComment = (postId) => {
  console.log('Comentar en post:', postId)
  // Implementar lógica de comentarios
}

const handleShare = (postId) => {
  console.log('Compartir post:', postId)
  // Implementar lógica de compartir
}

const handlePostCreated = (newPost) => {
  posts.value.unshift(newPost)
  showCreatePostModal.value = false
}
</script>

<style scoped>
.dashboard {
  max-width: 680px;
  margin: 0 auto;
}

/* === CREATE POST CARD === */
.create-post-card {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.create-post-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.create-post-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.create-post-input {
  flex: 1;
  padding: 0.75rem 1rem;
  background: #f0f2f5;
  border: none;
  border-radius: 24px;
  text-align: left;
  color: #65676b;
  cursor: pointer;
  font-size: 1rem;
  transition: background 0.2s;
}

.create-post-input:hover {
  background: #e4e6eb;
}

.create-post-actions {
  display: flex;
  gap: 0.5rem;
  padding-top: 0.75rem;
  border-top: 1px solid #e4e6eb;
}

.action-btn {
  flex: 1;
  padding: 0.5rem;
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  color: #65676b;
  font-weight: 600;
  transition: background 0.2s;
}

.action-btn:hover {
  background: #f0f2f5;
}

.action-icon {
  font-size: 1.2rem;
}

/* === FEED FILTERS === */
.feed-filters {
  background: white;
  border-radius: 8px;
  padding: 0.5rem;
  margin-bottom: 1rem;
  display: flex;
  gap: 0.5rem;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.filter-btn {
  flex: 1;
  padding: 0.5rem 1rem;
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  color: #65676b;
  transition: all 0.2s;
}

.filter-btn:hover {
  background: #f0f2f5;
}

.filter-btn.active {
  background: #e7f3f1;
  color: #00b49d;
}

/* === LOADING === */
.loading-posts {
  background: white;
  border-radius: 8px;
  padding: 3rem;
  text-align: center;
}

.spinner {
  border: 4px solid #f0f2f5;
  border-top: 4px solid #00b49d;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* === POSTS LIST === */
.posts-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

/* === EMPTY STATE === */
.empty-state {
  background: white;
  border-radius: 8px;
  padding: 3rem;
  text-align: center;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.empty-state h3 {
  color: #050505;
  margin-bottom: 0.5rem;
}

.empty-state p {
  color: #65676b;
  margin-bottom: 1.5rem;
}

.btn-primary {
  padding: 0.75rem 2rem;
  background: #00b49d;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary:hover {
  background: #009688;
  transform: translateY(-1px);
}

/* === RESPONSIVE === */
@media (max-width: 768px) {
  .dashboard {
    padding: 0.5rem;
  }

  .feed-filters {
    overflow-x: auto;
    flex-wrap: nowrap;
  }

  .filter-btn {
    white-space: nowrap;
  }
}
</style>