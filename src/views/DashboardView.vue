<!-- frontend/src/views/DashboardView.vue - OPTIMIZADO -->
<template>
  <div class="dashboard">
    
    <!-- Crear nuevo post -->
    <div class="create-post-card" @click="showCreatePostModal = true">
      <div class="create-post-header">
        <div class="create-post-input">
          <span class="placeholder-text">¿Qué estás pensando, {{ userName }}?</span>
        </div>
      </div>
      <div class="create-post-actions">
        <button class="action-btn" @click.stop="showCreatePostModal = true">
          <Camera class="action-icon w-5 h-5" />
          <span>Crear Publicación</span>
        </button>
      </div>
    </div>

    <!-- Filtros del feed -->
    <div class="feed-filters">
      <button 
        :class="['filter-btn', { active: feedFilter === 'todos' }]" 
        @click="changeFeedFilter('todos')"
      >
        <Globe class="filter-icon w-5 h-5" />
        <span>Todos</span>
      </button>
      <button 
        :class="['filter-btn', { active: feedFilter === 'mi_universidad' }]" 
        @click="changeFeedFilter('mi_universidad')"
        title="Mi universidad"
      >
        <School class="filter-icon w-5 h-5" />
        <span>Mi Universidad</span>
      </button>
      <button 
        :class="['filter-btn', { active: feedFilter === 'mi_carrera' }]" 
        @click="changeFeedFilter('mi_carrera')"
        title="Mi carrera"
      >
        <GraduationCap class="filter-icon w-5 h-5" />
        <span>Mi Carrera</span>
      </button>
      <button 
        :class="['filter-btn', { active: feedFilter === 'siguiendo' }]" 
        @click="changeFeedFilter('siguiendo')"
        title="Siguiendo"
      >
        <Users class="filter-icon w-5 h-5" />
        <span>Siguiendo</span>
      </button>
    </div>

    <!-- Loading state -->
    <div v-if="loading" class="loading-posts">
      <div class="spinner"></div>
      <p>Cargando publicaciones...</p>
    </div>

    <!-- Lista de posts -->
    <div v-else class="posts-list">
      <template v-if="posts.length > 0">
        <PostCard 
          v-for="post in posts" 
          :key="post.id" 
          :post="post"
          @delete="handleDelete"
          @report="handleReport"
        />

        <!-- Load more -->
        <div v-if="loadingMore" class="load-more-section">
          <div class="spinner-small"></div>
          <span>Cargando más publicaciones...</span>
        </div>
      </template>

      <!-- Empty state -->
      <div v-else class="empty-state">
        <div class="empty-icon"><Mailbox class="w-16 h-16 inline-icon" /></div>
        <h3>No hay publicaciones</h3>
        <p>{{ getEmptyStateMessage() }}</p>
        <button @click="showCreatePostModal = true" class="btn-primary">
          <Sparkles class="btn-icon w-5 h-5 inline-icon" />
          Crear publicación
        </button>
      </div>
    </div>

    <!-- Modal -->
    <Teleport to="body">
      <CreatePostModal 
        v-if="showCreatePostModal" 
        :alcance-inicial="['mi_universidad', 'mi_carrera'].includes(feedFilter) ? 'universidad' : 'todas'"
        @close="showCreatePostModal = false"
        @created="handlePostCreated"
      />
    </Teleport>

  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, onActivated, onDeactivated, computed, nextTick } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { getPosts, deletePost } from '../services/posts'
import PostCard from '../components/Feed/PostCard.vue'
import CreatePostModal from '../components/Feed/CreatePostModal.vue'
import { Camera, Globe, Users, GraduationCap, School, Mailbox, Sparkles } from 'lucide-vue-next'

const currentUser = ref(null)
const posts = ref([])
const loading = ref(true)
const loadingMore = ref(false)
const showCreatePostModal = ref(false)
const feedFilter = ref('todos')
const currentPage = ref(1)
const hasMorePosts = ref(false)
const savedScrollPosition = ref(0)

defineOptions({ name: 'DashboardView' })

