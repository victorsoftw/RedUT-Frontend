<!-- frontend/src/views/admin/AdminReports.vue -->
<template>
  <div class="admin-reports">
    <div class="page-header">
      <h1 class="page-title">🚩 Gestión de Reportes</h1>
      <p class="page-subtitle">Revisa y resuelve los reportes enviados por los estudiantes</p>
    </div>

    <div class="filters-bar">
      <select v-model="filterStatus" @change="load" class="filter-select">
        <option value="">Todos los estados</option>
        <option value="pendiente">Pendiente</option>
        <option value="revisado">Revisado</option>
        <option value="resuelto">Resuelto</option>
        <option value="desestimado">Desestimado</option>
      </select>
      <select v-model="filterType" @change="load" class="filter-select">
        <option value="">Todos los tipos</option>
        <option value="post">Publicación</option>
        <option value="comment">Comentario</option>
        <option value="user">Usuario</option>
        <option value="product">Producto</option>
      </select>
    </div>

    <div class="table-card">
      <div v-if="loading" class="table-state"><div class="spinner"></div><p>Cargando reportes...</p></div>
      <div v-else-if="error" class="table-state"><p>⚠️ {{ error }}</p><button @click="load" class="btn-retry">Reintentar</button></div>
      <div v-else-if="reports.length === 0" class="table-state"><span class="empty-icon">✅</span><p>Sin reportes pendientes.</p></div>
      <div v-else>
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Tipo</th>
              <th>Motivo</th>
              <th>Reportado por</th>
              <th>Fecha</th>
              <th>Estado</th>
              <th class="actions-col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="report in reports" :key="report.id" class="table-row">
              <td class="mono-text">#{{ report.id }}</td>
              <td>
                <span class="type-badge" :class="`type-${report.reportable_type?.split('\\\\').pop()?.toLowerCase() || 'unknown'}`">
                  {{ getTypeName(report.reportable_type) }}
                </span>
              </td>
              <td class="reason-text">{{ truncate(report.motivo, 80) }}</td>
              <td>
                <div class="user-cell-small">
                  <img :src="getAvatar(report.reporter)" class="mini-avatar" />
                  <span>{{ report.reporter?.nombre || '—' }}</span>
                </div>
              </td>
              <td class="date-text">{{ formatDate(report.created_at) }}</td>
              <td>
                <span class="status-pill" :class="`status-${report.estado}`">{{ report.estado }}</span>
              </td>
              <td class="actions-td">
                <div class="action-btns">
                  <button @click="openReport(report)" class="action-btn btn-view" title="Revisar">👁</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-if="pagination.last_page > 1" class="pagination">
          <button class="page-btn" :disabled="pagination.current_page <= 1" @click="goToPage(pagination.current_page - 1)">← Anterior</button>
          <span class="page-info">Pág. {{ pagination.current_page }} de {{ pagination.last_page }} ({{ pagination.total }} reportes)</span>
          <button class="page-btn" :disabled="pagination.current_page >= pagination.last_page" @click="goToPage(pagination.current_page + 1)">Siguiente →</button>
        </div>
      </div>
    </div>

    <!-- Modal detalle reporte -->
    <div v-if="selectedReport" class="modal-overlay" @click.self="selectedReport = null">
      <div class="modal-card modal-lg">
        <div class="modal-header">
          <h3>Reporte #{{ selectedReport.id }} — {{ getTypeName(selectedReport.reportable_type) }}</h3>
          <button @click="selectedReport = null" class="modal-close">✕</button>
        </div>
        <div class="modal-body">
          <div class="report-grid">
            <div class="report-section">
              <h4>📋 Información del Reporte</h4>
              <p><strong>Estado:</strong> <span class="status-pill" :class="`status-${selectedReport.estado}`">{{ selectedReport.estado }}</span></p>
              <p><strong>Motivo:</strong> {{ selectedReport.motivo }}</p>
              <p><strong>Fecha:</strong> {{ formatDate(selectedReport.created_at) }}</p>
              <p><strong>Reportado por:</strong> {{ selectedReport.reporter?.nombre }} (@{{ selectedReport.reporter?.username }})</p>
              <div v-if="selectedReport.nota_admin" class="admin-note">
                <strong>Nota del admin:</strong> {{ selectedReport.nota_admin }}
              </div>
            </div>
            <div class="report-section">
              <h4>⚙️ Acciones</h4>
              <div class="action-form">
                <label>Cambiar estado</label>
                <select v-model="newStatus" class="filter-select">
                  <option value="pendiente">Pendiente</option>
                  <option value="revisado">Revisado</option>
                  <option value="resuelto">Resuelto</option>
                  <option value="desestimado">Desestimado</option>
                </select>
                <label>Nota interna (opcional)</label>
                <textarea v-model="adminNote" class="note-input" placeholder="Agrega una nota..."></textarea>
                <button @click="updateStatus" class="btn-action btn-primary" :disabled="saving">
                  {{ saving ? 'Guardando...' : '💾 Guardar cambios' }}
                </button>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="selectedReport = null" class="btn-modal btn-secondary">Cerrar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getReports, updateReportStatus, addReportNote } from '@/services/admin'

