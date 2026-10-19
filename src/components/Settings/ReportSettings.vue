<!-- frontend/src/components/Settings/ReportSettings.vue -->
<template>
  <div class="report-settings">
    <h2 class="section-title">Mis Reportes y Sanciones</h2>
    <p class="section-description">Consulta el estado de tus reportes enviados y las sanciones recibidas</p>

    <!-- ===== MIS REPORTES ENVIADOS ===== -->
    <div class="reports-block">
      <h3 class="block-title"><ClipboardList class="inline-icon w-6 h-6" /> Mis Reportes Enviados</h3>
      <p class="block-subtitle">Aquí puedes consultar el estado de las quejas y reportes que has enviado a los administradores de RedUT.</p>

      <div v-if="loadingReports" class="state-container">
        <div class="spinner"></div>
        <p>Cargando reportes...</p>
      </div>

      <div v-else-if="reports.length === 0" class="state-container empty">
        <div class="empty-icon"><ShieldAlert class="w-12 h-12" /></div>
        <p>No tienes reportes activos o históricos.</p>
      </div>

      <div v-else class="items-list">
        <div v-for="report in reports" :key="report.id" class="item-card">
          <div class="item-header">
            <span class="item-id">Reporte #{{ report.id }}</span>
            <span :class="['status-badge', getReportStatusClass(report.estado)]">
              <component :is="getReportStatusIcon(report.estado)" class="inline-icon w-4 h-4" /> {{ formatReportStatusText(report.estado) }}
            </span>
          </div>

          <div class="item-body">
            <p class="item-field"><strong>Tipo:</strong> {{ formatReportType(report.tipo_reporte) }}</p>
            <p class="item-field"><strong>Razón:</strong> {{ report.razon }}</p>
            <p v-if="report.description" class="item-quote">"{{ report.description }}"</p>
            <p v-if="report.respuesta_admin" class="admin-response">
              <strong>Respuesta del administrador:</strong> {{ report.respuesta_admin }}
            </p>
          </div>

          <div class="item-footer">
            <span class="item-date">Enviado el {{ formatDate(report.created_at) }}</span>
            <span v-if="report.resolved_at" class="resolved-date">
              <CheckCircle2 class="inline-icon w-4 h-4" /> Resuelto el {{ formatDate(report.resolved_at) }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Divider -->
    <div class="block-divider"></div>

    <!-- ===== MIS SANCIONES RECIBIDAS ===== -->
    <div class="reports-block">
      <h3 class="block-title"><Scale class="inline-icon w-6 h-6" /> Mis Sanciones Recibidas</h3>
      <p class="block-subtitle">Aquí puedes consultar las sanciones que has recibido por parte de la moderación de RedUT.</p>

      <div v-if="loadingSanctions" class="state-container">
        <div class="spinner"></div>
        <p>Cargando sanciones...</p>
      </div>

      <div v-else-if="sanctions.length === 0" class="state-container empty">
        <div class="empty-icon"><Sparkles class="w-12 h-12" /></div>
        <p>No tienes sanciones recibidas. ¡Sigue así!</p>
      </div>

      <div v-else class="items-list">
        <div
          v-for="sanction in sanctions"
          :key="sanction.id"
          :class="['item-card', getSanctionClass(sanction.tipo)]"
        >
          <div class="item-header">
            <span class="item-id">Sanción #{{ sanction.id }}</span>
            <span :class="['status-badge', getSanctionBadge(sanction.tipo)]">
              <component :is="getSanctionIcon(sanction.tipo)" class="inline-icon w-4 h-4" /> {{ formatSanctionTypeText(sanction.tipo) }}
            </span>
          </div>

          <div class="item-body">
            <p class="item-field"><strong>Motivo:</strong> {{ sanction.motivo || sanction.razon || 'No especificado' }}</p>
            <p v-if="sanction.tipo === 'suspension_temporal'" class="item-field">
              <strong>Suspensión hasta:</strong> {{ formatDate(sanction.fecha_fin) || 'Indefinida' }}
            </p>
            <p v-if="sanction.descripcion" class="item-quote">"{{ sanction.descripcion }}"</p>
          </div>

          <!-- Appeal section — only for active temporary suspensions -->
          <div v-if="sanction.tipo === 'suspension_temporal' && sanction.estado === 'activa'" class="appeal-section">
            <!-- Pending appeal -->
            <div v-if="appeals[sanction.id]?.status === 'pendiente'" class="appeal-status-bar appeal-pending">
              <Clock class="inline-icon w-4 h-4" />
              <span>Tu apelación está siendo revisada por un administrador.</span>
            </div>

            <!-- Accepted appeal -->
            <div v-else-if="appeals[sanction.id]?.status === 'aceptada'" class="appeal-status-bar appeal-accepted">
              <CheckCircle2 class="inline-icon w-4 h-4" />
              <span>Tu apelación fue aceptada. Tu cuenta será reactivada pronto.</span>
              <span v-if="appeals[sanction.id]?.admin_comment" class="appeal-admin-comment">Nota: {{ appeals[sanction.id].admin_comment }}</span>
            </div>

            <!-- Rejected appeal — allow re-appeal -->
            <template v-else-if="appeals[sanction.id]?.status === 'rechazada'">
              <div class="appeal-status-bar appeal-rejected">
                <XCircle class="inline-icon w-4 h-4" />
                <span>Tu apelación anterior fue rechazada.</span>
                <span v-if="appeals[sanction.id]?.admin_comment" class="appeal-admin-comment">Motivo: {{ appeals[sanction.id].admin_comment }}</span>
              </div>
              <div v-if="appealForm.sanctionId !== sanction.id">
                <button @click="showAppealForm(sanction.id)" class="btn-appeal">
                  <Shield class="inline-icon w-4 h-4" /> Apelar nuevamente
                </button>
              </div>
            </template>

            <!-- No appeal yet -->
            <template v-else-if="!appeals[sanction.id]">
              <p class="appeal-hint">Si crees que esta suspensión fue un error, puedes enviar una apelación con tu explicación y evidencia.</p>
              <div v-if="appealForm.sanctionId !== sanction.id">
                <button @click="showAppealForm(sanction.id)" class="btn-appeal">
                  <Shield class="inline-icon w-4 h-4" /> Apelar suspensión
                </button>
              </div>
            </template>

            <!-- Inline appeal form -->
            <div v-if="appealForm.sanctionId === sanction.id" class="appeal-form">
              <p class="appeal-form-title">Enviar apelación</p>

              <div class="appeal-field">
                <label>Explica tu caso <span class="field-required">*</span></label>
                <textarea
                  v-model="appealForm.razon"
                  placeholder="Describe por qué crees que la suspensión fue un error. Sé claro y específico (mínimo 20 caracteres)."
                  class="appeal-textarea"
                  maxlength="1000"
                ></textarea>
                <span class="char-count">{{ appealForm.razon.length }}/1000</span>
              </div>

              <div class="appeal-field">
                <label>Enlace de evidencia <span class="field-optional">(opcional)</span></label>
                <input
                  v-model="appealForm.evidencia_url"
                  type="url"
                  placeholder="https://..."
                  class="appeal-input"
                />
              </div>

              <div v-if="appealForm.error" class="appeal-error">
                <AlertTriangle class="inline-icon w-4 h-4" /> {{ appealForm.error }}
              </div>
              <div v-if="appealForm.success" class="appeal-success">
                <CheckCircle2 class="inline-icon w-4 h-4" /> {{ appealForm.success }}
              </div>

              <div class="appeal-form-actions">
                <button @click="hideAppealForm" class="btn-cancel" :disabled="appealForm.submitting">Cancelar</button>
                <button @click="submitAppeal(sanction.id)" class="btn-submit-appeal" :disabled="appealForm.submitting">
                  {{ appealForm.submitting ? 'Enviando...' : 'Enviar apelación' }}
                </button>
              </div>
            </div>
          </div>

          <div class="item-footer">
            <span class="item-date">Recibida el {{ formatDate(sanction.created_at) }}</span>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/services/api'
import {
  ClipboardList, ShieldAlert, Scale, Sparkles, Clock, Search,
  CheckCircle2, XCircle, AlertTriangle, Lock, Shield
} from 'lucide-vue-next'

const loadingReports = ref(true)
const loadingSanctions = ref(true)
const reports = ref([])
const sanctions = ref([])

// appeals keyed by sanction_id → latest appeal object
const appeals = ref({})

const appealForm = ref({
  sanctionId: null,
  razon: '',
  evidencia_url: '',
  submitting: false,
  error: '',
  success: '',
})

onMounted(async () => {
  await Promise.all([loadReports(), loadSanctions(), loadAppeals()])
})

const loadReports = async () => {
  loadingReports.value = true
  try {
    const response = await api.get('/reports/my')
    reports.value = response.data.reports || response.data || []
  } catch (error) {
    if (error?.response?.status !== 404) {
      console.error('Error al traer reportes', error)
    }
    reports.value = []
  } finally {
    loadingReports.value = false
  }
}

const loadSanctions = async () => {
  loadingSanctions.value = true
  try {
    const response = await api.get('/sanctions/my')
    sanctions.value = response.data.sanctions || response.data || []
  } catch (error) {
    if (error?.response?.status !== 404) {
      console.error('Error al traer sanciones', error)
    }
    sanctions.value = []
  } finally {
    loadingSanctions.value = false
  }
}

const loadAppeals = async () => {
  try {
    const response = await api.get('/sanctions/my-appeals')
    const list = response.data.appeals || response.data || []
    // Index by sanction_id, keep the most recent (first — backend orders by desc created_at)
    const map = {}
    for (const appeal of list) {
      if (!map[appeal.sanction_id]) {
        map[appeal.sanction_id] = appeal
      }
    }
    appeals.value = map
  } catch (error) {
    if (error?.response?.status !== 404) {
      console.error('Error al traer apelaciones', error)
    }
    appeals.value = {}
  }
}

const showAppealForm = (sanctionId) => {
  appealForm.value = { sanctionId, razon: '', evidencia_url: '', submitting: false, error: '', success: '' }
}

const hideAppealForm = () => {
  appealForm.value = { sanctionId: null, razon: '', evidencia_url: '', submitting: false, error: '', success: '' }
}

const submitAppeal = async (sanctionId) => {
  appealForm.value.error = ''
  appealForm.value.success = ''

  const razon = appealForm.value.razon.trim()
  if (razon.length < 20) {
    appealForm.value.error = 'La explicación debe tener al menos 20 caracteres.'
    return
  }
  if (razon.length > 1000) {
    appealForm.value.error = 'La explicación no puede superar los 1000 caracteres.'
    return
  }

  const payload = { razon }
  if (appealForm.value.evidencia_url.trim()) {
    payload.evidencia_url = appealForm.value.evidencia_url.trim()
  }

  appealForm.value.submitting = true
  try {
    const response = await api.post(`/sanctions/${sanctionId}/appeal`, payload)
    appealForm.value.success = response.data.message || 'Apelación enviada correctamente.'
    // Refresh appeals so UI updates immediately
    await loadAppeals()
    setTimeout(hideAppealForm, 2000)
  } catch (error) {
    appealForm.value.error = error?.response?.data?.message || 'Error al enviar la apelación. Intenta de nuevo.'
  } finally {
    appealForm.value.submitting = false
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const formatReportStatusText = (status) => {
  const map = { pendiente: 'Pendiente', revisado: 'En revisión', resuelto: 'Resuelto', desestimado: 'Desestimado' }
  return map[status] || status
}

const getReportStatusIcon = (status) => {
  const map = { pendiente: Clock, revisado: Search, resuelto: CheckCircle2, desestimado: XCircle }
  return map[status] || Clock
}

const getReportStatusClass = (status) => {
  const map = { pendiente: 'badge-pending', revisado: 'badge-investigating', resuelto: 'badge-resolved', desestimado: 'badge-rejected' }
  return map[status] || 'badge-pending'
}

const formatReportType = (type) => {
  const map = {
    usuario: 'Usuario',
    post: 'Publicación',
    comentario: 'Comentario',
    mensaje: 'Mensaje privado',
    global_message: 'Mensaje de chat',
    marketplace_product: 'Producto de Marketplace',
  }
  return map[type] || type
}

const formatSanctionTypeText = (tipo) => {
  if (tipo === 'advertencia') return 'Advertencia'
  if (tipo === 'suspension_temporal') return 'Suspensión Temporal'
  return tipo
}

const getSanctionIcon = (tipo) => {
  if (tipo === 'advertencia') return AlertTriangle
  if (tipo === 'suspension_temporal') return Lock
  return AlertTriangle
}

const getSanctionBadge = (tipo) => {
  if (tipo === 'advertencia') return 'badge-warning'
  if (tipo === 'suspension_temporal') return 'badge-suspended'
  return 'badge-pending'
}

const getSanctionClass = (tipo) => {
  if (tipo === 'advertencia') return 'card-warning'
  if (tipo === 'suspension_temporal') return 'card-danger'
  return ''
}

const formatDate = (dateString) => {
  if (!dateString) return null
  try {
    return new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(dateString))
  } catch { return dateString }
}
</script>

<style scoped>
.report-settings {
  max-width: 800px;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0 0 0.5rem 0;
}

.section-description {
  font-size: 0.95rem;
  color: var(--text-secondary);
  margin: 0;
}

/* Block */
.reports-block {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.block-title {
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0;
}

.block-subtitle {
  font-size: 0.88rem;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.5;
}

.block-divider {
  height: 1px;
  background: var(--border-color);
}

/* States */
.state-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 2rem;
  background: var(--bg-layout);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  color: var(--text-secondary);
  text-align: center;
  gap: 0.75rem;
}

.spinner {
  width: 30px;
  height: 30px;
  border: 3px solid var(--border-color);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  opacity: 0.7;
}

/* Items list */
.items-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

/* Item card */
.item-card {
  border: 1px solid var(--border-color);
  border-radius: 10px;
  padding: 1.25rem;
  background: var(--bg-card);
  box-shadow: 0 1px 3px var(--shadow-color);
}

.item-card.card-warning {
  border-left: 4px solid #ffc107;
}

.item-card.card-danger {
  border-left: 4px solid #c41e3a;
}

/* Item header */
.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.85rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--border-color);
}

