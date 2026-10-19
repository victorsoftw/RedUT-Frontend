<!-- frontend/src/views/admin/AdminComments.vue -->
<template>
  <div class="admin-comments">
    <div class="page-header">
      <h1 class="page-title"><MessageCircle :size="22" class="title-icon" /> Gestión de Comentarios</h1>
      <p class="page-subtitle">Modera los comentarios de los estudiantes</p>
    </div>

    <div class="filters-bar">
      <div class="search-wrap">
        <span class="search-icon-inner"><Search :size="15" /></span>
        <input v-model="search" @input="debouncedLoad" type="text"
          placeholder="Buscar en comentarios..." class="search-input" />
        <button v-if="search" @click="clearSearch" class="clear-btn">✕</button>
      </div>
    </div>

    <div class="table-card">
      <div v-if="loading" class="table-state"><div class="spinner"></div><p>Cargando comentarios...</p></div>
      <div v-else-if="error" class="table-state"><p class="error-msg"><AlertTriangle :size="15" /> {{ error }}</p><button @click="load" class="btn-retry">Reintentar</button></div>
      <div v-else-if="comments.length === 0" class="table-state"><MessageCircle :size="48" class="empty-icon-svg" /><p>No se encontraron comentarios.</p></div>
      <div v-else>
        <table class="data-table">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Comentario</th>
              <th>Post ID</th>
              <th>Fecha</th>
              <th>Estado</th>
              <th class="actions-col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="comment in comments" :key="comment.id" class="table-row" :class="{ 'row-deleted': comment.deleted_at }">
              <td>
                <div class="user-cell">
                  <img :src="getAvatar(comment.user)" class="user-thumb" />
                  <div>
                    <p class="user-name">{{ comment.user?.nombre || 'Usuario' }}</p>
                    <p class="user-sub">@{{ comment.user?.username }}</p>
                  </div>
                </div>
              </td>
              <td class="comment-text">
                <div v-if="comment.contenido">{{ truncate(comment.contenido, 120) }}</div>
                <div v-else-if="comment.texto">{{ truncate(comment.texto, 120) }}</div>
                <div v-else class="empty-text">—</div>
                <img v-if="comment.imagen_url" :src="getImageUrl(comment.imagen_url)" class="comment-thumb" />
              </td>
              <td class="mono-text">#{{ comment.post_id }}</td>
              <td class="date-text">{{ formatDate(comment.created_at) }}</td>
              <td>
                <span class="status-pill" :class="comment.deleted_at ? 'status-deleted' : 'status-active'">
                  {{ comment.deleted_at ? 'Eliminado' : 'Activo' }}
                </span>
              </td>
              <td class="actions-td">
                <div class="action-btns">
                  <button v-if="!comment.deleted_at" @click="confirmDelete(comment)" class="action-btn btn-delete" title="Eliminar"><Trash2 :size="14" /></button>
                  <button v-else @click="doRestore(comment.id)" class="action-btn btn-restore" title="Restaurar"><RefreshCw :size="14" /></button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-if="pagination.last_page > 1" class="pagination">
          <button class="page-btn" :disabled="pagination.current_page <= 1" @click="goToPage(pagination.current_page - 1)">← Anterior</button>
          <span class="page-info">Pág. {{ pagination.current_page }} de {{ pagination.last_page }}</span>
          <button class="page-btn" :disabled="pagination.current_page >= pagination.last_page" @click="goToPage(pagination.current_page + 1)">Siguiente →</button>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div v-if="confirmModal.show" class="modal-overlay" @click.self="confirmModal.show = false">
      <div class="modal-card">
        <div class="modal-header">
          <h3>{{ confirmModal.title }}</h3>
          <button @click="confirmModal.show = false" class="modal-close"><X :size="16" /></button>
        </div>
        <div class="modal-body"><p>{{ confirmModal.message }}</p></div>
        <div class="modal-footer">
          <button @click="confirmModal.show = false" class="btn-modal btn-secondary">Cancelar</button>
          <button @click="confirmModal.action(); confirmModal.show = false" class="btn-modal btn-danger">{{ confirmModal.confirmText }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { MessageCircle, Search, AlertTriangle, Trash2, RefreshCw, X } from 'lucide-vue-next'
import { getComments, deleteComment, restoreComment } from '@/services/admin'

const comments = ref([])
const loading = ref(true)
const error = ref(null)
const search = ref('')
const currentPage = ref(1)
const pagination = ref({ current_page: 1, last_page: 1, total: 0 })
const confirmModal = ref({ show: false, title: '', message: '', confirmText: '', action: () => {} })

let searchTimeout = null
const debouncedLoad = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => { currentPage.value = 1; load() }, 400)
}

const load = async () => {
  loading.value = true; error.value = null
  try {
    const params = { page: currentPage.value }
    if (search.value) params.search = search.value
    const res = await getComments(params)
    const data = res.data || res
    comments.value = data.data || data
    if (data.last_page) pagination.value = { current_page: data.current_page, last_page: data.last_page, total: data.total }
  } catch (e) {
    error.value = e.response?.data?.message || 'Error al cargar comentarios'
  } finally { loading.value = false }
}

const clearSearch = () => { search.value = ''; load() }
const goToPage = (p) => { currentPage.value = p; load() }