const userName = computed(() => {
  return currentUser.value?.nombre?.split(' ')[0] || 'Victor'
})

onMounted(async () => {
  const userData = localStorage.getItem('user')
  if (userData) {
    try {
      currentUser.value = JSON.parse(userData)
    } catch (e) {
      console.error('Error parsing user data:', e)
    }
  }
  await loadPosts()
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

onActivated(async () => {
  window.addEventListener('scroll', handleScroll)
  await nextTick()
  setTimeout(() => {
    window.scrollTo({ top: savedScrollPosition.value, behavior: 'instant' })
  }, 50)
})

onDeactivated(() => {
  window.removeEventListener('scroll', handleScroll)
})

onBeforeRouteLeave((to, from, next) => {
  savedScrollPosition.value = window.scrollY
  next()
})

const handleScroll = () => {
  
  const bottomOfWindow = window.innerHeight + window.scrollY >= document.documentElement.offsetHeight - 800
  if (bottomOfWindow && hasMorePosts.value && !loadingMore.value) {
    loadMorePosts()
  }
}

const loadPosts = async () => {
  loading.value = true
  
  try {
    const response = await getPosts(feedFilter.value, currentPage.value, 10)
    
    const postsData = response.data || []
    
    if (currentPage.value > 1) {
      posts.value = [...posts.value, ...postsData]
    } else {
      posts.value = postsData
    }
    
    hasMorePosts.value = response.current_page < response.last_page
    
  } catch (error) {
    console.error('Error al cargar posts:', error)
    posts.value = []
    hasMorePosts.value = false
  } finally {
    loading.value = false
  }
}

const changeFeedFilter = async (filter) => {
  if (filter === feedFilter.value) return
  
  feedFilter.value = filter
  currentPage.value = 1
  posts.value = []
  await loadPosts()
}

const loadMorePosts = async () => {
  if (loadingMore.value || !hasMorePosts.value) return
  
  loadingMore.value = true
  currentPage.value++
  
  try {
    const response = await getPosts(feedFilter.value, currentPage.value, 10)
    posts.value = [...posts.value, ...(response.data || [])]
    hasMorePosts.value = response.current_page < response.last_page
  } catch (error) {
    console.error('Error al cargar más posts:', error)
    currentPage.value-- // Revert page increment
  } finally {
    loadingMore.value = false
  }
}

const handleDelete = async (postId) => {
  if (!confirm('¿Estás seguro de que quieres eliminar esta publicación?')) {
    return
  }
  
  try {
    await deletePost(postId)
    posts.value = posts.value.filter(p => p.id !== postId)
  } catch (error) {
    console.error('Error al eliminar post:', error)
    alert('No se pudo eliminar la publicación')
  }
}

const handlePostCreated = (newPost) => {
  // En "Todos" solo van las publicaciones para todas las universidades;
  // una "solo mi universidad" aparece en Mi Universidad / Mi Carrera
  const vaEnEsteFeed = !(feedFilter.value === 'todos' && newPost?.alcance === 'universidad')
  if (newPost && vaEnEsteFeed) {
    posts.value.unshift(newPost)
  }
  showCreatePostModal.value = false
}

const handleReport = ({ type, id }) => {
  // TODO: Reemplazar con ReportModal cuando se implemente el Módulo 9
  // Por ahora usamos un alert nativo temporal
  const reason = window.prompt(
    '¿Por qué quieres reportar esta publicación?\n\n1. Contenido sexual/pornográfico\n2. Acoso o bullying\n3. Lenguaje ofensivo/groserías\n4. Spam o publicidad no deseada\n5. Desinformación\n6. Suplantación de identidad\n7. Otro\n\nEscribe el número o motivo:'
  )
  if (reason !== null) {
    // TODO: llamar a api.post('/reports', { type, id, reason })
    alert('✅ Reporte enviado. Lo revisaremos pronto. Gracias por ayudar a mantener la comunidad segura.')
  }
}

const getEmptyStateMessage = () => {
  const messages = {
    siguiendo: 'Sigue a más usuarios para ver sus publicaciones aquí',
    mi_carrera: 'Aún no hay publicaciones de tu carrera',
    mi_universidad: 'Aún no hay publicaciones de tu universidad',
    todos: 'Sé el primero en compartir algo con la comunidad'
  }
  return messages[feedFilter.value] || messages.todos
}
</script>

<style scoped>
.dashboard {
  max-width: 680px;
  margin: 0 auto;
  padding-bottom: 2rem;
}

.create-post-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 1rem;
  margin-bottom: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  cursor: pointer;
  transition: all 0.2s ease;
}

.create-post-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

.create-post-header {
  margin-bottom: 0.75rem;
}

.create-post-input {
  padding: 0.875rem 1.25rem;
  background: var(--bg-layout);
  border-radius: 20px;
  transition: background 0.2s;
}

.create-post-card:hover .create-post-input {
  background: #e4e6eb;
}

.placeholder-text {
  color: var(--text-secondary);
  font-size: 1.05rem;
}

.create-post-actions {
  display: flex;
  gap: 0.5rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--border-color);
}

