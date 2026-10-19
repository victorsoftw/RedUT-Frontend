<!-- frontend/src/views/admin/AdminGlobalChat.vue -->
<template>
  <div class="admin-chat">
    <div class="page-header">
      <h1 class="page-title">Chat Univeristario</h1>
      <p class="page-subtitle">Modera los mensajes del chat general de la plataforma</p>
    </div>

    <div class="filters-bar">
      <div class="search-wrap">
        <span class="search-icon-inner"><Search :size="15" /></span>
        <input v-model="search" @input="debouncedLoad" type="text"
          placeholder="Buscar mensajes..." class="search-input" />
        <button v-if="search" @click="clearSearch" class="clear-btn">✕</button>
      </div>
      <button @click="load" class="btn-refresh" title="Actualizar">↻ Actualizar</button>
    </div>

    <div class="chat-panel">
      <div v-if="loading" class="table-state"><div class="spinner"></div><p>Cargando mensajes...</p></div>
      <div v-else-if="error" class="table-state"><p class="error-msg"><AlertTriangle :size="15" /> {{ error }}</p><button @click="load" class="btn-retry">Reintentar</button></div>
      <div v-else-if="messages.length === 0" class="table-state"><MessageSquare :size="48" class="empty-icon-svg" /><p>No se encontraron mensajes.</p></div>
      <div v-else class="messages-list">
        <div v-for="msg in messages" :key="msg.id" class="message-item" :class="{ 'msg-deleted': msg.deleted_at }">
          <img :src="getAvatar(msg.user)" class="msg-avatar" />
          <div class="msg-content">
            <div class="msg-header">
              <strong class="msg-user">{{ msg.user?.nombre || 'Usuario' }}</strong>
              <span class="msg-username">@{{ msg.user?.username }}</span>
              <span v-if="msg.is_anonymous" class="badge-anonymous" title="Enviado anónimamente">Anónimo</span>
              <span v-if="msg.is_anonymous && msg.user?.matricula" class="msg-matricula">({{ msg.user.matricula }})</span>
              <span class="msg-time">{{ formatDate(msg.created_at) }}</span>
              <span v-if="msg.deleted_at" class="status-pill status-deleted">Eliminado</span>
            </div>
            <p v-if="msg.contenido" class="msg-body">{{ msg.contenido }}</p>
            <div v-if="msg.media && msg.media.length > 0" class="msg-media-wrap">
               <template v-for="m in msg.media" :key="m.id">
                 <img v-if="m.tipo === 'imagen' || m.tipo === 'image'" :src="getImageUrl(m.media_url)" class="msg-thumbnail" />
                 <a v-else :href="getImageUrl(m.media_url)" target="_blank" class="msg-attachment"><Paperclip :size="13" /> Ver adjunto</a>
               </template>
            </div>
          </div>
          <div class="msg-actions">
            <button v-if="!msg.deleted_at" @click="confirmDelete(msg)" class="icon-btn btn-delete-icon" title="Eliminar"><Trash2 :size="14" /></button>
            <button v-else @click="doRestore(msg.id)" class="icon-btn btn-restore-icon" title="Restaurar"><RefreshCw :size="14" /></button>
          </div>
        </div>

        <div v-if="pagination.last_page > 1" class="pagination">
          <button class="page-btn" :disabled="pagination.current_page <= 1" @click="goToPage(pagination.current_page - 1)">← Anterior</button>
          <span class="page-info">Pág. {{ pagination.current_page }} de {{ pagination.last_page }}</span>
          <button class="page-btn" :disabled="pagination.current_page >= pagination.last_page" @click="goToPage(pagination.current_page + 1)">Siguiente →</button>
        </div>
      </div>
    </div>

    <!-- Confirm modal -->
    <div v-if="confirmModal.show" class="modal-overlay" @click.self="confirmModal.show = false">
      <div class="modal-card">
        <div class="modal-header">
          <h3>{{ confirmModal.title }}</h3>
          <button @click="confirmModal.show = false" class="modal-close"><X :size="16" /></button>
        </div>
        <div class="modal-body"><p>{{ confirmModal.message }}</p></div>
        <div class="modal-footer">
          <button @click="confirmModal.show = false" class="btn-modal btn-secondary">Cancelar</button>
          <button @click="confirmModal.action(); confirmModal.show = false" class="btn-modal btn-danger">Eliminar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Search, AlertTriangle, MessageSquare, Trash2, RefreshCw, X, Paperclip } from 'lucide-vue-next'
import { getGlobalChat, deleteChatMessage, restoreChatMessage } from '@/services/admin'

const messages = ref([])
const loading = ref(true)
const error = ref(null)
const search = ref('')
const currentPage = ref(1)
const pagination = ref({ current_page: 1, last_page: 1, total: 0 })
const confirmModal = ref({ show: false, title: '', message: '', action: () => {} })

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
    const res = await getGlobalChat(params)
    const data = res.data || res
    messages.value = data.data || data
    if (data.last_page) pagination.value = { current_page: data.current_page, last_page: data.last_page, total: data.total }
  } catch (e) {
    error.value = e.response?.data?.message || 'Error al cargar mensajes'
  } finally { loading.value = false }
}

const clearSearch = () => { search.value = ''; load() }
const goToPage = (p) => { currentPage.value = p; load() }

const confirmDelete = (msg) => {
  confirmModal.value = {
    show: true, title: 'Eliminar mensaje',
    message: `¿Eliminar el mensaje de @${msg.user?.username}?`,
    action: () => doDelete(msg.id)
  }
}

