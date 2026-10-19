<!-- frontend/src/views/admin/AdminLogs.vue -->
<template>
  <div class="admin-logs">
    <div class="page-header">
      <h1 class="page-title"><ClipboardList :size="22" class="title-icon" /> Logs del Sistema</h1>
      <p class="page-subtitle">Historial de actividad y eventos de seguridad de la plataforma</p>
    </div>

    <!-- Tabs -->
    <div class="tab-bar">
      <button :class="['tab-btn', { active: tab === 'activity' }]" @click="switchTab('activity')"><Zap :size="15" /> Actividad</button>
      <button :class="['tab-btn', { active: tab === 'security' }]" @click="switchTab('security')"><Lock :size="15" /> Seguridad</button>
    </div>

    <!-- Filtros -->
    <div class="filters-bar">
      <div class="search-wrap">
        <span class="search-icon-inner"><Search :size="15" /></span>
        <input v-model="search" @input="debouncedLoad" type="text"
          placeholder="Buscar en logs..." class="search-input" />
        <button v-if="search" @click="clearSearch" class="clear-btn"><X :size="14" /></button>
      </div>
      <input v-model="dateFrom" type="date" class="date-input" @change="load" title="Desde" />
      <input v-model="dateTo" type="date" class="date-input" @change="load" title="Hasta" />
      <button @click="load" class="btn-refresh">↻ Actualizar</button>
    </div>

    <div class="table-card">
      <div v-if="loading" class="table-state"><div class="spinner"></div><p>Cargando logs...</p></div>
      <div v-else-if="error" class="table-state"><p class="error-msg"><AlertTriangle :size="15" /> {{ error }}</p><button @click="load" class="btn-retry">Reintentar</button></div>
      <div v-else-if="logs.length === 0" class="table-state"><InboxIcon :size="48" class="empty-icon-svg" /><p>Sin registros encontrados.</p></div>
      <div v-else>

        <!-- ACTIVITY LOG TABLE -->
        <div v-if="tab === 'activity'" class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Acción</th>
                <th>Módulo</th>
                <th>IP</th>
                <th>Fecha y hora</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="log in logs" :key="log.id" class="table-row">
                <td>
                  <div class="user-cell">
                    <img :src="getAvatar(log.user)" class="user-thumb" />
                    <div>
                      <p class="user-name">{{ log.user?.nombre || log.username || 'Sistema' }}</p>
                      <p class="user-sub">@{{ log.user?.username || '—' }}</p>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="action-badge" :class="getActionClass(log.action)">{{ log.action }}</span>
                </td>
                <td class="mono-text">{{ log.module || log.table_name || '—' }}</td>
                <td class="mono-text">{{ log.ip_address || '—' }}</td>
                <td class="date-text">{{ formatDateTime(log.created_at) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- SECURITY LOG TABLE -->
        <div v-if="tab === 'security'" class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Tipo de evento</th>
                <th>Usuario / Email</th>
                <th>IP</th>
                <th>User-Agent</th>
                <th>Fecha y hora</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="log in logs" :key="log.id" class="table-row">
                <td>
                  <span class="sec-badge" :class="getSecClass(log.event_type || log.tipo)">
                    {{ log.event_type || log.tipo || '—' }}
                  </span>
                </td>
                <td>
                  <div>
                    <p class="user-name" style="margin:0">{{ log.user?.nombre || log.email || '—' }}</p>
                    <p class="user-sub" style="margin:0">{{ log.email }}</p>
                  </div>
                </td>
                <td class="mono-text">{{ log.ip_address || '—' }}</td>
                <td class="ua-text">{{ truncate(log.user_agent, 50) }}</td>
                <td class="date-text">{{ formatDateTime(log.created_at) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="pagination.last_page > 1" class="pagination">
          <button class="page-btn" :disabled="pagination.current_page <= 1" @click="goToPage(pagination.current_page - 1)">← Anterior</button>
          <span class="page-info">Pág. {{ pagination.current_page }} de {{ pagination.last_page }} ({{ pagination.total }} registros)</span>
          <button class="page-btn" :disabled="pagination.current_page >= pagination.last_page" @click="goToPage(pagination.current_page + 1)">Siguiente →</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ClipboardList, Zap, Lock, Search, AlertTriangle, InboxIcon, X } from 'lucide-vue-next'
import { getActivityLogs, getSecurityLogs } from '@/services/admin'

const tab = ref('activity')
const logs = ref([])
const loading = ref(true)
const error = ref(null)
const search = ref('')
const dateFrom = ref('')
const dateTo = ref('')
const currentPage = ref(1)
const pagination = ref({ current_page: 1, last_page: 1, total: 0 })

let searchTimeout = null
const debouncedLoad = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => { currentPage.value = 1; load() }, 400)
}

const switchTab = (t) => { tab.value = t; currentPage.value = 1; load() }

const load = async () => {
  loading.value = true; error.value = null
  try {
    const params = { page: currentPage.value }
    if (search.value) params.search = search.value
    if (dateFrom.value) params.from = dateFrom.value
    if (dateTo.value) params.to = dateTo.value
    const fn = tab.value === 'activity' ? getActivityLogs : getSecurityLogs
    const res = await fn(params)
    const data = res.data || res
    logs.value = data.data || data
    if (data.last_page) pagination.value = { current_page: data.current_page, last_page: data.last_page, total: data.total }
  } catch (e) {
    error.value = e.response?.data?.message || 'Error al cargar logs'
  } finally { loading.value = false }
}

const clearSearch = () => { search.value = ''; load() }
const goToPage = (p) => { currentPage.value = p; load() }

const getActionClass = (action) => {
  if (!action) return ''
  const a = action.toLowerCase()
  if (a.includes('delete') || a.includes('ban') || a.includes('eliminó')) return 'action-danger'
  if (a.includes('create') || a.includes('register') || a.includes('creó')) return 'action-success'
  if (a.includes('update') || a.includes('edit') || a.includes('actualizó')) return 'action-info'
  return 'action-default'
}

const getSecClass = (type) => {
  if (!type) return ''
  const t = type.toLowerCase()
  if (t.includes('fail') || t.includes('error') || t.includes('blocked') || t.includes('fallido')) return 'sec-danger'
  if (t.includes('login') || t.includes('success') || t.includes('exitoso')) return 'sec-success'
  if (t.includes('logout') || t.includes('session')) return 'sec-info'
  return 'sec-default'
}

const getAvatar = (user) => {
  if (!user?.foto) return '/avatar-default.svg'
  if (user.foto.startsWith('http')) return user.foto
  const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
  return `${base}/media/file?path=${user.foto}`
}
const truncate = (text, len) => text && text.length > len ? text.slice(0, len) + '…' : (text || '—')
const formatDateTime = (d) => d ? new Date(d).toLocaleString('es-MX', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'

onMounted(load)
</script>

<style scoped>
.admin-logs { padding: 1.5rem; }
.page-header { margin-bottom: 1.5rem; }
.page-title { font-size: 1.8rem; font-weight: 800; color: var(--text-main); margin: 0; }
.page-subtitle { color: var(--text-secondary); margin: 0.25rem 0 0; font-size: 0.95rem; }
.tab-bar { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
.tab-btn { padding: 0.5rem 1.25rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-secondary); font-weight: 600; cursor: pointer; transition: all 0.2s; }
.tab-btn.active { background: var(--primary-color); color: white; border-color: var(--primary-color); }
.filters-bar { display: flex; gap: 0.75rem; margin-bottom: 1rem; flex-wrap: wrap; align-items: center; }
.search-wrap { position: relative; flex: 1; min-width: 220px; }
.search-icon-inner { position: absolute; left: 0.75rem; top: 50%; transform: translateY(-50%); pointer-events: none; }
.search-input { width: 100%; padding: 0.6rem 2.5rem 0.6rem 2.25rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-main); font-size: 0.9rem; }
.search-input:focus { outline: none; border-color: var(--primary-color); }
.clear-btn { position: absolute; right: 0.75rem; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: var(--text-secondary); }
.date-input { padding: 0.6rem 0.75rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-main); font-size: 0.85rem; }
.btn-refresh { padding: 0.6rem 1.25rem; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-main); font-weight: 600; cursor: pointer; white-space: nowrap; }
.btn-refresh:hover { background: var(--primary-color); color: white; border-color: var(--primary-color); }
.table-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.table-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem 2rem; gap: 1rem; color: var(--text-secondary); }
.empty-icon-svg { opacity: 0.25; color: var(--text-secondary); }
.title-icon { display: inline-block; vertical-align: middle; margin-right: 0.4rem; color: var(--primary-color); }
.spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-top-color: var(--primary-color); border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.btn-retry { padding: 0.5rem 1.25rem; background: var(--primary-color); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; }
.table-wrapper { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; min-width: 750px; }
.data-table thead tr { background: var(--bg-layout); border-bottom: 2px solid var(--border-color); }
.data-table th { padding: 0.9rem 1rem; text-align: left; font-size: 0.78rem; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em; white-space: nowrap; }
.table-row { border-bottom: 1px solid var(--border-color); transition: background 0.15s; }
.table-row:hover { background: var(--hover-bg); }
.data-table td { padding: 0.75rem 1rem; font-size: 0.88rem; color: var(--text-main); vertical-align: middle; }
.user-cell { display: flex; align-items: center; gap: 0.6rem; }
.user-thumb { width: 30px; height: 30px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
.user-name { font-weight: 600; margin: 0; font-size: 0.85rem; color: var(--text-main); }
.user-sub { color: var(--text-secondary); margin: 0; font-size: 0.75rem; }
.mono-text { font-family: monospace; font-size: 0.82rem; color: var(--text-secondary); }
.date-text { color: var(--text-secondary); font-size: 0.82rem; white-space: nowrap; }
.ua-text { color: var(--text-secondary); font-size: 0.78rem; max-width: 200px; }
.action-badge, .sec-badge { display: inline-block; padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.78rem; font-weight: 600; white-space: nowrap; }
.action-danger { background: rgba(231,76,60,0.15); color: #e74c3c; }
.action-success { background: rgba(39,174,96,0.15); color: #27ae60; }
.action-info { background: rgba(52,152,219,0.15); color: #3498db; }
.action-default { background: var(--bg-layout); color: var(--text-secondary); }
.sec-danger { background: rgba(231,76,60,0.15); color: #e74c3c; }
.sec-success { background: rgba(39,174,96,0.15); color: #27ae60; }
.sec-info { background: rgba(52,152,219,0.15); color: #3498db; }
.sec-default { background: var(--bg-layout); color: var(--text-secondary); }
.pagination { display: flex; align-items: center; justify-content: space-between; padding: 1rem 1.5rem; border-top: 1px solid var(--border-color); gap: 1rem; flex-wrap: wrap; }
.page-btn { padding: 0.5rem 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-main); font-weight: 600; cursor: pointer; }
.page-btn:hover:not(:disabled) { background: var(--primary-color); color: white; border-color: var(--primary-color); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.page-info { color: var(--text-secondary); font-size: 0.9rem; }
@media (max-width: 768px) { .admin-logs { padding: 1rem; } .filters-bar { flex-direction: column; } }
</style>