const reports = ref([])
const loading = ref(true)
const error = ref(null)
const filterStatus = ref('')
const filterType = ref('')
const currentPage = ref(1)
const pagination = ref({ current_page: 1, last_page: 1, total: 0 })
const selectedReport = ref(null)
const newStatus = ref('')
const adminNote = ref('')
const saving = ref(false)

const load = async () => {
  loading.value = true; error.value = null
  try {
    const params = { page: currentPage.value }
    if (filterStatus.value) params.estado = filterStatus.value
    if (filterType.value) params.type = filterType.value
    const res = await getReports(params)
    const data = res.data || res
    reports.value = data.data || data
    if (data.last_page) pagination.value = { current_page: data.current_page, last_page: data.last_page, total: data.total }
  } catch (e) {
    error.value = e.response?.data?.message || 'Error al cargar reportes'
  } finally { loading.value = false }
}

const goToPage = (p) => { currentPage.value = p; load() }

const openReport = (report) => {
  selectedReport.value = report
  newStatus.value = report.estado
  adminNote.value = report.nota_admin || ''
}

const updateStatus = async () => {
  saving.value = true
  try {
    await updateReportStatus(selectedReport.value.id, { estado: newStatus.value })
    if (adminNote.value) await addReportNote(selectedReport.value.id, { nota: adminNote.value })
    await load()
    selectedReport.value = null
  } catch (e) {
    alert('Error: ' + (e.response?.data?.message || 'No se pudo actualizar'))
  } finally { saving.value = false }
}

const getTypeName = (type) => {
  if (!type) return '—'
  const t = type.split('\\').pop()?.toLowerCase() || ''
  const map = { post: '📝 Post', comment: '💬 Comentario', user: '👤 Usuario', product: '🛒 Producto', globalchat: '🌍 Chat' }
  return Object.entries(map).find(([k]) => t.includes(k))?.[1] || type
}

const getAvatar = (user) => {
  if (!user?.foto) return '/avatar-default.svg'
  if (user.foto.startsWith('http')) return user.foto
  const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
  return `${base}/storage/${user.foto}`
}
const truncate = (text, len) => text && text.length > len ? text.slice(0, len) + '…' : (text || '—')
const formatDate = (d) => d ? new Date(d).toLocaleDateString('es-MX') : '—'

onMounted(load)
</script>

