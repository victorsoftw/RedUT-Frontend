<template>
  <div class="admin-maintenance">
    <div class="page-header">
      <div><h1 class="page-title"><Wrench :size="22" class="title-icon" /> Mantenimiento del Sistema</h1><p class="page-subtitle">RF-328 a RF-332 — Almacenamiento, caché y modo mantenimiento</p></div>
      <button @click="loadAll" class="btn-refresh">↻ Refrescar</button>
    </div>

    <!-- Estado y almacenamiento -->
    <div class="cards-grid">
      <!-- Storage -->
      <div class="info-card">
        <h3><HardDrive :size="16" style="vertical-align:middle;margin-right:0.35rem;color:var(--primary-color)" />Uso de Almacenamiento</h3>
        <div v-if="loadingStorage" class="mini-spinner"></div>
        <div v-else-if="storageData">
          <div class="storage-bar-wrap">
            <div class="storage-bar" :style="{ width: storageData.usage_percent + '%', background: storageData.usage_percent > 80 ? '#e74c3c' : '#27ae60' }"></div>
          </div>
          <p class="storage-label">{{ storageData.used_mb }} MB usados de {{ storageData.total_mb }} MB ({{ storageData.usage_percent }}%)</p>
          <div class="storage-breakdown">
            <div class="sb-row" v-for="(v, k) in (storageData.by_type || {})" :key="k">
              <span class="sb-key">{{ k }}</span>
              <div class="sb-bar-bg"><div class="sb-bar-fill" :style="{ width: v + '%' }"></div></div>
              <span class="sb-val">{{ v }}%</span>
            </div>
          </div>
        </div>
        <div v-else class="text-muted">Sin datos disponibles.</div>
      </div>

      <!-- Acciones -->
      <div class="info-card">
        <h3><Zap :size="16" style="vertical-align:middle;margin-right:0.35rem;color:var(--primary-color)" />Acciones del Sistema</h3>
        <p class="text-muted">Optimiza el rendimiento de la plataforma cuando sea necesario.</p>
        <div class="action-buttons">
          <button @click="doClearCache" :disabled="loading.cache" class="tool-btn btn-blue">
            {{ loading.cache ? 'Limpiando...' : 'Limpiar Caché' }}
          </button>
        </div>
        <div v-if="actionMsg" class="action-msg" :class="actionMsg.type">{{ actionMsg.text }}</div>
      </div>
    </div>

    <!-- Modo mantenimiento -->
    <div class="maintenance-card" :class="{ 'active-mode': maintenanceActive }">
      <div class="mm-info">
        <h3><OctagonAlert :size="16" style="vertical-align:middle;margin-right:0.35rem;color:#e74c3c" />Modo de Mantenimiento</h3>
        <p class="text-muted">Al activarlo, los usuarios verán "Sistema en Mantenimiento". Solo el superadmin puede acceder.</p>
        <div v-if="maintenanceActive" class="mm-current">
          <p><strong>Mensaje actual:</strong> {{ currentMessage || 'Sin mensaje personalizado.' }}</p>
          <p><strong>Hasta:</strong> {{ estimatedTime ? fdt(estimatedTime) : 'Sin tiempo estimado.' }}</p>
        </div>
      </div>
      <div class="mm-control">
        <div v-if="loadingStatus" class="mini-spinner"></div>
        <template v-else>
          <label class="switch">
            <input type="checkbox" v-model="maintenanceActive" @change="prepToggle">
            <span class="slider round"></span>
          </label>
          <span class="mm-status" :class="{ active: maintenanceActive }">
            <span class="status-dot" :class="maintenanceActive ? 'dot-red' : 'dot-green'"></span>{{ maintenanceActive ? 'Sistema cerrado' : 'Sistema operando' }}
          </span>
        </template>
      </div>
    </div>

    <!-- Modal toggle mantenimiento -->
    <div v-if="showToggleModal" class="mo" @click.self="cancelToggle">
      <div class="mc">
        <div class="mh">
          <h3>{{ pendingActive ? 'Activar modo mantenimiento' : 'Desactivar modo mantenimiento' }}</h3>
          <button @click="cancelToggle" class="mx"><X :size="16" /></button>
        </div>
        <div class="mb">
          <div v-if="pendingActive">
            <div class="fg"><label>Mensaje para usuarios (opcional)</label><input v-model="toggleForm.message" type="text" class="fi" placeholder="Ej: Actualización del sistema..." /></div>
            <div class="fg" style="margin-top:0.75rem"><label>Tiempo estimado de finalización (opcional)</label><input v-model="toggleForm.estimated_time" type="datetime-local" class="fi" /></div>
          </div>
          <p v-else class="text-muted">¿Confirmas que deseas reactivar el sistema?</p>
        </div>
        <div class="mf">
          <button @click="cancelToggle" class="bs">Cancelar</button>
          <button @click="submitToggle" class="bp" :disabled="toggling">{{ toggling ? 'Procesando...' : 'Confirmar' }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Wrench, HardDrive, Zap, Trash2, OctagonAlert, X, CheckCircle, AlertTriangle } from 'lucide-vue-next'
