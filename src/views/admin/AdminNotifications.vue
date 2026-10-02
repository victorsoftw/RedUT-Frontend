<template>
  <div class="admin-notifications">
    <div class="page-header">
      <div><h1 class="page-title"><Megaphone :size="22" class="title-icon" /> Notificaciones Masivas</h1><p class="page-subtitle">RF-348 a RF-361 — Envío masivo, historial y preferencias</p></div>
    </div>

    <div class="tab-bar">
      <button :class="['tab-btn',{active:tab==='send'}]" @click="tab='send'"><Mail :size="15" /> Enviar</button>
      <button :class="['tab-btn',{active:tab==='history'}]" @click="tab='history';loadHistory()"><ScrollText :size="15" /> Historial</button>
      <button :class="['tab-btn',{active:tab==='prefs'}]" @click="tab='prefs';loadPrefs()"><Settings :size="15" /> Preferencias</button>
    </div>

    <!-- ENVIAR -->
    <div v-if="tab==='send'" class="form-card">
      <h3 class="card-title">Redactar Notificación Masiva</h3>
      <div class="form-grid">
        <div class="fg full"><label>Título *</label><input v-model="form.titulo" class="fi" placeholder="Ej: Mantenimiento programado" /></div>
        <div class="fg full"><label>Mensaje *</label><textarea v-model="form.mensaje" class="fi ta" placeholder="Escribe el contenido del mensaje..."></textarea></div>
        <div class="fg full">
          <label>Tipo de Notificación</label>
          <select v-model="form.tipo" class="fi">
            <option value="general">General</option>
            <option value="urgente">Urgente</option>
            <option value="mantenimiento">Mantenimiento</option>
            <option value="academico">Académico</option>
          </select>
        </div>
        <div class="fg full">
          <label>Destinatarios (RF-357–360)</label>
          <select v-model="form.destinatarios" class="fi">
            <option value="todos">Todos los usuarios (RF-357)</option>
            <option value="por_carrera">Por Carrera (RF-358)</option>
            <option value="por_direccion">Por Dirección Académica (RF-359)</option>
            <option value="individual">Usuario individual (RF-360)</option>
          </select>
        </div>
        <div class="fg" v-if="form.destinatarios==='por_carrera'"><label>ID de Carrera</label><input v-model="form.carrera_id" type="number" class="fi" /></div>
        <div class="fg" v-if="form.destinatarios==='por_direccion'"><label>ID de Dirección Académica</label><input v-model="form.direccion_id" type="number" class="fi" /></div>
        <div class="fg" v-if="form.destinatarios==='individual'"><label>ID de Usuario</label><input v-model="form.user_id" type="number" class="fi" /></div>
      </div>
      <div v-if="sendMsg" class="msg-banner" :class="sendMsg.type">{{ sendMsg.text }}</div>
      <div class="form-actions">
        <button @click="resetForm" class="bs">Limpiar</button>
        <button @click="sendNotification" class="bp" :disabled="sending">{{ sending ? 'Enviando...' : 'Enviar Notificación' }}</button>
      </div>
    </div>

    <!-- HISTORIAL -->
    <div v-if="tab==='history'" class="table-card">
      <div v-if="loadingH" class="table-state"><div class="spinner"></div></div>
      <div v-else-if="!history.length" class="table-state"><InboxIcon :size="48" style="opacity:0.25;color:var(--text-secondary)" /><p>Sin notificaciones enviadas.</p></div>
      <div v-else class="tw">
        <table class="data-table">
          <thead><tr><th>Título</th><th>Tipo</th><th>Enviado por</th><th>Fecha</th></tr></thead>
          <tbody>
            <tr v-for="h in history" :key="h.id" class="table-row">
              <td class="fw">{{ h.titulo }}</td>
              <td><span class="type-badge">{{ h.tipo || h.type }}</span></td>
              <td class="sm-text">{{ h.admin?.nombre || h.sender?.nombre || 'Sistema' }}</td>
              <td class="sm-text nowrap">{{ fdt(h.created_at) }}</td>
            </tr>
          </tbody>
        </table>
        <div v-if="pagH.last_page>1" class="pagination">
          <button class="page-btn" :disabled="pagH.current_page<=1" @click="goH(pagH.current_page-1)">←</button>
          <span class="page-info">{{ pagH.current_page }} / {{ pagH.last_page }}</span>
          <button class="page-btn" :disabled="pagH.current_page>=pagH.last_page" @click="goH(pagH.current_page+1)">→</button>
        </div>
      </div>
    </div>

    <!-- PREFERENCIAS -->
    <div v-if="tab==='prefs'" class="form-card">
      <h3 class="card-title">Preferencias de Notificaciones</h3>
      <p class="sm-text" style="margin-bottom:1.5rem">Configura qué notificaciones del sistema quieres recibir.</p>
      <div v-if="loadingP" class="table-state"><div class="spinner"></div></div>
      <div v-else class="prefs-list">
        <label class="pref-item" v-for="(val, key) in prefs" :key="key">
          <input type="checkbox" v-model="prefs[key]" />
          <span>{{ prefLabel(key) }}</span>
        </label>
        <div v-if="prefMsg" class="msg-banner" :class="prefMsg.type" style="margin-top:1rem">{{ prefMsg.text }}</div>
        <div class="form-actions" style="margin-top:1.25rem">
          <button @click="savePrefs" class="bp" :disabled="savingP">{{ savingP ? 'Guardando...' : 'Guardar Preferencias' }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Megaphone, Mail, Settings, ScrollText, InboxIcon, Send, Save } from 'lucide-vue-next'
