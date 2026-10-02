<!-- frontend/src/views/admin/AdminSanctions.vue -->
<template>
  <div class="admin-sanctions">
    <div class="page-header">
      <h1 class="page-title"><Scale :size="22" class="title-icon" /> Gestión de Sanciones</h1>
      <p class="page-subtitle">Aplica advertencias, suspensiones y gestiona el historial disciplinario</p>
    </div>

    <!-- Tabs -->
    <div class="tab-bar">
      <button :class="['tab-btn', { active: tab === 'history' }]" @click="tab = 'history'; loadHistory()"><ClipboardList :size="14" style="vertical-align:middle;margin-right:0.3rem" />Historial</button>
      <button :class="['tab-btn', { active: tab === 'new' }]" @click="tab = 'new'"><Plus :size="14" style="vertical-align:middle;margin-right:0.3rem" />Nueva Sanción</button>
    </div>

    <!-- HISTORIAL -->
    <div v-if="tab === 'history'" class="table-card">
      <div v-if="loading" class="table-state"><div class="spinner"></div><p>Cargando sanciones...</p></div>
      <div v-else-if="error" class="table-state"><p><AlertTriangle :size="15" style="vertical-align:middle;margin-right:0.35rem" />{{ error }}</p><button @click="loadHistory" class="btn-retry">Reintentar</button></div>
      <div v-else-if="sanctions.length === 0" class="table-state"><Scale :size="48" class="empty-icon-svg" /><p>Sin sanciones registradas.</p></div>
      <div v-else>
        <table class="data-table">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Tipo</th>
              <th>Motivo</th>
              <th>Aplicada por</th>
              <th>Fecha</th>
              <th>Estado</th>
              <th class="actions-col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in sanctions" :key="s.id" class="table-row">
              <td>
                <div class="user-cell">
                  <img :src="getAvatar(s.user)" class="user-thumb" />
                  <div>
                    <p class="user-name">{{ s.user?.nombre || '—' }}</p>
                    <p class="user-sub">@{{ s.user?.username }}</p>
                  </div>
                </div>
              </td>
              <td>
                <span class="sanction-type" :class="`stype-${s.tipo}`">{{ getSanctionLabel(s.tipo) }}</span>
              </td>
              <td class="reason-text">{{ truncate(s.motivo, 80) }}</td>
              <td class="date-text">{{ s.admin?.nombre || 'Admin' }}</td>
              <td class="date-text">{{ formatDate(s.created_at) }}</td>
              <td>
                <span class="status-pill" :class="s.activa ? 'status-active' : 'status-inactive'">
                  {{ s.activa ? 'Activa' : 'Levantada' }}
                </span>
              </td>
              <td class="actions-td">
                <button v-if="s.activa" @click="confirmReactivate(s)" class="action-btn btn-restore" title="Levantar sanción"><CheckCircle :size="15" /></button>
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

    <!-- NUEVA SANCIÓN -->
    <div v-if="tab === 'new'" class="form-card">
      <h3 class="form-title">Aplicar nueva sanción</h3>
      <div class="form-grid">
        <div class="form-group">
          <label>Buscar usuario *</label>
          <div class="user-search-wrapper" style="position: relative;">
            <input v-if="!selectedUser" v-model="searchQuery" @input="onSearchInput" placeholder="Buscar por nombre o matrícula..." class="form-input" style="width: 100%" />
            <div v-if="searchResults.length > 0 && !selectedUser" class="search-dropdown">
               <div v-for="u in searchResults" :key="u.id" @click="selectUser(u)" class="search-item">
                 <img :src="getAvatar(u)" class="search-avatar" />
                 <div>{{ u.nombre }} (@{{ u.username }}) <span v-if="u.matricula" style="color:var(--text-secondary);font-size:0.8rem;">- Matrícula: {{ u.matricula }}</span></div>
               </div>
            </div>
            <div v-if="selectedUser" class="selected-user">
               <div class="selected-user-info">
                 <img :src="getAvatar(selectedUser)" class="search-avatar" />
                 <span>{{ selectedUser.nombre }} (@{{ selectedUser.username }}) <span v-if="selectedUser.matricula" style="color:var(--text-secondary);font-size:0.8rem;">- Matrícula: {{ selectedUser.matricula }}</span></span>
               </div>
               <button @click="clearSelectedUser" class="clear-btn"><X :size="14" /></button>
            </div>
          </div>
        </div>
        <div class="form-group">
          <label>Tipo de sanción *</label>
          <select v-model="form.tipo" class="form-input">
            <option value="">Seleccionar...</option>
            <option value="advertencia">Advertencia</option>
            <option value="suspension">Suspensión temporal</option>
          </select>
        </div>
        
        <div v-if="form.tipo === 'advertencia'" class="form-group form-full">
          <label>Mensaje para el estudiante *</label>
          <textarea v-model="form.mensaje" placeholder="Escribe el mensaje de advertencia que recibirá el estudiante..." class="form-textarea"></textarea>
        </div>

        <div v-if="form.tipo === 'suspension'" class="form-group form-full">
          <label>Motivo de la suspensión *</label>
          <textarea v-model="form.motivo" placeholder="Describe el motivo de la suspensión..." class="form-textarea"></textarea>
        </div>

        <div v-if="form.tipo === 'suspension'" class="form-group">
          <label>Días de suspensión *</label>
          <input v-model="form.dias" type="number" min="1" max="365" placeholder="Ej: 7" class="form-input" />
        </div>
      </div>
      <div class="form-actions">
        <button @click="resetForm" class="btn-modal btn-secondary">Limpiar</button>
        <button @click="submitSanction" class="btn-action btn-primary" :disabled="saving">
          {{ saving ? 'Aplicando...' : 'Aplicar sanción' }}
        </button>
      </div>
      <div v-if="formError" class="form-error"><AlertTriangle :size="14" style="vertical-align:middle;margin-right:0.35rem" />{{ formError }}</div>
      <div v-if="formSuccess" class="form-success"><CheckCircle :size="14" style="vertical-align:middle;margin-right:0.35rem" />{{ formSuccess }}</div>
    </div>

    <!-- Modal confirmación -->
    <div v-if="confirmModal.show" class="modal-overlay" @click.self="confirmModal.show = false">
      <div class="modal-card">
        <div class="modal-header">
          <h3>{{ confirmModal.title }}</h3>
          <button @click="confirmModal.show = false" class="modal-close"><X :size="16" /></button>
        </div>
        <div class="modal-body"><p>{{ confirmModal.message }}</p></div>
        <div class="modal-footer">
          <button @click="confirmModal.show = false" class="btn-modal btn-secondary">Cancelar</button>
          <button @click="confirmModal.action(); confirmModal.show = false" class="btn-modal btn-primary">Confirmar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { Scale, ClipboardList, Plus, AlertTriangle, CheckCircle, X, Ban } from 'lucide-vue-next'
