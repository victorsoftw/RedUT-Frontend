<template>
  <div class="admin-security">
    <div class="page-header">
      <div><h1 class="page-title"><Lock :size="22" class="title-icon" /> Seguridad y Logs del Sistema</h1><p class="page-subtitle">RF-333 a RF-338, RF-367 — Logs, IPs bloqueadas, intentos fallidos</p></div>
    </div>

    <div class="tab-bar">
      <button :class="['tab-btn',{active:tab==='errors'}]" @click="switchTab('errors')"><AlertTriangle :size="14" style="vertical-align:middle;margin-right:0.3rem" />Logs de Errores</button>
      <button :class="['tab-btn',{active:tab==='security'}]" @click="switchTab('security')"><Shield :size="14" style="vertical-align:middle;margin-right:0.3rem" />Logs Seguridad</button>
      <button :class="['tab-btn',{active:tab==='failed'}]" @click="switchTab('failed')"><KeyRound :size="14" style="vertical-align:middle;margin-right:0.3rem" />Intentos Fallidos</button>
      <button :class="['tab-btn',{active:tab==='ips'}]" @click="switchTab('ips')"><Ban :size="14" style="vertical-align:middle;margin-right:0.3rem" />IPs Bloqueadas</button>
    </div>

    <!-- Filtros comunes -->
    <div v-if="tab !== 'ips'" class="filters-bar">
      <input v-model="search" @input="debouncedLoad" placeholder="Buscar..." class="search-input" />
      <input v-model="dateFrom" type="date" class="date-input" @change="load" />
      <input v-model="dateTo" type="date" class="date-input" @change="load" />
      <button v-if="tab==='errors'" @click="doCleanLogs" class="btn-danger-sm" :disabled="cleaning">{{ cleaning?'Limpiando...':'Limpiar Logs Antiguos' }}</button>
    </div>

    <!-- TABLA GENÉRICA -->
    <div v-if="tab !== 'ips'" class="table-card">
      <div v-if="loading" class="table-state"><div class="spinner"></div></div>
      <div v-else-if="!logs.length" class="table-state"><Inbox :size="48" style="opacity:0.2;color:var(--text-secondary)" /><p>Sin registros.</p></div>
      <div v-else class="tw">
        <!-- Errores -->
        <table v-if="tab==='errors'" class="data-table">
          <thead><tr><th>Nivel</th><th>Mensaje</th><th>Fecha</th></tr></thead>
          <tbody>
            <tr v-for="l in logs" :key="l.id || l.line" class="table-row">
              <td><span class="lv-badge" :class="'lv-'+l.level">{{ l.level }}</span></td>
              <td class="sm-text" style="max-width:500px;word-break:break-word">{{ l.message }}</td>
              <td class="sm-text nowrap">{{ fdt(l.date || l.created_at) }}</td>
            </tr>
          </tbody>
        </table>
        <!-- Seguridad -->
        <table v-if="tab==='security'" class="data-table">
          <thead><tr><th>Admin</th><th>Acción</th><th>IP</th><th>Fecha</th></tr></thead>
          <tbody>
            <tr v-for="l in logs" :key="l.id" class="table-row">
              <td>{{ l.user?.nombre || l.causer?.nombre || '—' }}</td>
              <td><span class="ab-badge">{{ l.action || l.description }}</span></td>
              <td class="mono-text">{{ l.ip_address || '—' }}</td>
              <td class="sm-text nowrap">{{ fdt(l.created_at) }}</td>
            </tr>
          </tbody>
        </table>
        <!-- Intentos fallidos -->
        <table v-if="tab==='failed'" class="data-table">
          <thead><tr><th>IP</th><th>Email</th><th>User Agent</th><th>Fecha</th></tr></thead>
          <tbody>
            <tr v-for="l in logs" :key="l.id" class="table-row">
              <td class="mono-text text-danger">{{ l.ip_address }}</td>
              <td class="sm-text">{{ l.email }}</td>
              <td class="sm-text" style="max-width:250px;word-break:break-word">{{ (l.user_agent||'').slice(0,80) }}</td>
              <td class="sm-text nowrap">{{ fdt(l.created_at) }}</td>
            </tr>
          </tbody>
        </table>
        <div v-if="pagination.last_page>1" class="pagination">
          <button class="page-btn" :disabled="pagination.current_page<=1" @click="goPage(pagination.current_page-1)">←</button>
          <span class="page-info">{{ pagination.current_page }} / {{ pagination.last_page }}</span>
          <button class="page-btn" :disabled="pagination.current_page>=pagination.last_page" @click="goPage(pagination.current_page+1)">→</button>
        </div>
      </div>
    </div>

    <!-- TAB: IPs BLOQUEADAS -->
    <div v-if="tab==='ips'">
      <div class="filters-bar">
        <input v-model="ipSearch" @input="debouncedLoadIps" placeholder="Buscar IP o motivo..." class="search-input" />
        <button @click="showBlockModal=true" class="btn-primary"><Plus :size="14" style="vertical-align:middle;margin-right:0.3rem" />Bloquear IP</button>
        <button @click="doCleanupExpired" class="btn-outline" :disabled="cleaningExp">{{ cleaningExp?'Limpiando...':'Limpiar Expirados' }}</button>
      </div>
      <div class="table-card">
        <div v-if="loadingIps" class="table-state"><div class="spinner"></div></div>
        <div v-else-if="!ips.length" class="table-state"><CheckCircle :size="48" style="opacity:0.2;color:#27ae60" /><p>Sin IPs bloqueadas.</p></div>
        <div v-else class="tw">
          <table class="data-table">
            <thead><tr><th>IP</th><th>Motivo</th><th>Origen</th><th>Bloqueada por</th><th>Expira</th><th>Acciones</th></tr></thead>
            <tbody>
              <tr v-for="ip in ips" :key="ip.id" class="table-row">
                <td class="mono-text fw">{{ ip.ip_address }}</td>
                <td class="sm-text">{{ ip.reason || '—' }}</td>
                <td><span class="ab-badge">{{ ip.origen || 'manual' }}</span></td>
                <td class="sm-text">{{ ip.blocker?.nombre || 'Auto' }}</td>
                <td class="sm-text" :class="{ 'text-danger': isExp(ip.expires_at) }">{{ ip.expires_at ? fdt(ip.expires_at) : 'Permanente' }}</td>
                <td>
                  <button @click="openIpAttempts(ip.ip_address)" class="ab-btn" title="Ver intentos"><Search :size="13" /></button>
                  <button @click="doUnblock(ip.id)" class="ab-btn" title="Desbloquear"><CheckCircle :size="13" /></button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- MODAL BLOQUEAR IP -->
    <div v-if="showBlockModal" class="mo" @click.self="showBlockModal=false">
      <div class="mc">
        <div class="mh"><h3><Ban :size="16" style="vertical-align:middle;margin-right:0.4rem" />Bloquear IP</h3><button @click="showBlockModal=false" class="mx"><X :size="16" /></button></div>
        <div class="mb">
          <div class="fg"><label>Dirección IP *</label><input v-model="blockForm.ip_address" type="text" placeholder="Ej: 192.168.1.100" class="fi" /></div>
          <div class="fg"><label>Motivo</label><input v-model="blockForm.reason" type="text" placeholder="Actividad sospechosa" class="fi" /></div>
          <div class="fg"><label>Expira (vacío = permanente)</label><input v-model="blockForm.expires_at" type="datetime-local" class="fi" /></div>
          <div v-if="blockErr" class="ferr"><AlertTriangle :size="14" style="vertical-align:middle;margin-right:0.35rem" />{{ blockErr }}</div>
        </div>
        <div class="mf"><button @click="showBlockModal=false" class="bs">Cancelar</button><button @click="submitBlock" class="bd" :disabled="blocking">{{ blocking?'Bloqueando...':'Bloquear' }}</button></div>
      </div>
    </div>

    <!-- MODAL INTENTOS DESDE IP -->
    <div v-if="showAttemptsModal" class="mo" @click.self="showAttemptsModal=false">
      <div class="mc mc-lg">
        <div class="mh"><h3><Search :size="16" style="vertical-align:middle;margin-right:0.4rem" />Intentos desde {{ selectedIp }}</h3><button @click="showAttemptsModal=false" class="mx"><X :size="16" /></button></div>
        <div class="mb">
          <div v-if="loadingAttempts" class="table-state"><div class="spinner"></div></div>
          <div v-else-if="!ipAttempts.length" class="table-state"><p>Sin intentos registrados.</p></div>
          <ul v-else class="alist">
            <li v-for="a in ipAttempts" :key="a.id">
              <strong>{{ a.email }}</strong> — {{ fdt(a.created_at) }} — {{ (a.user_agent||'').slice(0,60) }}
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Lock, AlertTriangle, Shield, KeyRound, Ban, Trash2, Inbox, Plus, Eraser, Search, CheckCircle, X } from 'lucide-vue-next'
import { getErrorLogs, getSuperAdminSecurityLogs, getFailedLogins, cleanOldLogs, getBlockedIps, blockIp, unblockIp, getIpAttempts, cleanupExpiredBlocks } from '@/services/admin'