import { sendMassNotification, getMassNotificationHistory, getNotificationPreferences, updateNotificationPreferences } from '@/services/admin'

const tab = ref('send')

// ENVIAR
const form = ref({ titulo: '', mensaje: '', tipo: 'general', destinatarios: 'todos', carrera_id: '', direccion_id: '', user_id: '' })
const sending = ref(false)
const sendMsg = ref(null)

const sendNotification = async () => {
  sendMsg.value = null
  if (!form.value.titulo || !form.value.mensaje) { sendMsg.value = { type: 'error', text: 'Título y mensaje son obligatorios.' }; return }
  sending.value = true
  try {
    await sendMassNotification(form.value)
    sendMsg.value = { type: 'success', text: 'Notificación enviada exitosamente.' }
    resetForm()
  } catch (e) {
    sendMsg.value = { type: 'error', text: e.response?.data?.message || 'Error al enviar' }
  } finally { sending.value = false }
}
const resetForm = () => {
  form.value = { titulo: '', mensaje: '', tipo: 'general', destinatarios: 'todos', carrera_id: '', direccion_id: '', user_id: '' }
}

// HISTORIAL
const history = ref([])
const loadingH = ref(false)
const pagH = ref({ current_page: 1, last_page: 1 })
const pageH = ref(1)

const loadHistory = async () => {
  loadingH.value = true
  try {
    const res = await getMassNotificationHistory({ page: pageH.value })
    const d = res.data || res
    history.value = d.data || d
    if (d.last_page) pagH.value = { current_page: d.current_page, last_page: d.last_page }
  } catch { }
  finally { loadingH.value = false }
}
const goH = (p) => { pageH.value = p; loadHistory() }

// PREFERENCIAS
const prefs = ref({})
const loadingP = ref(false)
const savingP = ref(false)
const prefMsg = ref(null)

