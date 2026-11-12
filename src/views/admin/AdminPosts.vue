<!-- frontend/src/views/admin/AdminPosts.vue -->
<template>
  <div class="admin-posts">
    <div class="page-header">
      <div>
        <h1 class="page-title"><FileText :size="22" class="title-icon" /> Gestión de Publicaciones</h1>
        <p class="page-subtitle">Modera el contenido publicado en la plataforma</p>
      </div>
    </div>

    <!-- Filtros -->
    <div class="filters-bar">
      <div class="search-wrap">
        <span class="search-icon-inner"><Search :size="15" /></span>
        <input v-model="search" @input="debouncedLoad" type="text"
          placeholder="Buscar en publicaciones..." class="search-input" />
        <button v-if="search" @click="clearSearch" class="clear-btn"><X :size="14" /></button>
      </div>
      <select v-model="filterStatus" @change="loadPosts" class="filter-select">
        <option value="">Todos</option>
        <option value="activo">Activas</option>
        <option value="oculto">Ocultas</option>
      </select>
    </div>

    <div class="table-card">
      <div v-if="loading" class="table-state">
        <div class="spinner"></div><p>Cargando publicaciones...</p>
      </div>
      <div v-else-if="error" class="table-state error-state">
        <p class="error-msg"><AlertTriangle :size="15" /> {{ error }}</p>
        <button @click="loadPosts" class="btn-retry">Reintentar</button>
      </div>
      <div v-else-if="posts.length === 0" class="table-state">
        <InboxIcon :size="48" class="empty-icon-svg" />
        <p>No se encontraron publicaciones.</p>
      </div>
      <div v-else>
        <div class="posts-list">
          <div v-for="post in posts" :key="post.id" class="post-item" :class="{ 'post-hidden': isHidden(post) }">
            <div class="post-header">
              <div class="post-user">
                <img :src="getAvatar(post.user)" class="post-avatar" />
                <div>
                  <p class="post-username">{{ post.user?.nombre || 'Usuario' }}</p>
                  <p class="post-date">{{ formatDate(post.created_at) }}</p>
                </div>
              </div>
              <div class="post-meta">
                <span class="post-id">#{{ post.id }}</span>
                <span class="status-pill" :class="isHidden(post) ? 'status-hidden' : 'status-active'">
                  {{ isHidden(post) ? 'Oculta' : 'Activa' }}
                </span>
              </div>
            </div>
            <p class="post-body">{{ truncate(post.texto, 200) }}</p>
            <div v-if="post.images && post.images.length > 0" class="post-images">
              <img v-for="img in post.images.slice(0, 3)" :key="img.id" :src="getImageUrl(img.imagen_url)" class="post-thumbnail" />
              <span v-if="post.images.length > 3" class="more-images">+{{ post.images.length - 3 }}</span>
            </div>
            <div v-if="post.video?.url" class="post-images">
              <video :src="post.video.url" class="post-video-admin" controls playsinline preload="metadata"></video>
            </div>
            <div class="post-stats">
              <span><Heart :size="13" class="stat-icon" /> {{ post.likes_count || 0 }}</span>
              <span><MessageCircle :size="13" class="stat-icon" /> {{ post.comments_count || 0 }}</span>
              <span><Flag :size="13" class="stat-icon" /> {{ post.reports_count || 0 }} reportes</span>
            </div>
            <div class="post-actions">
              <button v-if="!isHidden(post)" @click="confirmHide(post)" class="action-btn btn-warn">
                <EyeOff :size="14" /> Ocultar
              </button>
              <button v-else @click="doRestore(post.id)" class="action-btn btn-restore">
                <Eye :size="14" /> Restaurar
              </button>
              <button @click="confirmDelete(post)" class="action-btn btn-delete">
                <Trash2 :size="14" /> Eliminar
              </button>
            </div>
          </div>
        </div>

        <!-- Paginación -->
        <div v-if="pagination.last_page > 1" class="pagination">
          <button class="page-btn" :disabled="pagination.current_page <= 1" @click="goToPage(pagination.current_page - 1)">← Anterior</button>
          <span class="page-info">Pág. {{ pagination.current_page }} de {{ pagination.last_page }}</span>
          <button class="page-btn" :disabled="pagination.current_page >= pagination.last_page" @click="goToPage(pagination.current_page + 1)">Siguiente →</button>
        </div>
      </div>
    </div>

    <!-- Modal Confirmación -->
    <div v-if="confirmModal.show" class="modal-overlay" @click.self="confirmModal.show = false">
      <div class="modal-card modal-sm">
        <div class="modal-header">
          <h3>{{ confirmModal.title }}</h3>
          <button @click="confirmModal.show = false" class="modal-close"><X :size="16" /></button>
        </div>
        <div class="modal-body">
          <p>{{ confirmModal.message }}</p>
          <div v-if="confirmModal.showReason" class="reason-wrap">
            <label>Motivo (el autor lo verá en sus notificaciones)</label>
            <textarea v-model="hideReason" maxlength="500" placeholder="Ej. Lenguaje ofensivo hacia otros estudiantes" class="reason-input"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="confirmModal.show = false" class="btn-modal btn-secondary">Cancelar</button>
          <button @click="confirmModal.action(); confirmModal.show = false"
            class="btn-modal" :class="confirmModal.danger ? 'btn-danger' : 'btn-primary'">
            {{ confirmModal.confirmText }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { FileText, Search, AlertTriangle, InboxIcon, Heart, MessageCircle, Flag, EyeOff, Eye, Trash2, X } from 'lucide-vue-next'
import { getPosts, hidePost, restorePost, deletePost } from '@/services/admin'

const posts = ref([])
const loading = ref(true)
const error = ref(null)
const search = ref('')
const filterStatus = ref('')
const currentPage = ref(1)
const hideReason = ref('')
const pagination = ref({ current_page: 1, last_page: 1, total: 0 })
const confirmModal = ref({ show: false, title: '', message: '', confirmText: '', danger: false, action: () => {}, showReason: false })

let searchTimeout = null
const debouncedLoad = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => { currentPage.value = 1; loadPosts() }, 400)
}