const tab = ref('errors')
const logs = ref([])
const loading = ref(true)
const search = ref('')
const dateFrom = ref('')
const dateTo = ref('')
const currentPage = ref(1)
const pagination = ref({ current_page: 1, last_page: 1, total: 0 })
const cleaning = ref(false)

// IPs
const ips = ref([])
const loadingIps = ref(false)
const ipSearch = ref('')
const showBlockModal = ref(false)
const blocking = ref(false)
const blockErr = ref('')
const blockForm = ref({ ip_address: '', reason: '', expires_at: '' })
const cleaningExp = ref(false)

// Intentos desde IP
const showAttemptsModal = ref(false)
const selectedIp = ref('')
const ipAttempts = ref([])
const loadingAttempts = ref(false)

let st = null, stIp = null
const debouncedLoad = () => { clearTimeout(st); st = setTimeout(() => { currentPage.value = 1; load() }, 400) }
const debouncedLoadIps = () => { clearTimeout(stIp); stIp = setTimeout(loadIps, 400) }
const goPage = (p) => { currentPage.value = p; load() }

const switchTab = (t) => { tab.value = t; if (t === 'ips') { loadIps() } else { currentPage.value = 1; load() } }

const load = async () => {
  loading.value = true
  try {
    const p = { page: currentPage.value }
    if (search.value) p.search = search.value
    if (dateFrom.value) p.from = dateFrom.value
    if (dateTo.value) p.to = dateTo.value
    let res
    if (tab.value === 'errors') res = await getErrorLogs(p)
    else if (tab.value === 'security') res = await getSuperAdminSecurityLogs(p)
    else res = await getFailedLogins(p)
    const d = res.data || res
    logs.value = d.data || d
    if (d.last_page) pagination.value = { current_page: d.current_page, last_page: d.last_page, total: d.total }
  } catch { logs.value = [] }
  finally { loading.value = false }
}