import { getStorageInfo, getMaintenanceStatus, toggleMaintenance, clearCache } from '@/services/admin'

const storageData = ref(null)
const loadingStorage = ref(true)
const loadingStatus = ref(true)
const maintenanceActive = ref(false)
const currentMessage = ref('')
const estimatedTime = ref(null)
const loading = ref({ cache: false })
const actionMsg = ref(null)
const showToggleModal = ref(false)
const pendingActive = ref(false)
const toggling = ref(false)
const toggleForm = ref({ message: '', estimated_time: '' })

const loadStorage = async () => {
  loadingStorage.value = true
  try { const r = await getStorageInfo(); storageData.value = r.data || r } catch { }
  finally { loadingStorage.value = false }
}
const loadStatus = async () => {
  loadingStatus.value = true
  try {
    const r = await getMaintenanceStatus()
    const d = r.data || r
    maintenanceActive.value = d.active || d.maintenance_mode || false
    currentMessage.value = d.message || ''
    estimatedTime.value = d.estimated_time || null
  } catch { }
  finally { loadingStatus.value = false }
}
const loadAll = () => { loadStorage(); loadStatus() }

const doClearCache = async () => {
  loading.value.cache = true; actionMsg.value = null
  try { await clearCache(); actionMsg.value = { type: 'success', text: 'Caché limpiado correctamente' } }
  catch (e) { actionMsg.value = { type: 'error', text: 'Error al limpiar caché: ' + (e.response?.data?.message || '') } }
  finally { loading.value.cache = false }
}

const prepToggle = () => {
  pendingActive.value = maintenanceActive.value
  toggleForm.value = { message: '', estimated_time: '' }
  showToggleModal.value = true
}
const cancelToggle = () => {
  maintenanceActive.value = !pendingActive.value // revert toggle
  showToggleModal.value = false
}
const submitToggle = async () => {
  toggling.value = true
  try {
    const payload = { active: pendingActive.value }
    if (pendingActive.value && toggleForm.value.message) payload.message = toggleForm.value.message
    if (pendingActive.value && toggleForm.value.estimated_time) payload.estimated_time = toggleForm.value.estimated_time
    await toggleMaintenance(payload)
    showToggleModal.value = false
    await loadStatus()
  } catch (e) {
    alert('Error: ' + (e.response?.data?.message || 'Error al cambiar modo'))
    maintenanceActive.value = !pendingActive.value
    showToggleModal.value = false
  } finally { toggling.value = false }
}

const fdt = (d) => d ? new Date(d).toLocaleString('es-MX') : '—'
onMounted(loadAll)
</script>