const loadPosts = async () => {
  loading.value = true; error.value = null
  try {
    const params = { page: currentPage.value }
    if (search.value) params.search = search.value
    if (filterStatus.value) params.estado = filterStatus.value
    const res = await getPosts(params)
    const data = res.data || res
    posts.value = data.data || data
    if (data.last_page) pagination.value = { current_page: data.current_page, last_page: data.last_page, total: data.total }
  } catch (e) {
    error.value = e.response?.data?.message || 'Error al cargar publicaciones'
  } finally { loading.value = false }
}

const clearSearch = () => { search.value = ''; loadPosts() }
const goToPage = (page) => { currentPage.value = page; loadPosts() }

const confirmHide = (post) => {
  hideReason.value = ''
  confirmModal.value = {
    show: true, title: 'Ocultar publicación', showReason: true,
    message: `¿Ocultar la publicación #${post.id} de @${post.user?.username}? Dejará de verse en RedUT hasta que la restaures.`,
    confirmText: 'Ocultar', danger: true,
    action: () => doHide(post.id)
  }
}

const doHide = async (id) => {
  try { await hidePost(id, { reason: hideReason.value }); await loadPosts() }
  catch (e) { alert('Error: ' + (e.response?.data?.message || 'No se pudo ocultar')) }
}

const doRestore = async (id) => {
  try { await restorePost(id); await loadPosts() }
  catch (e) { alert('Error al restaurar') }
}

const confirmDelete = (post) => {
  confirmModal.value = {
    show: true, title: 'Eliminar publicación', showReason: false,
    message: `¿Eliminar permanentemente la publicación #${post.id}? Se borran también sus comentarios y reacciones, y se avisará al autor. Esta acción no se puede deshacer.`,
    confirmText: 'Eliminar', danger: true,
    action: () => doDelete(post.id)
  }
}

const doDelete = async (id) => {
  try { await deletePost(id); await loadPosts() }
  catch (e) { alert('Error al eliminar') }
}

const getAvatar = (user) => {
  if (!user?.foto) return '/avatar-default.svg'
  if (user.foto.startsWith('http')) return user.foto
  const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
  return `${base}/media/file?path=${user.foto}`
}
const getImageUrl = (path) => {
  if (!path) return ''
  if (path.startsWith('http')) return path
  const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
  return `${base}/media/file?path=${path}`
}
const isHidden = (post) => post.estado === 'oculto'
const truncate = (text, len) => text && text.length > len ? text.slice(0, len) + '…' : (text || '—')
const formatDate = (d) => d ? new Date(d).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'

onMounted(loadPosts)
</script>

<style scoped>
.admin-posts { padding: 1.5rem; }
.page-header { margin-bottom: 1.5rem; }
.page-title { font-size: 1.8rem; font-weight: 800; color: var(--text-main); margin: 0; }
.page-subtitle { color: var(--text-secondary); margin: 0.25rem 0 0; font-size: 0.95rem; }

.filters-bar { display: flex; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap; }
.search-wrap { position: relative; flex: 1; min-width: 250px; }
.search-icon-inner { position: absolute; left: 0.75rem; top: 50%; transform: translateY(-50%); pointer-events: none; }
.search-input { width: 100%; padding: 0.6rem 2.5rem 0.6rem 2.25rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-main); font-size: 0.9rem; }
.search-input:focus { outline: none; border-color: var(--primary-color); }
.clear-btn { position: absolute; right: 0.75rem; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: var(--text-secondary); }
.filter-select { padding: 0.6rem 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-main); cursor: pointer; }