.action-btn {
  flex: 1;
  padding: 0.625rem 0.75rem;
  background: transparent;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  color: var(--text-secondary);
  font-weight: 600;
  font-size: 0.95rem;
  transition: all 0.2s;
}

.action-btn:hover {
  background: var(--hover-bg);
}

.action-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.feed-filters {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 0.3rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 70px;
  z-index: 100;
}

.filter-btn {
  padding: 0.625rem 0.5rem;
  white-space: nowrap;
  background: transparent;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.9rem;
  color: var(--text-secondary);
  transition: all 0.15s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.filter-btn:hover:not(.active) {
  background: var(--hover-bg);
}

.filter-btn.active {
  background: var(--primary-color);
  color: white;
  box-shadow: 0 2px 8px var(--shadow-color);
}

.filter-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.loading-posts {
  background: var(--bg-card);
  border-radius: 12px;
  padding: 4rem 2rem;
  text-align: center;
}

.spinner {
  border: 4px solid var(--border-color);
  border-top: 4px solid var(--primary-color);
  border-radius: 50%;
  width: 48px;
  height: 48px;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 1rem;
}

.spinner-small {
  display: inline-block;
  border: 3px solid #fff;
  border-top: 3px solid transparent;
  border-radius: 50%;
  width: 16px;
  height: 16px;
  animation: spin 0.6s linear infinite;
  margin-right: 0.5rem;
  vertical-align: middle;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.posts-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.load-more-section {
  text-align: center;
  padding: 1rem 0;
}

.btn-load-more {
  padding: 0.875rem 2rem;
  background: var(--bg-card);
  color: var(--primary-color);
  border: 2px solid var(--primary-color);
  border-radius: 24px;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-load-more:hover:not(:disabled) {
  background: var(--primary-color);
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px var(--shadow-color);
}

.btn-load-more:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.empty-state {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 3rem 2rem;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1.5rem;
  opacity: 0.8;
  color: var(--text-secondary);
}

.empty-state h3 {
  color: var(--text-main);
  font-size: 1.5rem;
  margin-bottom: 0.75rem;
}

.empty-state p {
  color: #65676b;
  font-size: 1rem;
  margin-bottom: 2rem;
  line-height: 1.5;
}

.btn-primary {
  padding: 0.875rem 2rem;
  background: linear-gradient(135deg, #03837b 0%, #033d3c 100%);
  color: white;
  border: none;
  border-radius: 24px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  box-shadow: 0 4px 12px rgba(0, 180, 157, 0.3);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 180, 157, 0.4);
}

.btn-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

@media (max-width: 768px) {
  .dashboard {
    padding: 0 0.5rem 2rem;
  }

  .filter-btn span:not(.filter-icon) {
    display: none;
  }

  .action-btn span:not(.action-icon) {
    display: none;
  }
}

.w-5 { width: 1.25rem; }
.h-5 { height: 1.25rem; }
.w-16 { width: 4rem; }
.h-16 { height: 4rem; }
.inline-icon { display: inline-block; vertical-align: middle; margin-top: -2px; margin-right: 4px; }
</style>


