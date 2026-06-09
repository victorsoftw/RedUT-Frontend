<!-- frontend/src/views/SearchView.vue -->
<template>
  <div class="search-page">
    <div class="search-sidebar">
      <h3 class="sidebar-title">Filtros de Búsqueda</h3>
      
      <div class="filter-group">
        <h4>TIPO DE RESULTADO</h4>
        <label class="filter-radio"><input type="radio" v-model="filters.type" value="all" @change="fetchResults"> Todo</label>
        <label class="filter-radio"><input type="radio" v-model="filters.type" value="users" @change="fetchResults"> <Users class="w-4 h-4 inline-icon" /> Personas</label>
        <label class="filter-radio"><input type="radio" v-model="filters.type" value="posts" @change="fetchResults"> <FileText class="w-4 h-4 inline-icon" /> Publicaciones</label>
        <label class="filter-radio"><input type="radio" v-model="filters.type" value="marketplace" @change="fetchResults"> <ShoppingBag class="w-4 h-4 inline-icon" /> Marketplace</label>
        <label class="filter-radio"><input type="radio" v-model="filters.type" value="events" @change="fetchResults"> <Calendar class="w-4 h-4 inline-icon" /> Eventos</label>
        <label class="filter-radio"><input type="radio" v-model="filters.type" value="news" @change="fetchResults"> <Newspaper class="w-4 h-4 inline-icon" /> Noticias y Anuncios</label>
      </div>

      <div v-if="filters.type === 'users' || filters.type === 'all'" class="filter-group">
        <h4>BUSCAR POR</h4>
        <label class="filter-radio"><input type="radio" v-model="searchBy" value="username" @change="fetchResults"> Nombre / Usuario</label>
        <label class="filter-radio"><input type="radio" v-model="searchBy" value="matricula" @change="fetchResults"> Matrícula</label>
      </div>
    </div>

    <!-- Resultados -->
    <div class="search-results-area">
      <div class="results-header">
        <div style="display: flex; align-items: baseline;">
          <h2>Resultados para "{{ query }}"</h2>
          <span class="results-count" v-if="!loading">{{ totalResults }} resultado{{ totalResults !== 1 ? 's' : '' }}</span>
        </div>
        <button class="btn-close-search" @click="router.push('/dashboard')">
          <i class="fas fa-times"></i> Cerrar
        </button>
      </div>

      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <span>Buscando...</span>
      </div>

      <div v-else-if="totalResults === 0 && query" class="empty-state">
        <div class="empty-icon"><Search class="w-12 h-12 text-gray-400" /></div>
        <h3>No encontramos nada</h3>
        <p>Intenta buscar con otras palabras clave o cambia los filtros.</p>
      </div>

      <div v-else class="results-content">
        <!-- Personas -->
        <div v-if="users.length > 0 && (filters.type === 'all' || filters.type === 'users')" class="results-section">
          <h3><Users class="w-5 h-5 inline-icon" /> Personas <span class="section-count">{{ users.length }}</span></h3>
          <div class="users-grid">
            <div v-for="user in users" :key="user.id" class="user-card" @click="goToProfile(user.username)">
              <img :src="getAvatarUrl(user.foto)" class="user-avatar" />
              <div class="user-info">
                <h4>{{ user.nombre }} {{ user.apellidos }}</h4>
                <p>@{{ user.username }}</p>
                <div v-if="user.matricula" class="user-badge">{{ user.matricula }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Publicaciones (posts del feed social) -->
        <div v-if="posts.length > 0 && (filters.type === 'all' || filters.type === 'posts')" class="results-section">
          <h3><FileText class="w-5 h-5 inline-icon" /> Publicaciones <span class="section-count">{{ posts.length }}</span></h3>
          <div class="posts-list">
            <PostCard 
              v-for="post in posts" 
              :key="post.id" 
              :post="post" 
            />
          </div>
        </div>

        <!-- Marketplace -->
        <div v-if="products.length > 0 && (filters.type === 'all' || filters.type === 'marketplace')" class="results-section">
          <h3><ShoppingBag class="w-5 h-5 inline-icon" /> Marketplace <span class="section-count">{{ products.length }}</span></h3>
          <div class="products-grid">
            <div v-for="p in products" :key="p.id" class="product-card" @click="router.push('/marketplace')">
              <div class="product-img-wrap">
                <img :src="getProductImg(p)" class="product-img" />
                <span class="product-price">${{ p.precio }}</span>
              </div>
              <div class="product-info">
                <h4>{{ p.titulo }}</h4>
                <p>{{ p.descripcion?.slice(0, 80) }}{{ p.descripcion?.length > 80 ? '…' : '' }}</p>
                <span class="product-seller">@{{ p.seller?.username }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Eventos -->
        <div v-if="events.length > 0 && (filters.type === 'all' || filters.type === 'events')" class="results-section">
          <h3><Calendar class="w-5 h-5 inline-icon" /> Eventos <span class="section-count">{{ events.length }}</span></h3>
          <div class="events-list">
            <div v-for="ev in events" :key="ev.id" class="event-card" @click="router.push('/noticias-eventos')">
              <div class="event-img-wrap">
                <img v-if="ev.imagen_portada" :src="getStorageUrl(ev.imagen_portada)" class="event-img" />
                <div v-else class="event-placeholder"><Calendar class="w-6 h-6 text-gray-400" /></div>
              </div>
              <div class="event-info">
                <span class="badge" :class="ev.categoria">{{ ev.categoria }}</span>
                <h4>{{ ev.titulo }}</h4>
                <p class="event-meta" v-if="ev.fecha_inicio"><i class="fas fa-clock"></i> {{ formatDate(ev.fecha_inicio) }}</p>
                <p class="event-meta" v-if="ev.lugar"><i class="fas fa-map-marker-alt"></i> {{ ev.lugar }}</p>
                <p class="event-desc">{{ ev.descripcion?.slice(0, 100) }}{{ ev.descripcion?.length > 100 ? '…' : '' }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Noticias y Anuncios -->
        <div v-if="news.length > 0 && (filters.type === 'all' || filters.type === 'news')" class="results-section">
          <h3><Newspaper class="w-5 h-5 inline-icon" /> Noticias y Anuncios <span class="section-count">{{ news.length }}</span></h3>
          <div class="events-list">
            <div v-for="n in news" :key="n.id" class="event-card" @click="router.push('/noticias-eventos')">
              <div class="event-img-wrap">
                <img v-if="n.imagen_portada" :src="getStorageUrl(n.imagen_portada)" class="event-img" />
                <div v-else class="event-placeholder"><Newspaper class="w-6 h-6 text-gray-400" /></div>
              </div>
              <div class="event-info">
                <span class="badge" :class="n.tipo">{{ n.tipo }}</span>
                <h4>{{ n.titulo }}</h4>
                <p class="event-desc">{{ n.contenido?.slice(0, 100) }}{{ n.contenido?.length > 100 ? '…' : '' }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fullSearch } from '@/services/search'
import PostCard from '@/components/Feed/PostCard.vue'
import { Search, Users, FileText, ShoppingBag, Calendar, Newspaper } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const query = ref(route.query.q || '')
const users = ref([])
const posts = ref([])
const products = ref([])
const events = ref([])
const news = ref([])
const loading = ref(false)
const searchBy = ref('username')
const filters = ref({ type: 'all' })

const totalResults = computed(() =>
  users.value.length + posts.value.length + products.value.length + events.value.length + news.value.length
)

const getAvatarUrl = (foto) => {
  if (!foto) return '/avatar-default.svg'
  if (foto.startsWith('http')) return foto
  return import.meta.env.VITE_API_URL.replace('/api', '') + '/media/file?path=' + foto
}

const getStorageUrl = (path) => {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return import.meta.env.VITE_API_URL.replace('/api', '') + '/media/file?path=' + path
}

const getProductImg = (p) => {
  if (!p.images) return '/placeholder-product.svg'
  const first = Array.isArray(p.images) ? p.images[0] : null
  if (!first) return '/placeholder-product.svg'
  if (typeof first === 'string') return first
  return getStorageUrl(first.imagen_url || first)
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  return new Intl.DateTimeFormat('es-MX', { weekday: 'short', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(dateStr))
}

const fetchResults = async () => {
  if (!query.value || query.value.length < 2) return
  
  loading.value = true
  try {
    const data = await fullSearch(query.value, { ...filters.value, search_by: searchBy.value })
    users.value = data.users || []
    posts.value = (data.posts || []).map(p => ({
      ...p,
      author: p.user ? { ...p.user, carrera: p.user.carrera?.nombre || 'Estudiante' } : p.author
    }))
    products.value = data.products || []
    events.value = data.events || []
    news.value = data.news || []
  } catch (error) {
    console.error('Error en búsqueda:', error)
  } finally {
    loading.value = false
  }
}

const goToProfile = (username) => {
  router.push(`/perfil/${username}`)
}

watch(() => route.query.q, (newQ) => {
  query.value = newQ || ''
  fetchResults()
})

onMounted(() => {
  fetchResults()
})
</script>

<style scoped>
.search-page {
  display: flex;
  gap: 1.5rem;
  max-width: 1200px;
  margin: 0 auto;
  align-items: flex-start;
  padding: 1rem;
}

.search-sidebar {
  width: 280px;
  background: var(--bg-card);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px var(--shadow-color);
  position: sticky;
  top: 90px;
  border: 1px solid var(--border-color);
  flex-shrink: 0;
}

.sidebar-title { margin: 0 0 1.5rem; font-size: 1.1rem; font-weight: 700; color: var(--text-main); }

.filter-group { margin-bottom: 1.5rem; }
.filter-group h4 { margin: 0 0 0.75rem; font-size: 0.82rem; color: var(--text-secondary); font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; }

.filter-radio {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  cursor: pointer;
  font-size: 0.9rem;
  color: var(--text-main);
  padding: 0.35rem 0.5rem;
  border-radius: 6px;
  transition: background 0.15s;
}
.filter-radio:hover { background: var(--hover-bg); }
.filter-radio input[type="radio"] { accent-color: var(--primary-color); width: 15px; height: 15px; cursor: pointer; }

.search-results-area {
  flex: 1;
  background: var(--bg-card);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px var(--shadow-color);
  min-height: 500px;
  border: 1px solid var(--border-color);
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 1rem;
  margin-bottom: 1.5rem;
}
.results-header h2 { margin: 0; font-size: 1.3rem; color: var(--text-main); word-wrap: break-word; }
.results-count { color: var(--text-secondary); font-size: 0.9rem; white-space: nowrap; margin-left: 1rem; }

.btn-close-search {
  background: rgba(239, 68, 68, 0.1);
  color: #EF4444;
  border: 1px solid rgba(239, 68, 68, 0.2);
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s;
}
.btn-close-search:hover {
  background: rgba(239, 68, 68, 0.2);
}

.loading-state { display: flex; align-items: center; justify-content: center; gap: 1rem; padding: 4rem; color: var(--text-secondary); }
.spinner { width: 36px; height: 36px; border: 3px solid var(--border-color); border-top-color: var(--primary-color); border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.empty-state { text-align: center; padding: 4rem 1rem; color: var(--text-secondary); }
.empty-icon { font-size: 4rem; opacity: 0.5; margin-bottom: 1rem; }

.results-section { margin-bottom: 2.5rem; }
.results-section h3 { margin: 0 0 1rem; font-size: 1.1rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem; }
.section-count { font-size: 0.8rem; background: var(--bg-layout); padding: 0.15rem 0.5rem; border-radius: 10px; color: var(--text-secondary); font-weight: 600; }

/* Users */
.users-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 1rem; }
.user-card { border: 1px solid var(--border-color); border-radius: 12px; padding: 1rem; text-align: center; cursor: pointer; background: var(--bg-card); transition: all 0.2s; }
.user-card:hover { transform: translateY(-2px); box-shadow: 0 4px 12px var(--shadow-color); border-color: var(--primary-color); }
.user-avatar { width: 70px; height: 70px; border-radius: 50%; object-fit: cover; margin-bottom: 0.75rem; border: 2px solid var(--border-color); }
.user-info h4 { margin: 0 0 0.25rem; font-size: 0.9rem; color: var(--text-main); }
.user-info p { margin: 0 0 0.5rem; font-size: 0.8rem; color: var(--text-secondary); }
.user-badge { background: rgba(3,131,123,0.1); color: var(--primary-color); font-size: 0.7rem; padding: 0.15rem 0.5rem; border-radius: 10px; display: inline-block; }

/* Posts */
.posts-list { display: flex; flex-direction: column; gap: 1.5rem; max-width: 680px; }

/* Products */
.products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem; }
.product-card { border: 1px solid var(--border-color); border-radius: 12px; overflow: hidden; cursor: pointer; background: var(--bg-card); transition: all 0.2s; }
.product-card:hover { transform: translateY(-2px); box-shadow: 0 4px 12px var(--shadow-color); border-color: var(--primary-color); }
.product-img-wrap { position: relative; aspect-ratio: 1; overflow: hidden; background: var(--bg-layout); }
.product-img { width: 100%; height: 100%; object-fit: cover; }
.product-price { position: absolute; bottom: 6px; right: 6px; background: var(--primary-color); color: white; font-size: 0.8rem; font-weight: 700; padding: 0.2rem 0.5rem; border-radius: 8px; }
.product-info { padding: 0.75rem; }
.product-info h4 { margin: 0 0 0.3rem; font-size: 0.9rem; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.product-info p { margin: 0 0 0.4rem; font-size: 0.8rem; color: var(--text-secondary); }
.product-seller { font-size: 0.75rem; color: var(--primary-color); font-weight: 600; }

/* Events / News */
.events-list { display: flex; flex-direction: column; gap: 1rem; }
.event-card { display: flex; gap: 1rem; padding: 1rem; border: 1px solid var(--border-color); border-radius: 12px; cursor: pointer; background: var(--bg-card); transition: all 0.2s; align-items: flex-start; }
.event-card:hover { transform: translateX(3px); box-shadow: 0 4px 12px var(--shadow-color); border-color: var(--primary-color); }
.event-img-wrap { width: 90px; height: 90px; flex-shrink: 0; border-radius: 8px; overflow: hidden; background: var(--bg-layout); display: flex; align-items: center; justify-content: center; }
.event-img { width: 100%; height: 100%; object-fit: cover; }
.event-placeholder { font-size: 2.5rem; }
.event-info { flex: 1; min-width: 0; }
.event-info h4 { margin: 0.25rem 0 0.4rem; font-size: 1rem; color: var(--text-main); }
.event-meta { margin: 0 0 0.25rem; font-size: 0.8rem; color: var(--text-secondary); display: flex; align-items: center; gap: 0.4rem; }
.event-desc { margin: 0; font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5; }

.badge { display: inline-block; padding: 0.15rem 0.5rem; border-radius: 4px; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; margin-bottom: 0.25rem; }
.badge.académico, .badge.academico { background: rgba(16,185,129,0.1); color: #10B981; }
.badge.cultural { background: rgba(139,92,246,0.1); color: #8B5CF6; }
.badge.deportivo { background: rgba(59,130,246,0.1); color: #3B82F6; }
.badge.social { background: rgba(245,158,11,0.1); color: #F59E0B; }
.badge.noticia { background: rgba(59,130,246,0.1); color: #3B82F6; }
.badge.anuncio { background: rgba(245,158,11,0.1); color: #F59E0B; }

@media (max-width: 768px) {
  .search-page { flex-direction: column; }
  .search-sidebar { width: 100%; position: static; }
}
</style>