import { getSanctions, warnUser, suspendUser, reactivateUser, getUsers } from '@/services/admin'

const route = useRoute()

const tab = ref('history')
const sanctions = ref([])
const loading = ref(true)
const error = ref(null)
const saving = ref(false)
const formError = ref('')
const formSuccess = ref('')
const currentPage = ref(1)
const pagination = ref({ current_page: 1, last_page: 1, total: 0 })
const confirmModal = ref({ show: false, title: '', message: '', action: () => {} })
const form = ref({ user_id: '', tipo: '', motivo: '', mensaje: '', dias: 7 })
const searchQuery = ref('')
const searchResults = ref([])
const selectedUser = ref(null)

const onSearchInput = async () => {
  if (searchQuery.value.length < 2) {
    searchResults.value = []
    return
  }
  try {
    const res = await getUsers({ search: searchQuery.value, per_page: 10 })
    // backend retorna { data: { data: [...], total: ... } } o { data: [...] }
    const rawData = res.data || res
    searchResults.value = Array.isArray(rawData) ? rawData : (rawData.data || [])
  } catch (e) { console.error('Error buscando usuario', e) }
}

const selectUser = (u) => {
  selectedUser.value = u
  form.value.user_id = u.id
  searchQuery.value = ''
  searchResults.value = []
}

const clearSelectedUser = () => {
  selectedUser.value = null
  form.value.user_id = ''
}

const loadHistory = async () => {
  loading.value = true; error.value = null
  try {
    const res = await getSanctions({ page: currentPage.value })
    const data = res.data || res
    sanctions.value = data.data || data
    if (data.last_page) pagination.value = { current_page: data.current_page, last_page: data.last_page, total: data.total }
  } catch (e) {
    error.value = e.response?.data?.message || 'Error al cargar sanciones'
  } finally { loading.value = false }
}

const goToPage = (p) => { currentPage.value = p; loadHistory() }

const confirmReactivate = (s) => {
  confirmModal.value = {
    show: true, title: 'Levantar sanción',
    message: `¿Levantar la sanción de @${s.user?.username}?`,
    action: () => doReactivate(s.id)
  }
}
const doReactivate = async (id) => {
  try { await reactivateUser(id); await loadHistory() } catch { alert('Error al levantar sanción') }
}