<style scoped>
.admin-reports { padding: 1.5rem; }
.page-header { margin-bottom: 1.5rem; }
.page-title { font-size: 1.8rem; font-weight: 800; color: var(--text-main); margin: 0; }
.page-subtitle { color: var(--text-secondary); margin: 0.25rem 0 0; font-size: 0.95rem; }
.filters-bar { display: flex; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap; }
.filter-select { padding: 0.6rem 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-main); cursor: pointer; }
.table-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.table-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem 2rem; gap: 1rem; color: var(--text-secondary); }
.empty-icon { font-size: 3rem; }
.spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-top-color: var(--primary-color); border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.btn-retry { padding: 0.5rem 1.25rem; background: var(--primary-color); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; }
.data-table { width: 100%; border-collapse: collapse; min-width: 750px; }
.data-table thead tr { background: var(--bg-layout); border-bottom: 2px solid var(--border-color); }
.data-table th { padding: 0.9rem 1rem; text-align: left; font-size: 0.78rem; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }
.actions-col { text-align: center; }
.table-row { border-bottom: 1px solid var(--border-color); transition: background 0.15s; }
.table-row:hover { background: var(--hover-bg); }
.data-table td { padding: 0.85rem 1rem; font-size: 0.88rem; color: var(--text-main); vertical-align: middle; }
.mono-text { font-family: monospace; color: var(--text-secondary); font-size: 0.82rem; }
.date-text { color: var(--text-secondary); font-size: 0.82rem; white-space: nowrap; }
.reason-text { color: var(--text-secondary); max-width: 250px; }
.type-badge { display: inline-block; padding: 0.2rem 0.6rem; border-radius: 6px; font-size: 0.78rem; font-weight: 600; background: var(--bg-layout); color: var(--text-main); white-space: nowrap; }
.user-cell-small { display: flex; align-items: center; gap: 0.5rem; }
.mini-avatar { width: 26px; height: 26px; border-radius: 50%; object-fit: cover; }
.status-pill { display: inline-block; padding: 0.2rem 0.75rem; border-radius: 20px; font-size: 0.75rem; font-weight: 600; text-transform: capitalize; }
.status-pendiente { background: rgba(243,156,18,0.15); color: #f39c12; }
.status-revisado { background: rgba(52,152,219,0.15); color: #3498db; }
.status-resuelto { background: rgba(39,174,96,0.15); color: #27ae60; }
.status-desestimado { background: rgba(149,165,166,0.15); color: #7f8c8d; }
.actions-td { text-align: center; }
.action-btns { display: flex; gap: 0.4rem; justify-content: center; }
.action-btn { width: 32px; height: 32px; border: none; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 0.9rem; background: var(--bg-layout); transition: all 0.15s; }
.action-btn:hover { transform: scale(1.1); }
.btn-view:hover { background: rgba(52,152,219,0.15); }
.pagination { display: flex; align-items: center; justify-content: space-between; padding: 1rem 1.5rem; border-top: 1px solid var(--border-color); gap: 1rem; flex-wrap: wrap; }
.page-btn { padding: 0.5rem 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-main); font-weight: 600; cursor: pointer; }
.page-btn:hover:not(:disabled) { background: var(--primary-color); color: white; border-color: var(--primary-color); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.page-info { color: var(--text-secondary); font-size: 0.9rem; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 1rem; }
.modal-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; width: 100%; max-width: 600px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
.modal-lg { max-width: 700px; }
.modal-header { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border-color); }
.modal-header h3 { margin: 0; font-size: 1.1rem; color: var(--text-main); }
.modal-close { background: none; border: none; font-size: 1.2rem; cursor: pointer; color: var(--text-secondary); }
.modal-body { padding: 1.5rem; }
.modal-footer { display: flex; gap: 0.75rem; justify-content: flex-end; padding: 1rem 1.5rem; border-top: 1px solid var(--border-color); }
.btn-modal { padding: 0.55rem 1.25rem; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
.btn-secondary { background: var(--bg-layout); color: var(--text-main); border: 1px solid var(--border-color); }
.report-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
.report-section h4 { font-size: 0.9rem; font-weight: 700; color: var(--text-secondary); margin: 0 0 0.75rem; text-transform: uppercase; letter-spacing: 0.04em; }
.report-section p { margin: 0 0 0.5rem; font-size: 0.9rem; color: var(--text-main); }
.admin-note { margin-top: 0.75rem; padding: 0.75rem; background: var(--bg-layout); border-radius: 8px; font-size: 0.85rem; border-left: 3px solid var(--primary-color); }
.action-form { display: flex; flex-direction: column; gap: 0.75rem; }
.action-form label { font-size: 0.82rem; font-weight: 600; color: var(--text-secondary); }
.note-input { width: 100%; padding: 0.6rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-layout); color: var(--text-main); font-size: 0.9rem; resize: vertical; min-height: 80px; }
.btn-action { padding: 0.6rem 1.25rem; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
.btn-action:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-primary { background: var(--primary-color); color: white; }
@media (max-width: 768px) { .admin-reports { padding: 1rem; } .report-grid { grid-template-columns: 1fr; } }
</style>