const confirmDelete = (c) => {
  confirmModal.value = {
    show: true, title: 'Eliminar comentario',
    message: `¿Eliminar el comentario de @${c.user?.username}? "${truncate(c.texto, 80)}"`,
    confirmText: 'Eliminar', action: () => doDelete(c.id)
  }
}
const doDelete = async (id) => {
  try { await deleteComment(id); await load() } catch { alert('Error al eliminar') }
}
const doRestore = async (id) => {
  try { await restoreComment(id); await load() } catch { alert('Error al restaurar') }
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
const truncate = (text, len) => text && text.length > len ? text.slice(0, len) + '…' : text
const formatDate = (d) => d ? new Date(d).toLocaleDateString('es-MX') : '—'

onMounted(load)
</script>

<style scoped>
.admin-comments { padding: 1.5rem; }
.page-header { margin-bottom: 1.5rem; }
.page-title { font-size: 1.8rem; font-weight: 800; color: var(--text-main); margin: 0; }
.page-subtitle { color: var(--text-secondary); margin: 0.25rem 0 0; font-size: 0.95rem; }
.filters-bar { display: flex; gap: 1rem; margin-bottom: 1rem; }
.search-wrap { position: relative; flex: 1; max-width: 500px; }
.search-icon-inner { position: absolute; left: 0.75rem; top: 50%; transform: translateY(-50%); pointer-events: none; }
.search-input { width: 100%; padding: 0.6rem 2.5rem 0.6rem 2.25rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-main); font-size: 0.9rem; }
.search-input:focus { outline: none; border-color: var(--primary-color); }
.clear-btn { position: absolute; right: 0.75rem; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: var(--text-secondary); }
.table-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.table-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem 2rem; gap: 1rem; color: var(--text-secondary); }
.empty-icon-svg { opacity: 0.25; color: var(--text-secondary); }
.title-icon { display: inline-block; vertical-align: middle; margin-right: 0.4rem; color: var(--primary-color); }
.spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-top-color: var(--primary-color); border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.btn-retry { padding: 0.5rem 1.25rem; background: var(--primary-color); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; }
.data-table { width: 100%; border-collapse: collapse; min-width: 700px; }
.data-table thead tr { background: var(--bg-layout); border-bottom: 2px solid var(--border-color); }
.data-table th { padding: 0.9rem 1rem; text-align: left; font-size: 0.78rem; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em; white-space: nowrap; }
.actions-col { text-align: center; }
.table-row { border-bottom: 1px solid var(--border-color); transition: background 0.15s; }
.table-row:hover { background: var(--hover-bg); }
.row-deleted { opacity: 0.6; }
.data-table td { padding: 0.85rem 1rem; font-size: 0.88rem; color: var(--text-main); vertical-align: middle; }
.user-cell { display: flex; align-items: center; gap: 0.6rem; }
.user-thumb { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
.user-name { font-weight: 600; margin: 0; font-size: 0.85rem; }
.user-sub { color: var(--text-secondary); margin: 0; font-size: 0.75rem; }
.comment-text { color: var(--text-secondary); max-width: 300px; }
.mono-text { font-family: monospace; color: var(--text-secondary); font-size: 0.82rem; }
.date-text { color: var(--text-secondary); font-size: 0.82rem; white-space: nowrap; }
.status-pill { display: inline-block; padding: 0.2rem 0.75rem; border-radius: 20px; font-size: 0.75rem; font-weight: 600; }
.status-active { background: rgba(39,174,96,0.15); color: #27ae60; }
.status-deleted { background: rgba(231,76,60,0.15); color: #e74c3c; }
.actions-td { text-align: center; }
.action-btns { display: flex; gap: 0.4rem; justify-content: center; }
.action-btn { width: 32px; height: 32px; border: none; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 0.9rem; transition: all 0.15s; background: var(--bg-layout); }
.action-btn:hover { transform: scale(1.1); }
.btn-delete:hover { background: #e74c3c22; }
.btn-restore:hover { background: #27ae6022; }
.pagination { display: flex; align-items: center; justify-content: space-between; padding: 1rem 1.5rem; border-top: 1px solid var(--border-color); gap: 1rem; flex-wrap: wrap; }
.page-btn { padding: 0.5rem 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-main); font-weight: 600; cursor: pointer; }
.page-btn:hover:not(:disabled) { background: var(--primary-color); color: white; border-color: var(--primary-color); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.page-info { color: var(--text-secondary); font-size: 0.9rem; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 1rem; }
.modal-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; width: 100%; max-width: 440px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
.modal-header { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border-color); }
.modal-header h3 { margin: 0; font-size: 1.1rem; color: var(--text-main); }
.modal-close { background: none; border: none; font-size: 1.2rem; cursor: pointer; color: var(--text-secondary); }
.modal-body { padding: 1.5rem; }
.modal-body p { color: var(--text-secondary); margin: 0; }
.modal-footer { display: flex; gap: 0.75rem; justify-content: flex-end; padding: 1rem 1.5rem; border-top: 1px solid var(--border-color); }
.btn-modal { padding: 0.55rem 1.25rem; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
.btn-danger { background: #e74c3c; color: white; }
.btn-secondary { background: var(--bg-layout); color: var(--text-main); border: 1px solid var(--border-color); }
.comment-thumb { height: 60px; border-radius: 8px; object-fit: cover; display: block; margin-top: 0.5rem; border: 1px solid var(--border-color); }
.empty-text { color: var(--text-secondary); font-style: italic; }
@media (max-width: 768px) { .admin-comments { padding: 1rem; } }
</style>