const doCleanLogs = async () => {
  if (!confirm('¿Eliminar logs antiguos? Esta acción no se puede deshacer.')) return
  cleaning.value = true
  try { await cleanOldLogs(); await load(); alert('Logs limpiados correctamente') } catch { alert('Error al limpiar') }
  finally { cleaning.value = false }
}

const loadIps = async () => {
  loadingIps.value = true
  try {
    const p = {}; if (ipSearch.value) p.search = ipSearch.value
    const r = await getBlockedIps(p); ips.value = r.data?.data || r.data || r
  } catch { }
  finally { loadingIps.value = false }
}

const submitBlock = async () => {
  blockErr.value = ''; blocking.value = true
  if (!blockForm.value.ip_address) { blockErr.value = 'La IP es obligatoria'; blocking.value = false; return }
  try {
    await blockIp(blockForm.value)
    showBlockModal.value = false; blockForm.value = { ip_address: '', reason: '', expires_at: '' }; await loadIps()
  } catch (e) { blockErr.value = e.response?.data?.message || 'Error al bloquear' }
  finally { blocking.value = false }
}

const doUnblock = async (id) => {
  if (!confirm('¿Desbloquear esta IP?')) return
  try { await unblockIp(id); await loadIps() } catch { alert('Error al desbloquear') }
}

