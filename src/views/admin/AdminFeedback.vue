<template>
  <div class="admin-feedback">
    <div class="page-header">
      <h1 class="page-title"><Mailbox :size="22" class="title-icon" /> Buzón de Quejas y Sugerencias</h1>
      <p class="page-subtitle">Revisa los comentarios, quejas y reportes de bugs enviados por los estudiantes</p>
    </div>

    <div class="table-card">
      <div v-if="loading" class="table-state"><div class="spinner"></div><p>Cargando buzón...</p></div>
      <div v-else-if="error" class="table-state"><p class="error-msg"><AlertTriangle :size="15" /> {{ error }}</p><button @click="load" class="btn-retry">Reintentar</button></div>
      <div v-else-if="feedback.length === 0" class="table-state"><CheckCircle :size="48" class="empty-icon-svg" /><p>Buzón vacío.</p></div>
      <div v-else>
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Tipo</th>
              <th>Mensaje</th>
              <th>Enviado por</th>
              <th>Fecha</th>
              <th class="actions-col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in feedback" :key="item.id" class="table-row">
              <td class="mono-text">#{{ item.id }}</td>
              <td>
                <span class="type-badge" :class="`type-${item.tipo}`">
                  {{ item.tipo }}
                </span>
              </td>
              <td class="reason-text">{{ truncate(item.mensaje, 60) }}</td>
              <td>
                <div class="user-cell-small">
                  <div>
                    <div>{{ item.user?.nombre || 'Anónimo' }}</div>
                    <div style="font-size: 0.75rem; color: var(--text-secondary);" v-if="item.user">@{{ item.user.username }}</div>
                  </div>
                </div>
              </td>
              <td class="date-text">{{ formatDate(item.created_at) }}</td>
              <td class="actions-td">
                <div class="action-btns">
                  <button @click="openFeedback(item)" class="action-btn btn-view" title="Leer"><Eye :size="14" /></button>
                  <button @click="deleteFeedback(item.id)" class="action-btn btn-delete" title="Eliminar"><Trash2 :size="14" /></button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal detalle -->
    <div v-if="selectedItem" class="modal-overlay" @click.self="selectedItem = null">
      <div class="modal-card">
        <div class="modal-header">
          <h3>{{ selectedItem.tipo }} #{{ selectedItem.id }}</h3>
          <button @click="selectedItem = null" class="modal-close"><X :size="16" /></button>
        </div>
        <div class="modal-body">
          <p><strong>Enviado por:</strong> {{ selectedItem.user?.nombre || 'Anónimo' }} <span v-if="selectedItem.user">(@{{ selectedItem.user.username }})</span></p>
          <p><strong>Fecha:</strong> {{ formatDate(selectedItem.created_at) }}</p>
          <hr style="margin: 1rem 0; opacity: 0.2;" />
          <p style="white-space: pre-wrap; line-height: 1.5;">{{ selectedItem.mensaje }}</p>
        </div>
        <div class="modal-footer">
          <button @click="selectedItem = null" class="btn-modal btn-secondary">Cerrar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Mailbox, AlertTriangle, Eye, Trash2, CheckCircle, X } from 'lucide-vue-next'
import api from '@/services/api'

const feedback = ref([])
const loading = ref(true)
const error = ref(null)
const selectedItem = ref(null)

const load = async () => {
  loading.value = true; error.value = null
  try {
    const res = await api.get('/superadmin/feedback') // Endpoint actualizado
    feedback.value = res.data?.data || res.data || []
  } catch (e) {
    error.value = e.response?.data?.message || 'Error al cargar buzón'
  } finally { loading.value = false }
}

const deleteFeedback = async (id) => {
  if (!confirm('¿Estás seguro de eliminar esta sugerencia/queja?')) return;
  try {
    await api.delete(`/superadmin/feedback/${id}`)
    load()
  } catch (e) {
    alert('Error al eliminar: ' + (e.response?.data?.message || e.message))
  }
}

const openFeedback = (item) => {
  selectedItem.value = item
}

const truncate = (text, len) => text && text.length > len ? text.slice(0, len) + '…' : (text || '—')
const formatDate = (d) => d ? new Date(d).toLocaleDateString('es-MX') : '—'

onMounted(load)
</script>

<style scoped>
.admin-feedback { padding: 1.5rem; }
.page-header { margin-bottom: 1.5rem; }
.page-title { font-size: 1.8rem; font-weight: 800; color: var(--text-main); margin: 0; }
.page-subtitle { color: var(--text-secondary); margin: 0.25rem 0 0; font-size: 0.95rem; }
.table-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.table-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem 2rem; gap: 1rem; color: var(--text-secondary); }
.empty-icon-svg { opacity: 0.25; color: var(--text-secondary); }
.title-icon { display: inline-block; vertical-align: middle; margin-right: 0.4rem; color: var(--primary-color); }
.spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-top-color: var(--primary-color); border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.btn-retry { padding: 0.5rem 1.25rem; background: var(--primary-color); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; }
.data-table { width: 100%; border-collapse: collapse; min-width: 600px; }
.data-table thead tr { background: var(--bg-layout); border-bottom: 2px solid var(--border-color); }
.data-table th { padding: 0.9rem 1rem; text-align: left; font-size: 0.78rem; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }
.actions-col { text-align: center; }
.table-row { border-bottom: 1px solid var(--border-color); transition: background 0.15s; }
.table-row:hover { background: var(--hover-bg); }
.data-table td { padding: 0.85rem 1rem; font-size: 0.88rem; color: var(--text-main); vertical-align: middle; }
.mono-text { font-family: monospace; color: var(--text-secondary); font-size: 0.82rem; }
.date-text { color: var(--text-secondary); font-size: 0.82rem; white-space: nowrap; }
.reason-text { color: var(--text-secondary); max-width: 300px; }
.type-badge { display: inline-block; padding: 0.2rem 0.6rem; border-radius: 6px; font-size: 0.78rem; font-weight: 600; background: var(--bg-layout); color: var(--text-main); white-space: nowrap; text-transform: capitalize; }
.user-cell-small { display: flex; align-items: center; gap: 0.5rem; }
.actions-td { text-align: center; }
.action-btns { display: flex; gap: 0.4rem; justify-content: center; }
.action-btn { width: 32px; height: 32px; border: none; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 0.9rem; background: var(--bg-layout); transition: all 0.15s; }
.action-btn:hover { transform: scale(1.1); }
.btn-view:hover { background: rgba(52,152,219,0.15); }
.btn-delete:hover { background: rgba(231,76,60,0.15); color: #e74c3c; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 1rem; }
.modal-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; width: 100%; max-width: 500px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
.modal-header { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border-color); }
.modal-header h3 { margin: 0; font-size: 1.1rem; color: var(--text-main); text-transform: capitalize; }
.modal-close { background: none; border: none; font-size: 1.2rem; cursor: pointer; color: var(--text-secondary); }
.modal-body { padding: 1.5rem; max-height: 72vh; overflow-y: auto; color: var(--text-main); }
.modal-footer { display: flex; justify-content: flex-end; padding: 1rem 1.5rem; border-top: 1px solid var(--border-color); }
.btn-modal { padding: 0.55rem 1.25rem; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
.btn-secondary { background: var(--bg-layout); color: var(--text-main); border: 1px solid var(--border-color); }
@media (max-width: 768px) { .admin-feedback { padding: 1rem; } }
</style>



