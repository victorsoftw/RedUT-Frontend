<template>
  <div class="admin-admins">
    <div class="page-header">
      <div><h1 class="page-title">⚙️ Gestión de Administradores</h1><p class="page-subtitle">RF-317 a RF-327 — Solo Superadmin</p></div>
      <button @click="openCreate" class="btn-primary">➕ Nuevo Admin</button>
    </div>
    <div class="tab-bar">
      <button :class="['tab-btn',{active:tab==='list'}]" @click="tab='list'">📋 Lista</button>
      <button :class="['tab-btn',{active:tab==='sessions'}]" @click="tab='sessions';loadAllSessions()">💻 Todas las Sesiones</button>
      <button :class="['tab-btn',{active:tab==='activity'}]" @click="tab='activity';loadAllActivity()">📜 Log Global</button>
    </div>

    <!-- Lista -->
    <div v-if="tab==='list'">
      <div class="filters-bar">
        <div class="search-wrap">
          <input v-model="search" @input="debouncedLoad" placeholder="Buscar administrador..." class="search-input" />
          <button v-if="search" @click="()=>{search='';load()}" class="clear-btn">✕</button>
        </div>
        <select v-model="filterStatus" @change="load" class="filter-select">
          <option value="">Todos</option><option value="activo">Activo</option><option value="inactivo">Inactivo</option>
        </select>
      </div>
      <div class="table-card">
        <div v-if="loading" class="table-state"><div class="spinner"></div></div>
        <div v-else-if="error" class="table-state"><p>⚠️ {{ error }}</p><button @click="load" class="btn-retry">Reintentar</button></div>
        <div v-else-if="!admins.length" class="table-state"><span style="font-size:3rem">⚙️</span><p>Sin administradores.</p></div>
        <div v-else class="tw">
          <table class="data-table">
            <thead><tr><th>Administrador</th><th>Rol</th><th>Email</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              <tr v-for="a in admins" :key="a.id" class="table-row">
                <td><div class="user-cell"><img :src="av(a)" class="user-thumb"/><div><p class="un">{{ a.nombre }} {{ a.apellidos }}</p><p class="us">@{{ a.username }}</p></div></div></td>
                <td><span class="role-badge" :class="'r-'+a.rol_id">{{ a.rol_id===1?'Superadmin':'Admin' }}</span></td>
                <td class="sm-text">{{ a.email }}</td>
                <td><span class="sp" :class="'s-'+a.estado">{{ a.estado }}</span></td>
                <td>
                  <div v-if="a.id !== currentUser.id" class="ab">
                    <button @click="openDetail(a)" class="ab-btn" title="Stats">📊</button>
                    <button @click="openEdit(a)" class="ab-btn" title="Editar">✏️</button>
                    <button @click="doToggle(a)" class="ab-btn" :title="a.estado==='activo'?'Desactivar':'Reactivar'">{{ a.estado==='activo'?'🔴':'🟢' }}</button>
                    <button @click="openPw(a)" class="ab-btn" title="Contraseña">🔑</button>
                    <button @click="doRevoke(a.id)" class="ab-btn" title="Cerrar sesión">🚫</button>
                  </div>
                  <span v-else class="you-tag">Tú</span>
                </td>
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
    </div>

    <!-- Todas las sesiones -->
    <div v-if="tab==='sessions'" class="table-card">
      <div v-if="loadingSess" class="table-state"><div class="spinner"></div></div>
      <div v-else-if="!allSessions.length" class="table-state"><p>Sin sesiones activas.</p></div>
      <div v-else class="tw">
        <table class="data-table">
          <thead><tr><th>Admin</th><th>IP</th><th>Dispositivo</th><th>Última actividad</th></tr></thead>
          <tbody>
            <tr v-for="s in allSessions" :key="s.id" class="table-row">
              <td>{{ s.user?.nombre || '—' }}</td>
              <td class="mono-text">{{ s.ip_address }}</td>
              <td class="sm-text">{{ (s.user_agent||'').slice(0,60) }}</td>
              <td class="sm-text">{{ fdt(s.last_activity || s.updated_at) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Log global -->
    <div v-if="tab==='activity'" class="table-card">
      <div v-if="loadingAct" class="table-state"><div class="spinner"></div></div>
      <div v-else-if="!allActivity.length" class="table-state"><p>Sin actividad registrada.</p></div>
      <div v-else class="tw">
        <table class="data-table">
          <thead><tr><th>Admin</th><th>Acción</th><th>Fecha</th></tr></thead>
          <tbody>
            <tr v-for="l in allActivity" :key="l.id" class="table-row">
              <td>{{ l.user?.nombre || '—' }}</td>
              <td><span class="ab-badge">{{ l.action || l.description }}</span></td>
              <td class="sm-text">{{ fdt(l.created_at) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- MODAL CREAR/EDITAR -->
    <div v-if="showModal" class="mo" @click.self="showModal=false">
      <div class="mc">
        <div class="mh"><h3>{{ editingId?'Editar':'Nuevo' }} Administrador</h3><button @click="showModal=false" class="mx">✕</button></div>
        <div class="mb">
          <div class="fg"><label>Nombre *</label><input v-model="form.nombre" class="fi"/></div>
          <div class="fg"><label>Apellidos *</label><input v-model="form.apellidos" class="fi"/></div>
          <div class="fg"><label>Username *</label><input v-model="form.username" class="fi" placeholder="ej. admin3"/></div>
          <div class="fg"><label>Email *</label><input v-model="form.email" type="email" class="fi"/></div>
          <div v-if="!editingId" class="fg"><label>Contraseña * (mín. 8)</label><input v-model="form.password" type="password" class="fi" placeholder="Mínimo 8 caracteres"/></div>
          <div v-if="!editingId" class="fg"><label>Confirmar contraseña *</label><input v-model="form.password_confirmation" type="password" class="fi" placeholder="Repite la contraseña"/></div>
          <div v-if="formErr" class="ferr">⚠️ {{ formErr }}</div>
        </div>
        <div class="mf"><button @click="showModal=false" class="bs">Cancelar</button><button @click="save" class="bp" :disabled="saving">{{ saving?'Guardando...':'Guardar' }}</button></div>
      </div>
    </div>

    <!-- MODAL STATS -->
    <div v-if="showDetail && detailData" class="mo" @click.self="showDetail=false">
      <div class="mc mc-lg">
        <div class="mh"><h3>📊 {{ detailData.user?.nombre }}</h3><button @click="showDetail=false" class="mx">✕</button></div>
        <div class="mb">
          <div class="stats-grid">
            <div class="stat-box" v-for="(v,k) in (detailData.stats||{})" :key="k"><p class="sv">{{ v }}</p><p class="sk">{{ k }}</p></div>
          </div>
          <h4 style="margin:1rem 0 0.5rem;color:var(--text-secondary);font-size:0.85rem;text-transform:uppercase">Log de actividad</h4>
          <ul class="alist">
            <li v-for="l in (detailData.logs||[]).slice(0,20)" :key="l.id"><strong>{{ l.action||l.description }}</strong> — {{ fdt(l.created_at) }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- MODAL CAMBIAR PW -->
    <div v-if="showPw" class="mo" @click.self="showPw=false">
      <div class="mc">
        <div class="mh"><h3>🔑 Contraseña — {{ pwTarget?.nombre }}</h3><button @click="showPw=false" class="mx">✕</button></div>
        <div class="mb">
          <div class="fg"><label>Nueva contraseña</label><input v-model="pwForm.password" type="password" class="fi"/></div>
          <div class="fg"><label>Confirmar</label><input v-model="pwForm.password_confirmation" type="password" class="fi"/></div>
          <div v-if="pwErr" class="ferr">⚠️ {{ pwErr }}</div>
        </div>
        <div class="mf"><button @click="showPw=false" class="bs">Cancelar</button><button @click="submitPw" class="bp" :disabled="saving">Guardar</button></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getAdmins, createAdmin, updateAdmin, toggleAdminStatus, changeAdminPassword, getAllAdminSessions, revokeAdminSession, getAdminStats, getAdminActivityLog, getAllAdminActivityLogs } from '@/services/admin'

const admins = ref([])
const loading = ref(true)
const error = ref(null)
const search = ref('')
const filterStatus = ref('')
const currentPage = ref(1)
const pagination = ref({ current_page: 1, last_page: 1, total: 0 })
const tab = ref('list')
const currentUser = ref(JSON.parse(localStorage.getItem('user') || '{}'))
const showModal = ref(false)
const editingId = ref(null)
const saving = ref(false)
const formErr = ref('')
const form = ref({ nombre: '', apellidos: '', username: '', email: '', password: '', password_confirmation: '' })
const showDetail = ref(false)
const detailData = ref(null)
const showPw = ref(false)
const pwTarget = ref(null)
const pwErr = ref('')
const pwForm = ref({ password: '', password_confirmation: '' })
const allSessions = ref([])
const loadingSess = ref(false)
const allActivity = ref([])
const loadingAct = ref(false)

let st = null
const debouncedLoad = () => { clearTimeout(st); st = setTimeout(() => { currentPage.value = 1; load() }, 400) }
const goPage = (p) => { currentPage.value = p; load() }

const load = async () => {
  loading.value = true; error.value = null
  try {
    const p = { page: currentPage.value }
    if (search.value) p.search = search.value
    if (filterStatus.value) p.estado = filterStatus.value
    const res = await getAdmins(p)
    const d = res.data || res
    admins.value = d.data || d
    if (d.last_page) pagination.value = { current_page: d.current_page, last_page: d.last_page, total: d.total }
  } catch (e) { error.value = e.response?.data?.message || 'Error al cargar' }
  finally { loading.value = false }
}
const loadAllSessions = async () => {
  loadingSess.value = true
  try { const r = await getAllAdminSessions(); allSessions.value = r.data || r } catch { }
  finally { loadingSess.value = false }
}
const loadAllActivity = async () => {
  loadingAct.value = true
  try { const r = await getAllAdminActivityLogs(); allActivity.value = r.data || r } catch { }
  finally { loadingAct.value = false }
}
const openCreate = () => {
  editingId.value = null; formErr.value = ''
  form.value = { nombre: '', apellidos: '', username: '', email: '', password: '', password_confirmation: '' }
  showModal.value = true
}
const openEdit = (a) => {
  editingId.value = a.id; formErr.value = ''
  form.value = { nombre: a.nombre, apellidos: a.apellidos, username: a.username, email: a.email }
  showModal.value = true
}
const save = async () => {
  formErr.value = ''; saving.value = true
  // Validación client-side para nuevo admin
  if (!editingId.value) {
    if (!form.value.password) { formErr.value = 'La contraseña es obligatoria'; saving.value = false; return }
    if (form.value.password !== form.value.password_confirmation) { formErr.value = 'Las contraseñas no coinciden'; saving.value = false; return }
  }
  try {
    editingId.value ? await updateAdmin(editingId.value, form.value) : await createAdmin(form.value)
    showModal.value = false; await load()
  } catch (e) {
    // Mostrar errores de validación del backend
    const errors = e.response?.data?.errors
    if (errors) {
      formErr.value = Object.values(errors).flat().join(' | ')
    } else {
      formErr.value = e.response?.data?.message || 'Error al guardar'
    }
  }
  finally { saving.value = false }
}
const doToggle = async (a) => {
  if (!confirm(`¿${a.estado==='activo'?'Desactivar':'Reactivar'} a ${a.nombre}?`)) return
  try { await toggleAdminStatus(a.id); await load() } catch { alert('Error') }
}
const openDetail = async (a) => {
  showDetail.value = true; detailData.value = null
  try {
    const [sr, lr] = await Promise.all([getAdminStats(a.id), getAdminActivityLog(a.id)])
    detailData.value = { user: a, stats: sr.data || sr, logs: lr.data || lr }
  } catch { detailData.value = { user: a, stats: {}, logs: [] } }
}
const openPw = (a) => { pwTarget.value = a; pwErr.value = ''; pwForm.value = { password: '', password_confirmation: '' }; showPw.value = true }
const submitPw = async () => {
  pwErr.value = ''; saving.value = true
  if (pwForm.value.password !== pwForm.value.password_confirmation) { pwErr.value = 'Las contraseñas no coinciden'; saving.value = false; return }
  try { await changeAdminPassword(pwTarget.value.id, pwForm.value); showPw.value = false; alert('✅ Contraseña actualizada') }
  catch (e) { pwErr.value = e.response?.data?.message || 'Error' }
  finally { saving.value = false }
}
const doRevoke = async (id) => {
  if (!confirm('¿Cerrar sesiones de este administrador?')) return
  try { await revokeAdminSession(id); alert('✅ Sesiones cerradas') } catch { alert('Error') }
}
const av = (u) => {
  if (!u?.foto) return '/avatar-default.svg'
  if (u.foto.startsWith('http')) return u.foto
  return `${${import.meta.env.VITE_API_URL?.replace('/api','') || 'http://localhost:8000'}/media/file?path=${u.foto}`
}
const fdt = (d) => d ? new Date(d).toLocaleString('es-MX', { day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit' }) : '—'
onMounted(load)
</script>

<style scoped>
.admin-admins{padding:1.5rem}
.page-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem}
.page-title{font-size:1.8rem;font-weight:800;color:var(--text-main);margin:0}
.page-subtitle{color:var(--text-secondary);margin:0.25rem 0 0;font-size:0.9rem}
.btn-primary{padding:0.6rem 1.25rem;background:var(--primary-color);color:white;border:none;border-radius:8px;cursor:pointer;font-weight:600}
.tab-bar{display:flex;gap:0.5rem;margin-bottom:1rem;flex-wrap:wrap}
.tab-btn{padding:0.5rem 1.25rem;border:1px solid var(--border-color);border-radius:8px;background:var(--bg-card);color:var(--text-secondary);font-weight:600;cursor:pointer;transition:all 0.2s}
.tab-btn.active{background:var(--primary-color);color:white;border-color:var(--primary-color)}
.filters-bar{display:flex;gap:0.75rem;margin-bottom:1rem;flex-wrap:wrap}
.search-wrap{position:relative;flex:1;min-width:220px}
.search-input{width:100%;padding:0.6rem 2rem 0.6rem 0.9rem;border:1px solid var(--border-color);border-radius:8px;background:var(--bg-card);color:var(--text-main)}
.search-input:focus{outline:none;border-color:var(--primary-color)}
.clear-btn{position:absolute;right:0.75rem;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:var(--text-secondary)}
.filter-select{padding:0.6rem 1rem;border:1px solid var(--border-color);border-radius:8px;background:var(--bg-card);color:var(--text-main);cursor:pointer}
.table-card{background:var(--bg-card);border:1px solid var(--border-color);border-radius:16px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.06)}
.tw{overflow-x:auto}
.table-state{display:flex;flex-direction:column;align-items:center;padding:4rem;gap:1rem;color:var(--text-secondary)}
.spinner{width:40px;height:40px;border:3px solid var(--border-color);border-top-color:var(--primary-color);border-radius:50%;animation:spin .8s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.btn-retry{padding:0.5rem 1.25rem;background:var(--primary-color);color:white;border:none;border-radius:8px;cursor:pointer}
.data-table{width:100%;border-collapse:collapse;min-width:700px}
.data-table th{padding:0.9rem 1rem;text-align:left;background:var(--bg-layout);font-size:0.78rem;font-weight:700;color:var(--text-secondary);text-transform:uppercase;border-bottom:2px solid var(--border-color)}
.data-table td{padding:0.85rem 1rem;border-bottom:1px solid var(--border-color);color:var(--text-main);font-size:0.88rem;vertical-align:middle}
.table-row:hover{background:var(--hover-bg)}
.user-cell{display:flex;align-items:center;gap:0.6rem}
.user-thumb{width:36px;height:36px;border-radius:50%;object-fit:cover;flex-shrink:0}
.un{font-weight:600;margin:0;font-size:0.88rem}
.us{font-size:0.75rem;color:var(--text-secondary);margin:0}
.sm-text{color:var(--text-secondary);font-size:0.83rem}
.mono-text{font-family:monospace;font-size:0.82rem;color:var(--text-secondary)}
.sp{padding:0.2rem 0.75rem;border-radius:20px;font-size:0.75rem;font-weight:600}
.s-activo{background:rgba(39,174,96,0.15);color:#27ae60}
.s-inactivo{background:rgba(231,76,60,0.15);color:#e74c3c}
.role-badge{padding:0.2rem 0.6rem;border-radius:6px;font-size:0.78rem;font-weight:bold}
.r-1{background:#9b59b622;color:#9b59b6}
.r-2{background:#3498db22;color:#3498db}
.you-tag{font-size:0.8rem;font-weight:bold;color:var(--text-secondary)}
.ab{display:flex;gap:0.3rem;justify-content:flex-start}
.ab-btn{width:30px;height:30px;border:none;border-radius:8px;cursor:pointer;background:var(--bg-layout);font-size:0.85rem;display:inline-flex;align-items:center;justify-content:center}
.ab-btn:hover{transform:scale(1.1)}
.ab-badge{background:var(--bg-layout);padding:0.2rem 0.6rem;border-radius:6px;font-size:0.8rem}
.pagination{display:flex;align-items:center;justify-content:space-between;padding:1rem 1.5rem;border-top:1px solid var(--border-color)}
.page-btn{padding:0.5rem 1rem;border:1px solid var(--border-color);border-radius:8px;background:var(--bg-card);color:var(--text-main);font-weight:600;cursor:pointer}
.page-btn:hover:not(:disabled){background:var(--primary-color);color:white;border-color:var(--primary-color)}
.page-btn:disabled{opacity:0.4;cursor:not-allowed}
.page-info{color:var(--text-secondary);font-size:0.9rem}
.mo{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:2000;display:flex;align-items:center;justify-content:center;padding:1rem}
.mc{background:var(--bg-card);border:1px solid var(--border-color);border-radius:16px;width:100%;max-width:520px;box-shadow:0 20px 60px rgba(0,0,0,.3)}
.mc-lg{max-width:680px}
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
.bp{padding:0.55rem 1.25rem;border:none;border-radius:8px;font-weight:600;cursor:pointer;background:var(--primary-color);color:white}
.bp:disabled{opacity:0.6;cursor:not-allowed}
.bs{padding:0.55rem 1.25rem;border:1px solid var(--border-color);border-radius:8px;font-weight:600;cursor:pointer;background:var(--bg-layout);color:var(--text-main)}
.stats-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:0.75rem;margin-bottom:1rem}
.stat-box{background:var(--bg-layout);border-radius:10px;padding:1rem;text-align:center}
.sv{font-size:1.4rem;font-weight:800;color:var(--primary-color);margin:0}
.sk{font-size:0.75rem;color:var(--text-secondary);margin:0;text-transform:capitalize}
.alist{list-style:none;padding:0;margin:0;max-height:260px;overflow-y:auto}
.alist li{padding:0.5rem 0;border-bottom:1px solid var(--border-color);font-size:0.85rem;color:var(--text-main)}
</style>