const loadPrefs = async () => {
  loadingP.value = true
  try {
    const res = await getNotificationPreferences()
    const d = res.data || res
    // Convertir valores a booleanos
    if (d && typeof d === 'object') {
      Object.keys(d).forEach(k => { prefs.value[k] = Boolean(d[k]) })
    }
  } catch { }
  finally { loadingP.value = false }
}
const savePrefs = async () => {
  savingP.value = true; prefMsg.value = null
  try {
    await updateNotificationPreferences(prefs.value)
    prefMsg.value = { type: 'success', text: 'Preferencias actualizadas.' }
  } catch { prefMsg.value = { type: 'error', text: 'Error al guardar.' } }
  finally { savingP.value = false }
}
const prefLabel = (key) => {
  const labels = {
    email_on_report: 'Recibir email cuando hay un nuevo reporte',
    email_on_error: 'Recibir email en errores críticos del sistema',
    email_on_new_user: 'Recibir email cuando se registra un nuevo usuario',
    notify_sanctions: 'Notificarme de nuevas sanciones aplicadas',
    notify_maintenance: 'Notificarme del estado del modo mantenimiento',
  }
  return labels[key] || key.replace(/_/g, ' ')
}
const fdt = (d) => d ? new Date(d).toLocaleString('es-MX', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'
onMounted(() => {})
</script>

<style scoped>
.admin-notifications{padding:1.5rem}
.page-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem}
.title-icon{display:inline-block;vertical-align:middle;margin-right:0.4rem;color:var(--primary-color)}
.page-title{font-size:1.8rem;font-weight:800;color:var(--text-main);margin:0}
.page-subtitle{color:var(--text-secondary);margin:0.25rem 0 0;font-size:0.9rem}
.tab-bar{display:flex;gap:0.5rem;margin-bottom:1.5rem;flex-wrap:wrap}
.tab-btn{padding:0.5rem 1.25rem;border:1px solid var(--border-color);border-radius:8px;background:var(--bg-card);color:var(--text-secondary);font-weight:600;cursor:pointer;transition:all 0.2s}
.tab-btn.active{background:var(--primary-color);color:white;border-color:var(--primary-color)}
.form-card,.table-card{background:var(--bg-card);border:1px solid var(--border-color);border-radius:16px;padding:1.5rem;box-shadow:0 2px 8px rgba(0,0,0,.06)}
.card-title{margin:0 0 1.25rem;font-size:1.1rem;color:var(--text-main)}
.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1.25rem}
.full{grid-column:1/-1}
.fg{display:flex;flex-direction:column;gap:0.35rem}
.fg label{font-size:0.82rem;font-weight:600;color:var(--text-secondary)}
.fi{padding:0.6rem 0.9rem;border:1px solid var(--border-color);border-radius:8px;background:var(--bg-layout);color:var(--text-main);font-size:0.9rem}
.fi:focus{outline:none;border-color:var(--primary-color)}
.ta{resize:vertical;min-height:110px}
.msg-banner{padding:0.75rem 1rem;border-radius:8px;font-size:0.9rem}
.msg-banner.success{background:rgba(39,174,96,0.1);color:#27ae60}
.msg-banner.error{background:rgba(231,76,60,0.1);color:#e74c3c}
.form-actions{display:flex;justify-content:flex-end;gap:0.75rem;margin-top:1rem}
.bp{padding:0.6rem 1.5rem;border:none;border-radius:8px;font-weight:600;cursor:pointer;background:var(--primary-color);color:white}
.bp:disabled{opacity:0.6;cursor:not-allowed}
.bs{padding:0.6rem 1.5rem;border:1px solid var(--border-color);border-radius:8px;font-weight:600;cursor:pointer;background:var(--bg-layout);color:var(--text-main)}
.tw{overflow-x:auto}
.table-state{display:flex;flex-direction:column;align-items:center;padding:4rem;gap:1rem;color:var(--text-secondary)}
.spinner{width:40px;height:40px;border:3px solid var(--border-color);border-top-color:var(--primary-color);border-radius:50%;animation:spin .8s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.data-table{width:100%;border-collapse:collapse;min-width:550px}
.data-table th{padding:0.9rem 1rem;text-align:left;background:var(--bg-layout);font-size:0.78rem;font-weight:700;color:var(--text-secondary);text-transform:uppercase;border-bottom:2px solid var(--border-color)}
.data-table td{padding:0.85rem 1rem;border-bottom:1px solid var(--border-color);color:var(--text-main);font-size:0.88rem;vertical-align:middle}
.table-row:hover{background:var(--hover-bg)}
.fw{font-weight:600}
.sm-text{color:var(--text-secondary);font-size:0.83rem}
.nowrap{white-space:nowrap}
.type-badge{background:var(--bg-layout);padding:0.2rem 0.65rem;border-radius:6px;font-size:0.8rem}
.pagination{display:flex;align-items:center;justify-content:space-between;padding:1rem 1.5rem;border-top:1px solid var(--border-color)}
.page-btn{padding:0.5rem 1rem;border:1px solid var(--border-color);border-radius:8px;background:var(--bg-card);color:var(--text-main);font-weight:600;cursor:pointer}
.page-btn:hover:not(:disabled){background:var(--primary-color);color:white;border-color:var(--primary-color)}
.page-btn:disabled{opacity:0.4;cursor:not-allowed}
.page-info{color:var(--text-secondary);font-size:0.9rem}
.prefs-list{display:flex;flex-direction:column;gap:1rem}
.pref-item{display:flex;align-items:center;gap:0.75rem;cursor:pointer;font-size:0.95rem;color:var(--text-main)}
.pref-item input[type="checkbox"]{width:18px;height:18px;cursor:pointer;accent-color:var(--primary-color)}
@media(max-width:768px){.form-grid{grid-template-columns:1fr}.tab-bar{flex-wrap:wrap}}
</style>



