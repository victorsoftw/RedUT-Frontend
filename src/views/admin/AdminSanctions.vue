<!-- frontend/src/views/admin/AdminSanctions.vue -->
<template>
  <div class="admin-sanctions">
    <div class="page-header">
      <h1 class="page-title">⚖️ Gestión de Sanciones</h1>
      <p class="page-subtitle">Aplica advertencias, suspensiones y gestiona el historial disciplinario</p>
    </div>

    <!-- Tabs -->
    <div class="tab-bar">
      <button :class="['tab-btn', { active: tab === 'history' }]" @click="tab = 'history'; loadHistory()">📋 Historial</button>
      <button :class="['tab-btn', { active: tab === 'new' }]" @click="tab = 'new'">➕ Nueva Sanción</button>
    </div>

    <!-- HISTORIAL -->
    <div v-if="tab === 'history'" class="table-card">
      <div v-if="loading" class="table-state"><div class="spinner"></div><p>Cargando sanciones...</p></div>
      <div v-else-if="error" class="table-state"><p>⚠️ {{ error }}</p><button @click="loadHistory" class="btn-retry">Reintentar</button></div>
      <div v-else-if="sanctions.length === 0" class="table-state"><span class="empty-icon">⚖️</span><p>Sin sanciones registradas.</p></div>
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
                <button v-if="s.activa" @click="confirmReactivate(s)" class="action-btn btn-restore" title="Levantar sanción">✅</button>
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
          <label>ID de usuario *</label>
          <input v-model="form.user_id" type="number" placeholder="Ej: 42" class="form-input" />
        </div>
        <div class="form-group">
          <label>Tipo de sanción *</label>
          <select v-model="form.tipo" class="form-input">
            <option value="">Seleccionar...</option>
            <option value="advertencia">⚠️ Advertencia</option>
            <option value="suspension">🚫 Suspensión temporal</option>
          </select>
        </div>
        <div class="form-group form-full">
          <label>Motivo *</label>
          <textarea v-model="form.motivo" placeholder="Describe el motivo de la sanción..." class="form-textarea"></textarea>
        </div>
        <div v-if="form.tipo === 'suspension'" class="form-group">
          <label>Días de suspensión</label>
          <input v-model="form.dias" type="number" min="1" max="365" placeholder="Ej: 7" class="form-input" />
        </div>
      </div>
      <div class="form-actions">
        <button @click="resetForm" class="btn-modal btn-secondary">Limpiar</button>
        <button @click="submitSanction" class="btn-action btn-primary" :disabled="saving">
          {{ saving ? 'Aplicando...' : '⚖️ Aplicar sanción' }}
        </button>
      </div>
      <div v-if="formError" class="form-error">⚠️ {{ formError }}</div>
      <div v-if="formSuccess" class="form-success">✅ {{ formSuccess }}</div>
    </div>

    <!-- Modal confirmación -->
    <div v-if="confirmModal.show" class="modal-overlay" @click.self="confirmModal.show = false">
      <div class="modal-card">
        <div class="modal-header">
          <h3>{{ confirmModal.title }}</h3>
          <button @click="confirmModal.show = false" class="modal-close">✕</button>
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
import { getSanctions, warnUser, suspendUser, reactivateUser } from '@/services/admin'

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
const form = ref({ user_id: '', tipo: '', motivo: '', dias: 7 })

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
  if (!form.value.user_id || !form.value.tipo || !form.value.motivo) {
    formError.value = 'Completa todos los campos obligatorios'; return
  }
  saving.value = true
  try {
    if (form.value.tipo === 'advertencia') {
      await warnUser({ user_id: form.value.user_id, motivo: form.value.motivo })
      formSuccess.value = 'Advertencia aplicada correctamente'
    } else {
      await suspendUser({ user_id: form.value.user_id, motivo: form.value.motivo, dias: form.value.dias })
      formSuccess.value = 'Suspensión aplicada correctamente'
    }
    resetForm()
  } catch (e) {
    formError.value = e.response?.data?.message || 'Error al aplicar sanción'
  } finally { saving.value = false }
}

const resetForm = () => {
  form.value = { user_id: '', tipo: '', motivo: '', dias: 7 }
  formError.value = ''; formSuccess.value = ''
}

const getSanctionLabel = (tipo) => {
  const m = { advertencia: '⚠️ Advertencia', suspension: '🚫 Suspensión' }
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

onMounted(loadHistory)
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
.empty-icon { font-size: 3rem; }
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
@media (max-width: 768px) { .admin-sanctions { padding: 1rem; } .form-grid { grid-template-columns: 1fr; } }
</style>