const submitSanction = async () => {
  formError.value = ''; formSuccess.value = ''
  if (!form.value.user_id || !form.value.tipo) {
    formError.value = 'Completa el usuario y tipo de sanción'; return
  }
  if (form.value.tipo === 'advertencia' && !form.value.mensaje) {
    formError.value = 'El mensaje para el estudiante es obligatorio en advertencias'; return
  }
  if (form.value.tipo === 'suspension' && (!form.value.motivo || !form.value.dias)) {
    formError.value = 'El motivo y días de suspensión son obligatorios'; return
  }

  saving.value = true
  try {
    if (form.value.tipo === 'advertencia') {
      // Backend warn requiere: user_id, razon, mensaje
      await warnUser({
        user_id: form.value.user_id,
        razon: 'Advertencia administrativa',
        mensaje: form.value.mensaje
      })
      formSuccess.value = 'Advertencia aplicada correctamente'
    } else {
      // Backend suspend requiere: user_id, razon, tipo (suspension_temporal|suspension_permanente), dias
      await suspendUser({
        user_id: form.value.user_id,
        razon: form.value.motivo,
        tipo: 'suspension_temporal',
        dias: form.value.dias
      })
      formSuccess.value = 'Suspensión aplicada correctamente'
    }
    resetForm()
  } catch (e) {
    formError.value = e.response?.data?.message || 'Error al aplicar sanción'
  } finally { saving.value = false }
}

const resetForm = () => {
  form.value = { user_id: '', tipo: '', motivo: '', mensaje: '', dias: 7 }
  selectedUser.value = null
  searchQuery.value = ''
  formError.value = ''; formSuccess.value = ''
}

const getSanctionLabel = (tipo) => {
  const m = { advertencia: 'Advertencia', suspension: 'Suspensión' }
  return m[tipo] || tipo
}
const getAvatar = (user) => {
  if (!user?.foto) return '/avatar-default.svg'
  if (user.foto.startsWith('http')) return user.foto
  const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
  return `${base}/storage/${user.foto}`
}
const truncate = (text, len) => text && text.length > len ? text.slice(0, len) + '…' : (text || '—')
const formatDate = (d) => d ? new Date(d).toLocaleDateString('es-MX') : '—'

onMounted(async () => {
  loadHistory()
  if (route.query.user_id) {
    tab.value = 'new'
    form.value.user_id = route.query.user_id
    try {
      const res = await getUsers({ search: route.query.user_id })
      const users = res.data || res
      const u = users.find(x => x.id == route.query.user_id)
      if (u) selectUser(u)
    } catch(e) {}
  }
})
</script>