const doCleanupExpired = async () => {
  cleaningExp.value = true
  try { await cleanupExpiredBlocks(); await loadIps() } catch { }
  finally { cleaningExp.value = false }
}

const openIpAttempts = async (ip) => {
  selectedIp.value = ip; ipAttempts.value = []; showAttemptsModal.value = true; loadingAttempts.value = true
  try { const r = await getIpAttempts(ip); ipAttempts.value = r.data || r } catch { }
  finally { loadingAttempts.value = false }
}

const isExp = (d) => d && new Date(d) < new Date()
const fdt = (d) => d ? new Date(d).toLocaleString('es-MX', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'
onMounted(load)
</script>

<style scoped>
.admin-security{padding:1.5rem}
.title-icon{display:inline-block;vertical-align:middle;margin-right:0.4rem;color:var(--primary-color)}
.page-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem}
.page-title{font-size:1.8rem;font-weight:800;color:var(--text-main);margin:0}
.page-subtitle{color:var(--text-secondary);margin:0.25rem 0 0;font-size:0.9rem}
.tab-bar{display:flex;gap:0.5rem;margin-bottom:1rem;flex-wrap:wrap}
.tab-btn{padding:0.5rem 1.25rem;border:1px solid var(--border-color);border-radius:8px;background:var(--bg-card);color:var(--text-secondary);font-weight:600;cursor:pointer;transition:all 0.2s}
.tab-btn.active{background:var(--primary-color);color:white;border-color:var(--primary-color)}
.filters-bar{display:flex;gap:0.75rem;margin-bottom:1rem;flex-wrap:wrap;align-items:center}
.search-input{flex:1;min-width:200px;padding:0.6rem 0.9rem;border:1px solid var(--border-color);border-radius:8px;background:var(--bg-card);color:var(--text-main)}
.search-input:focus{outline:none;border-color:var(--primary-color)}
.date-input{padding:0.6rem 0.75rem;border:1px solid var(--border-color);border-radius:8px;background:var(--bg-card);color:var(--text-main);font-size:0.85rem}
.btn-primary{padding:0.6rem 1.25rem;background:var(--primary-color);color:white;border:none;border-radius:8px;font-weight:600;cursor:pointer;white-space:nowrap}
.btn-outline{padding:0.6rem 1.25rem;background:var(--bg-card);color:var(--text-main);border:1px solid var(--border-color);border-radius:8px;font-weight:600;cursor:pointer;white-space:nowrap}
.btn-danger-sm{padding:0.55rem 1rem;background:#e74c3c;color:white;border:none;border-radius:8px;font-weight:600;cursor:pointer;white-space:nowrap;font-size:0.85rem}
.btn-danger-sm:disabled{opacity:0.6;cursor:not-allowed}
.table-card{background:var(--bg-card);border:1px solid var(--border-color);border-radius:16px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.06)}
.tw{overflow-x:auto}
.table-state{display:flex;flex-direction:column;align-items:center;padding:4rem;gap:1rem;color:var(--text-secondary)}
.spinner{width:40px;height:40px;border:3px solid var(--border-color);border-top-color:var(--primary-color);border-radius:50%;animation:spin .8s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.data-table{width:100%;border-collapse:collapse;min-width:600px}
.data-table th{padding:0.9rem 1rem;text-align:left;background:var(--bg-layout);font-size:0.78rem;font-weight:700;color:var(--text-secondary);text-transform:uppercase;border-bottom:2px solid var(--border-color)}
.data-table td{padding:0.85rem 1rem;border-bottom:1px solid var(--border-color);color:var(--text-main);font-size:0.88rem;vertical-align:middle}
.table-row:hover{background:var(--hover-bg)}
.sm-text{color:var(--text-secondary);font-size:0.83rem}
.mono-text{font-family:monospace;font-size:0.83rem}
.nowrap{white-space:nowrap}
.fw{font-weight:700}
.text-danger{color:#e74c3c}
.lv-badge{padding:0.2rem 0.65rem;border-radius:6px;font-size:0.78rem;font-weight:700;text-transform:uppercase}
.lv-error{background:rgba(231,76,60,.15);color:#e74c3c}
.lv-warning{background:rgba(243,156,18,.15);color:#f39c12}
.lv-info{background:rgba(52,152,219,.15);color:#3498db}
.lv-critical{background:rgba(155,89,182,.15);color:#9b59b6}
.lv-debug{background:var(--bg-layout);color:var(--text-secondary)}
.ab-badge{background:var(--bg-layout);padding:0.2rem 0.6rem;border-radius:6px;font-size:0.8rem}
.ab-btn{width:30px;height:30px;border:none;border-radius:8px;cursor:pointer;background:var(--bg-layout);font-size:0.85rem;display:inline-flex;align-items:center;justify-content:center;margin-left:0.25rem}
.ab-btn:hover{transform:scale(1.1)}
.pagination{display:flex;align-items:center;justify-content:space-between;padding:1rem 1.5rem;border-top:1px solid var(--border-color)}
.page-btn{padding:0.5rem 1rem;border:1px solid var(--border-color);border-radius:8px;background:var(--bg-card);color:var(--text-main);font-weight:600;cursor:pointer}
.page-btn:hover:not(:disabled){background:var(--primary-color);color:white;border-color:var(--primary-color)}
.page-btn:disabled{opacity:0.4;cursor:not-allowed}
.page-info{color:var(--text-secondary);font-size:0.9rem}
.mo{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:2000;display:flex;align-items:center;justify-content:center;padding:1rem}
.mc{background:var(--bg-card);border:1px solid var(--border-color);border-radius:16px;width:100%;max-width:480px;box-shadow:0 20px 60px rgba(0,0,0,.3)}
.mc-lg{max-width:660px}
.mh{display:flex;align-items:center;justify-content:space-between;padding:1.25rem 1.5rem;border-bottom:1px solid var(--border-color)}
.mh h3{margin:0;font-size:1.1rem;color:var(--text-main)}
.mx{background:none;border:none;font-size:1.2rem;cursor:pointer;color:var(--text-secondary)}
.mb{padding:1.5rem;display:flex;flex-direction:column;gap:0.75rem}
.mf{display:flex;gap:0.75rem;justify-content:flex-end;padding:1rem 1.5rem;border-top:1px solid var(--border-color)}
.fg{display:flex;flex-direction:column;gap:0.35rem}
.fg label{font-size:0.82rem;font-weight:600;color:var(--text-secondary)}
.fi{padding:0.6rem 0.9rem;border:1px solid var(--border-color);border-radius:8px;background:var(--bg-layout);color:var(--text-main);font-size:0.9rem}
.fi:focus{outline:none;border-color:var(--primary-color)}
.ferr{padding:0.75rem;background:rgba(231,76,60,.1);color:#e74c3c;border-radius:8px;font-size:0.9rem}
.bd{padding:0.55rem 1.25rem;border:none;border-radius:8px;font-weight:600;cursor:pointer;background:#e74c3c;color:white}
.bd:disabled{opacity:0.6;cursor:not-allowed}
.bs{padding:0.55rem 1.25rem;border:1px solid var(--border-color);border-radius:8px;font-weight:600;cursor:pointer;background:var(--bg-layout);color:var(--text-main)}
.alist{list-style:none;padding:0;margin:0;max-height:300px;overflow-y:auto}
.alist li{padding:0.5rem 0;border-bottom:1px solid var(--border-color);font-size:0.85rem;color:var(--text-main)}
</style>