.table-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.table-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem 2rem; gap: 1rem; color: var(--text-secondary); }
.empty-icon-svg { opacity: 0.25; color: var(--text-secondary); }
.title-icon { display: inline-block; vertical-align: middle; margin-right: 0.4rem; color: var(--primary-color); }
.stat-icon { display: inline-block; vertical-align: middle; opacity: 0.7; }
.spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-top-color: var(--primary-color); border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.btn-retry { padding: 0.5rem 1.25rem; background: var(--primary-color); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; }

.posts-list { display: flex; flex-direction: column; gap: 0; }
.post-item { padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border-color); transition: background 0.15s; }
.post-item:hover { background: var(--hover-bg); }
.post-item:last-child { border-bottom: none; }
.post-hidden { opacity: 0.6; border-left: 3px solid #e74c3c; }

.post-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem; flex-wrap: wrap; gap: 0.5rem; }
.post-user { display: flex; align-items: center; gap: 0.75rem; }
.post-avatar { width: 36px; height: 36px; border-radius: 50%; object-fit: cover; }
.post-username { font-weight: 600; color: var(--text-main); margin: 0; font-size: 0.9rem; }
.post-date { color: var(--text-secondary); margin: 0; font-size: 0.75rem; }
.post-meta { display: flex; align-items: center; gap: 0.5rem; }
.post-id { font-size: 0.75rem; color: var(--text-secondary); font-family: monospace; }

.status-pill { display: inline-block; padding: 0.2rem 0.75rem; border-radius: 20px; font-size: 0.75rem; font-weight: 600; }
.status-active { background: rgba(39,174,96,0.15); color: #27ae60; }
.status-hidden { background: rgba(231,76,60,0.15); color: #e74c3c; }

.post-body { color: var(--text-main); font-size: 0.9rem; line-height: 1.5; margin: 0 0 0.75rem; }
.post-stats { display: flex; gap: 1rem; font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 0.75rem; }
.post-actions { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.action-btn { padding: 0.35rem 0.85rem; border: none; border-radius: 6px; cursor: pointer; font-size: 0.82rem; font-weight: 600; transition: opacity 0.2s; }
.action-btn:hover { opacity: 0.8; }
.btn-warn { background: rgba(243,156,18,0.15); color: #f39c12; }
.btn-restore { background: rgba(39,174,96,0.15); color: #27ae60; }
.btn-delete { background: rgba(231,76,60,0.15); color: #e74c3c; }

.pagination { display: flex; align-items: center; justify-content: space-between; padding: 1rem 1.5rem; border-top: 1px solid var(--border-color); gap: 1rem; }
.page-btn { padding: 0.5rem 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-main); font-weight: 600; cursor: pointer; }
.page-btn:hover:not(:disabled) { background: var(--primary-color); color: white; border-color: var(--primary-color); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.page-info { color: var(--text-secondary); font-size: 0.9rem; }

.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 1rem; }
.modal-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; width: 100%; max-width: 480px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
.modal-sm { max-width: 440px; }
.modal-header { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border-color); }
.modal-header h3 { margin: 0; font-size: 1.1rem; color: var(--text-main); }
.modal-close { background: none; border: none; font-size: 1.2rem; cursor: pointer; color: var(--text-secondary); }
.modal-body { padding: 1.5rem; }
.modal-body p { color: var(--text-secondary); margin: 0 0 1rem; }
.modal-footer { display: flex; gap: 0.75rem; justify-content: flex-end; padding: 1rem 1.5rem; border-top: 1px solid var(--border-color); }
.btn-modal { padding: 0.55rem 1.25rem; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
.btn-primary { background: var(--primary-color); color: white; }
.btn-danger { background: #e74c3c; color: white; }
.btn-secondary { background: var(--bg-layout); color: var(--text-main); border: 1px solid var(--border-color); }
.reason-wrap { display: flex; flex-direction: column; gap: 0.5rem; }
.reason-wrap label { font-size: 0.85rem; color: var(--text-secondary); font-weight: 600; }
.reason-input { width: 100%; padding: 0.6rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-layout); color: var(--text-main); font-size: 0.9rem; resize: vertical; min-height: 80px; }

.post-video-admin { width: 100%; max-width: 320px; max-height: 240px; border-radius: 6px; background: #000; }
.post-images { display: flex; gap: 0.5rem; margin-bottom: 0.75rem; flex-wrap: wrap; }
.post-thumbnail { height: 80px; width: auto; border-radius: 8px; object-fit: cover; border: 1px solid var(--border-color); }
.more-images { display: flex; align-items: center; justify-content: center; height: 80px; width: 60px; background: var(--bg-layout); border-radius: 8px; color: var(--text-secondary); font-weight: bold; font-size: 0.9rem; }

@media (max-width: 768px) { .admin-posts { padding: 1rem; } .filters-bar { flex-direction: column; } }
</style>