<style scoped>
.admin-maintenance{padding:1.5rem}
.title-icon{display:inline-block;vertical-align:middle;margin-right:0.4rem;color:var(--primary-color)}
.status-dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:0.4rem;flex-shrink:0}
.dot-red{background:#e74c3c}
.dot-green{background:#27ae60}
.page-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem}
.page-title{font-size:1.8rem;font-weight:800;color:var(--text-main);margin:0}
.page-subtitle{color:var(--text-secondary);margin:0.25rem 0 0;font-size:0.9rem}
.btn-refresh{padding:0.6rem 1.25rem;background:var(--bg-card);border:1px solid var(--border-color);color:var(--text-main);border-radius:8px;font-weight:600;cursor:pointer}
.btn-refresh:hover{background:var(--primary-color);color:white;border-color:var(--primary-color)}
.cards-grid{display:grid;grid-template-columns:1fr 1fr;gap:1.5rem;margin-bottom:1.5rem}
.info-card{background:var(--bg-card);border:1px solid var(--border-color);border-radius:16px;padding:1.5rem;box-shadow:0 2px 8px rgba(0,0,0,.06)}
.info-card h3{margin:0 0 1rem;color:var(--text-main);font-size:1.1rem}
.text-muted{color:var(--text-secondary);font-size:0.9rem;margin:0 0 1rem}
.mini-spinner{width:30px;height:30px;border:3px solid var(--border-color);border-top-color:var(--primary-color);border-radius:50%;animation:spin .8s linear infinite;margin:1rem auto}
@keyframes spin{to{transform:rotate(360deg)}}
.storage-bar-wrap{height:12px;background:var(--bg-layout);border-radius:6px;overflow:hidden;margin-bottom:0.5rem}
.storage-bar{height:100%;transition:width .5s;border-radius:6px}
.storage-label{font-size:0.85rem;color:var(--text-secondary);margin-bottom:1rem}
.storage-breakdown{display:flex;flex-direction:column;gap:0.5rem}
.sb-row{display:flex;align-items:center;gap:0.75rem;font-size:0.82rem}
.sb-key{width:80px;color:var(--text-secondary);font-weight:600;text-transform:capitalize;flex-shrink:0}
.sb-bar-bg{flex:1;height:8px;background:var(--bg-layout);border-radius:4px;overflow:hidden}
.sb-bar-fill{height:100%;background:var(--primary-color);border-radius:4px}
.sb-val{width:40px;text-align:right;font-size:0.8rem;font-weight:bold;color:var(--text-main)}
.action-buttons{display:flex;flex-direction:column;gap:0.75rem;margin-bottom:1rem}
.tool-btn{padding:0.75rem;border:none;border-radius:8px;font-weight:bold;cursor:pointer;color:white}
.tool-btn:disabled{opacity:0.6;cursor:not-allowed}
.btn-blue{background:#3498db}
.action-msg{padding:0.75rem;border-radius:8px;font-size:0.9rem;text-align:center}
.action-msg.success{background:rgba(39,174,96,0.1);color:#27ae60}
.action-msg.error{background:rgba(231,76,60,0.1);color:#e74c3c}
.maintenance-card{background:var(--bg-card);border:1px solid var(--border-color);border-left:4px solid #27ae60;border-radius:16px;padding:1.5rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1.5rem;box-shadow:0 2px 8px rgba(0,0,0,.06)}
.maintenance-card.active-mode{border-left-color:#e74c3c}
.mm-info h3{margin:0 0 0.5rem;color:var(--text-main);font-size:1.1rem}
.mm-current{margin-top:0.75rem;padding:0.75rem;background:rgba(231,76,60,0.08);border-radius:8px;font-size:0.9rem;color:var(--text-main)}
.mm-current p{margin:0.25rem 0}
.mm-control{display:flex;align-items:center;gap:1rem;flex-shrink:0}
.mm-status{font-weight:bold;color:var(--text-secondary);white-space:nowrap;display:flex;align-items:center}
.mm-status.active{color:#e74c3c}
.switch{position:relative;display:inline-block;width:60px;height:34px}
.switch input{opacity:0;width:0;height:0}
.slider{position:absolute;cursor:pointer;inset:0;background:#ccc;transition:.4s}
.slider:before{position:absolute;content:"";height:26px;width:26px;left:4px;bottom:4px;background:white;transition:.4s}
input:checked+.slider{background:#e74c3c}
input:checked+.slider:before{transform:translateX(26px)}
.slider.round{border-radius:34px}
.slider.round:before{border-radius:50%}
.mo{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:2000;display:flex;align-items:center;justify-content:center;padding:1rem}
.mc{background:var(--bg-card);border:1px solid var(--border-color);border-radius:16px;width:100%;max-width:480px;box-shadow:0 20px 60px rgba(0,0,0,.3)}
.mh{display:flex;align-items:center;justify-content:space-between;padding:1.25rem 1.5rem;border-bottom:1px solid var(--border-color)}
.mh h3{margin:0;font-size:1.1rem;color:var(--text-main)}
.mx{background:none;border:none;font-size:1.2rem;cursor:pointer;color:var(--text-secondary)}
.mb{padding:1.5rem;display:flex;flex-direction:column;gap:0.75rem}
.mf{display:flex;gap:0.75rem;justify-content:flex-end;padding:1rem 1.5rem;border-top:1px solid var(--border-color)}
.fg{display:flex;flex-direction:column;gap:0.35rem}
.fg label{font-size:0.82rem;font-weight:600;color:var(--text-secondary)}
.fi{padding:0.6rem 0.9rem;border:1px solid var(--border-color);border-radius:8px;background:var(--bg-layout);color:var(--text-main);font-size:0.9rem}
.fi:focus{outline:none;border-color:var(--primary-color)}
.bp{padding:0.55rem 1.25rem;border:none;border-radius:8px;font-weight:600;cursor:pointer;background:var(--primary-color);color:white}
.bp:disabled{opacity:0.6;cursor:not-allowed}
.bs{padding:0.55rem 1.25rem;border:1px solid var(--border-color);border-radius:8px;font-weight:600;cursor:pointer;background:var(--bg-layout);color:var(--text-main)}
@media(max-width:768px){.cards-grid{grid-template-columns:1fr}.maintenance-card{flex-direction:column;align-items:flex-start}}
</style>