.item-id {
  font-weight: 700;
  font-size: 0.9rem;
  color: var(--text-secondary);
}

/* Status badges */
.status-badge {
  padding: 0.25rem 0.65rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
}

.badge-pending { background: #fff3e0; color: #e65100; }
.badge-investigating { background: #e3f2fd; color: #1565c0; }
.badge-resolved { background: #e8f5e9; color: #2e7d32; }
.badge-rejected { background: #ffebee; color: #c62828; }
.badge-warning { background: #fff8e1; color: #e65100; }
.badge-suspended { background: #ffebee; color: #c41e3a; }

/* Item body */
.item-body {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin-bottom: 0.85rem;
}

.item-field {
  font-size: 0.9rem;
  color: var(--text-main);
  margin: 0;
}

.item-quote {
  background: var(--bg-layout);
  padding: 0.6rem 0.85rem;
  border-radius: 6px;
  border-left: 3px solid var(--primary-color);
  color: var(--text-secondary);
  font-style: italic;
  font-size: 0.88rem;
  margin: 0.25rem 0 0 0;
}

.admin-response {
  background: #e7f3f1;
  padding: 0.6rem 0.85rem;
  border-radius: 6px;
  border-left: 3px solid #03837b;
  color: #033d3c;
  font-size: 0.88rem;
  margin: 0.25rem 0 0 0;
}

/* Item footer */
.item-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.82rem;
  color: var(--text-secondary);
}

.resolved-date {
  color: #2e7d32;
  font-weight: 600;
}

/* Appeal section */
.appeal-section {
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px dashed var(--border-color);
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.appeal-hint {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.5;
}

.appeal-status-bar {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.65rem 0.9rem;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 600;
}

.appeal-pending {
  background: rgba(243,156,18,0.12);
  color: #c87f00;
  border: 1px solid rgba(243,156,18,0.3);
}

.appeal-accepted {
  background: rgba(39,174,96,0.12);
  color: #1e7d4a;
  border: 1px solid rgba(39,174,96,0.3);
}

.appeal-rejected {
  background: rgba(231,76,60,0.1);
  color: #c0392b;
  border: 1px solid rgba(231,76,60,0.25);
}

.appeal-admin-comment {
  font-weight: 400;
  font-size: 0.82rem;
  opacity: 0.85;
}

.btn-appeal {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.45rem 1rem;
  background: rgba(74,144,226,0.12);
  color: #2563eb;
  border: 1px solid rgba(74,144,226,0.3);
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}

.btn-appeal:hover {
  background: rgba(74,144,226,0.22);
}

/* Appeal inline form */
.appeal-form {
  background: var(--bg-layout);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.appeal-form-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0;
}

.appeal-field {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  position: relative;
}

.appeal-field label {
  font-size: 0.83rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.field-required { color: #e74c3c; }
.field-optional { font-weight: 400; color: var(--text-secondary); }

.appeal-textarea {
  padding: 0.6rem 0.85rem;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-card);
  color: var(--text-main);
  font-size: 0.9rem;
  resize: vertical;
  min-height: 90px;
  font-family: inherit;
}

.appeal-textarea:focus { outline: none; border-color: var(--primary-color); }

.appeal-input {
  padding: 0.55rem 0.85rem;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-card);
  color: var(--text-main);
  font-size: 0.9rem;
}

.appeal-input:focus { outline: none; border-color: var(--primary-color); }

.char-count {
  position: absolute;
  bottom: 0.4rem;
  right: 0.5rem;
  font-size: 0.72rem;
  color: var(--text-secondary);
  pointer-events: none;
}

.appeal-error {
  padding: 0.6rem 0.85rem;
  background: rgba(231,76,60,0.1);
  color: #c0392b;
  border-radius: 8px;
  font-size: 0.85rem;
}

.appeal-success {
  padding: 0.6rem 0.85rem;
  background: rgba(39,174,96,0.1);
  color: #1e7d4a;
  border-radius: 8px;
  font-size: 0.85rem;
}

.appeal-form-actions {
  display: flex;
  gap: 0.65rem;
  justify-content: flex-end;
}

.btn-cancel {
  padding: 0.45rem 1rem;
  background: var(--bg-card);
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.btn-cancel:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-submit-appeal {
  padding: 0.45rem 1.15rem;
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s;
}

.btn-submit-appeal:disabled { opacity: 0.6; cursor: not-allowed; }

/* Utility */
.w-4 { width: 1rem; }
.h-4 { height: 1rem; }
.w-6 { width: 1.5rem; }
.h-6 { height: 1.5rem; }
.w-12 { width: 3rem; }
.h-12 { height: 3rem; }
.mb-2 { margin-bottom: 0.5rem; }
.inline-icon { display: inline-block; vertical-align: middle; margin-top: -3px; margin-right: 2px; }
</style>