const doDelete = async (id) => {
  try { await deleteChatMessage(id); await load() } catch { alert('Error al eliminar') }
}
const doRestore = async (id) => {
  try { await restoreChatMessage(id); await load() } catch { alert('Error al restaurar') }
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
const formatDate = (d) => d ? new Date(d).toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—'

onMounted(load)
</script>

<style scoped>
.admin-chat { padding: 1.5rem; }
.page-header { margin-bottom: 1.5rem; }
.page-title { font-size: 1.8rem; font-weight: 800; color: var(--text-main); margin: 0; }
.page-subtitle { color: var(--text-secondary); margin: 0.25rem 0 0; font-size: 0.95rem; }
.filters-bar { display: flex; gap: 1rem; margin-bottom: 1rem; align-items: center; flex-wrap: wrap; }
.search-wrap { position: relative; flex: 1; max-width: 500px; }
.search-icon-inner { position: absolute; left: 0.75rem; top: 50%; transform: translateY(-50%); pointer-events: none; }
.search-input { width: 100%; padding: 0.6rem 2.5rem 0.6rem 2.25rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-main); font-size: 0.9rem; }
.search-input:focus { outline: none; border-color: var(--primary-color); }
.clear-btn { position: absolute; right: 0.75rem; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: var(--text-secondary); }
.btn-refresh { padding: 0.6rem 1.25rem; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-main); font-weight: 600; cursor: pointer; white-space: nowrap; }
.btn-refresh:hover { background: var(--primary-color); color: white; border-color: var(--primary-color); }
.chat-panel { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.table-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem 2rem; gap: 1rem; color: var(--text-secondary); }
.empty-icon-svg { opacity: 0.25; color: var(--text-secondary); }
.title-icon { display: inline-block; vertical-align: middle; margin-right: 0.4rem; color: var(--primary-color); }
.spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-top-color: var(--primary-color); border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.btn-retry { padding: 0.5rem 1.25rem; background: var(--primary-color); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; }
.messages-list { display: flex; flex-direction: column; }
.message-item { display: flex; align-items: flex-start; gap: 0.75rem; padding: 1rem 1.5rem; border-bottom: 1px solid var(--border-color); transition: background 0.15s; }
.message-item:hover { background: var(--hover-bg); }
.message-item:last-child { border-bottom: none; }
.msg-deleted { opacity: 0.55; background: rgba(231,76,60,0.03); border-left: 3px solid #e74c3c; }
.msg-avatar { width: 38px; height: 38px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
.msg-content { flex: 1; min-width: 0; }
.msg-header { display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.25rem; }
.msg-user { font-size: 0.9rem; color: var(--text-main); }
.msg-username { font-size: 0.8rem; color: var(--text-secondary); }
.msg-time { font-size: 0.75rem; color: var(--text-secondary); margin-left: auto; }
.status-pill { display: inline-block; padding: 0.15rem 0.6rem; border-radius: 20px; font-size: 0.7rem; font-weight: 600; }
.status-deleted { background: rgba(231,76,60,0.15); color: #e74c3c; }
.msg-body { margin: 0; font-size: 0.9rem; color: var(--text-main); word-break: break-word; }
.msg-actions { flex-shrink: 0; }
.icon-btn { width: 30px; height: 30px; border: none; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 0.85rem; background: var(--bg-layout); transition: all 0.15s; }
.icon-btn:hover { transform: scale(1.1); }
.btn-delete-icon:hover { background: rgba(231,76,60,0.15); }
.btn-restore-icon:hover { background: rgba(39,174,96,0.15); }
.pagination { display: flex; align-items: center; justify-content: space-between; padding: 1rem 1.5rem; border-top: 1px solid var(--border-color); gap: 1rem; flex-wrap: wrap; }
.page-btn { padding: 0.5rem 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-main); font-weight: 600; cursor: pointer; }
.page-btn:hover:not(:disabled) { background: var(--primary-color); color: white; border-color: var(--primary-color); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.page-info { color: var(--text-secondary); font-size: 0.9rem; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 1rem; }
.modal-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; width: 100%; max-width: 420px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
.modal-header { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border-color); }
.modal-header h3 { margin: 0; font-size: 1.1rem; color: var(--text-main); }
.modal-close { background: none; border: none; font-size: 1.2rem; cursor: pointer; color: var(--text-secondary); }
.modal-body { padding: 1.5rem; }
.modal-body p { color: var(--text-secondary); margin: 0; }
.modal-footer { display: flex; gap: 0.75rem; justify-content: flex-end; padding: 1rem 1.5rem; border-top: 1px solid var(--border-color); }
.btn-modal { padding: 0.55rem 1.25rem; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
.btn-danger { background: #e74c3c; color: white; }
.btn-secondary { background: var(--bg-layout); color: var(--text-main); border: 1px solid var(--border-color); }
.badge-anonymous { background: #34495e; color: white; padding: 0.1rem 0.5rem; border-radius: 12px; font-size: 0.7rem; font-weight: bold; margin-left: 0.5rem; }
.msg-matricula { color: #e74c3c; font-size: 0.75rem; font-weight: bold; margin-left: 0.25rem; font-family: monospace; }
.msg-media-wrap { margin-top: 0.5rem; }
.msg-thumbnail { max-height: 150px; border-radius: 8px; border: 1px solid var(--border-color); object-fit: cover; }
.msg-attachment { display: inline-block; padding: 0.4rem 0.8rem; background: var(--bg-layout); border: 1px solid var(--border-color); border-radius: 8px; color: var(--primary-color); text-decoration: none; font-size: 0.85rem; font-weight: bold; }
.msg-attachment:hover { background: var(--hover-bg); }
@media (max-width: 768px) { .admin-chat { padding: 1rem; } }
</style>