<style scoped>
.admin-sanctions { padding: 1.5rem; }
.page-header { margin-bottom: 1.5rem; }
.page-title { font-size: 1.8rem; font-weight: 800; color: var(--text-main); margin: 0; }
.page-subtitle { color: var(--text-secondary); margin: 0.25rem 0 0; font-size: 0.95rem; }
.tab-bar { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
.tab-btn { padding: 0.5rem 1.25rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-secondary); font-weight: 600; cursor: pointer; transition: all 0.2s; }
.tab-btn.active { background: var(--primary-color); color: white; border-color: var(--primary-color); }
.table-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.table-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem 2rem; gap: 1rem; color: var(--text-secondary); }
.empty-icon-svg { opacity: 0.2; color: var(--text-secondary); display: block; margin: 0 auto; }
.title-icon { display: inline-block; vertical-align: middle; margin-right: 0.4rem; color: var(--primary-color); }
.spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-top-color: var(--primary-color); border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.btn-retry { padding: 0.5rem 1.25rem; background: var(--primary-color); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; }
.data-table { width: 100%; border-collapse: collapse; min-width: 800px; }
.data-table thead tr { background: var(--bg-layout); border-bottom: 2px solid var(--border-color); }
.data-table th { padding: 0.9rem 1rem; text-align: left; font-size: 0.78rem; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }
.actions-col { text-align: center; }
.table-row { border-bottom: 1px solid var(--border-color); transition: background 0.15s; }
.table-row:hover { background: var(--hover-bg); }
.data-table td { padding: 0.85rem 1rem; font-size: 0.88rem; vertical-align: middle; color: var(--text-main); }
.user-cell { display: flex; align-items: center; gap: 0.6rem; }
.user-thumb { width: 34px; height: 34px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
.user-name { font-weight: 600; margin: 0; font-size: 0.88rem; color: var(--text-main); }
.user-sub { color: var(--text-secondary); margin: 0; font-size: 0.75rem; }
.sanction-type { display: inline-block; padding: 0.2rem 0.6rem; border-radius: 6px; font-size: 0.78rem; font-weight: 600; }
.stype-advertencia { background: rgba(243,156,18,0.15); color: #f39c12; }
.stype-suspension { background: rgba(231,76,60,0.15); color: #e74c3c; }
.reason-text { color: var(--text-secondary); max-width: 200px; font-size: 0.85rem; }
.date-text { color: var(--text-secondary); font-size: 0.82rem; white-space: nowrap; }
.status-pill { display: inline-block; padding: 0.2rem 0.75rem; border-radius: 20px; font-size: 0.75rem; font-weight: 600; }
.status-active { background: rgba(231,76,60,0.15); color: #e74c3c; }
.status-inactive { background: rgba(39,174,96,0.15); color: #27ae60; }
.actions-td { text-align: center; }
.action-btn { width: 32px; height: 32px; border: none; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 0.9rem; background: var(--bg-layout); transition: all 0.15s; }
.action-btn:hover { transform: scale(1.1); }
.btn-restore:hover { background: rgba(39,174,96,0.15); }
.pagination { display: flex; align-items: center; justify-content: space-between; padding: 1rem 1.5rem; border-top: 1px solid var(--border-color); gap: 1rem; flex-wrap: wrap; }
.page-btn { padding: 0.5rem 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-main); font-weight: 600; cursor: pointer; }
.page-btn:hover:not(:disabled) { background: var(--primary-color); color: white; border-color: var(--primary-color); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.page-info { color: var(--text-secondary); font-size: 0.9rem; }
.form-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; padding: 1.5rem; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.form-title { font-size: 1.1rem; font-weight: 700; color: var(--text-main); margin: 0 0 1.5rem; }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.25rem; }
.form-full { grid-column: 1 / -1; }
.form-group { display: flex; flex-direction: column; gap: 0.4rem; }
.form-group label { font-size: 0.85rem; font-weight: 600; color: var(--text-secondary); }
.form-input { padding: 0.6rem 0.9rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-layout); color: var(--text-main); font-size: 0.9rem; }
.form-input:focus { outline: none; border-color: var(--primary-color); }
.form-textarea { padding: 0.6rem 0.9rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-layout); color: var(--text-main); font-size: 0.9rem; resize: vertical; min-height: 100px; }
.form-actions { display: flex; gap: 0.75rem; justify-content: flex-end; }
.btn-action { padding: 0.6rem 1.5rem; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
.btn-action:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-primary { background: var(--primary-color); color: white; }
.form-error { margin-top: 1rem; padding: 0.75rem 1rem; background: rgba(231,76,60,0.1); color: #e74c3c; border-radius: 8px; font-size: 0.9rem; }
.form-success { margin-top: 1rem; padding: 0.75rem 1rem; background: rgba(39,174,96,0.1); color: #27ae60; border-radius: 8px; font-size: 0.9rem; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 1rem; }
.modal-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; width: 100%; max-width: 420px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
.modal-header { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border-color); }
.modal-header h3 { margin: 0; font-size: 1.1rem; color: var(--text-main); }
.modal-close { background: none; border: none; font-size: 1.2rem; cursor: pointer; color: var(--text-secondary); }
.modal-body { padding: 1.5rem; }
.modal-body p { color: var(--text-secondary); margin: 0; }
.modal-footer { display: flex; gap: 0.75rem; justify-content: flex-end; padding: 1rem 1.5rem; border-top: 1px solid var(--border-color); }
.btn-modal { padding: 0.55rem 1.25rem; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
.btn-secondary { background: var(--bg-layout); color: var(--text-main); border: 1px solid var(--border-color); }
.search-dropdown { position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 8px; margin-top: 0.25rem; z-index: 10; max-height: 200px; overflow-y: auto; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
.search-item { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; cursor: pointer; transition: background 0.15s; color: var(--text-main); font-size: 0.85rem; }
.search-item:hover { background: var(--hover-bg); }
.search-avatar { width: 30px; height: 30px; border-radius: 50%; object-fit: cover; }
.selected-user { display: flex; align-items: center; justify-content: space-between; padding: 0.5rem 1rem; background: var(--bg-layout); border: 1px solid var(--primary-color); border-radius: 8px; }
.selected-user-info { display: flex; align-items: center; gap: 0.75rem; color: var(--text-main); font-weight: 600; font-size: 0.9rem; }
.clear-btn { background: none; border: none; font-size: 1.1rem; color: var(--text-secondary); cursor: pointer; }
.clear-btn:hover { color: #e74c3c; }
@media (max-width: 768px) { .admin-sanctions { padding: 1rem; } .form-grid { grid-template-columns: 1fr; } }
</style>



