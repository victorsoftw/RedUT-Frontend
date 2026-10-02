<template>
  <div class="admin-profile">
    <div class="page-header">
      <h1 class="page-title"><User :size="22" class="title-icon" /> Mi Perfil de Superadmin</h1>
      <p class="page-subtitle">RF-362 a RF-366 — Perfil, contraseña, sesiones propias y gestión de sesiones globales</p>
    </div>

    <div v-if="loading" class="loading-state"><div class="spinner"></div><p>Cargando perfil...</p></div>
    <div v-else-if="error" class="loading-state"><p class="error-msg">{{ error }}</p><button @click="loadProfile" class="btn-retry">Reintentar</button></div>

    <template v-else>
      <div class="profile-layout">
        <!-- Avatar -->
        <div class="avatar-card">
          <div class="avatar-wrap" @click="triggerFile">
            <img :src="userAvatar" class="profile-avatar" />
            <div class="avatar-overlay"><Camera :size="20" /></div>
          </div>
          <input type="file" ref="fileInput" accept="image/*" @change="handleAvatar" class="hidden" />
          <h3 class="profile-name">{{ profile.nombre }} {{ profile.apellidos }}</h3>
          <p class="profile-role"><Shield :size="14" style="display:inline-block;vertical-align:middle;margin-right:0.25rem" /> Superadministrador</p>
          <p class="profile-email">{{ profile.email }}</p>
          <div v-if="profile.stats" class="profile-stats">
            <div class="ps-item" v-for="(v, k) in profile.stats" :key="k">
              <p class="ps-val">{{ v }}</p>
              <p class="ps-lbl">{{ k }}</p>
            </div>
          </div>
        </div>

        <!-- Formulario -->
        <div class="edit-cards">
          <!-- Datos personales -->
          <div class="edit-card">
            <h3 class="card-title"><Pencil :size="16" class="card-icon" /> Información Personal</h3>
            <div class="form-grid">
              <div class="fg"><label>Nombre</label><input v-model="form.nombre" class="fi" /></div>
              <div class="fg"><label>Apellidos</label><input v-model="form.apellidos" class="fi" /></div>
              <div class="fg"><label>Email</label><input v-model="form.email" type="email" class="fi" /></div>
              <div class="fg"><label>Username</label><input v-model="form.username" class="fi" /></div>
            </div>
            <div v-if="profileMsg" class="msg-banner" :class="profileMsg.type">{{ profileMsg.text }}</div>
            <div class="form-actions">
              <button @click="saveProfile" class="bp" :disabled="saving">{{ saving ? 'Guardando...' : 'Guardar' }}</button>
            </div>
          </div>

          <!-- Contraseña -->
          <div class="edit-card">
            <h3 class="card-title"><Key :size="16" class="card-icon" /> Cambiar Contraseña</h3>
            <div class="form-grid">
              <div class="fg full"><label>Contraseña actual</label><input v-model="pwForm.current_password" type="password" class="fi" placeholder="••••••••••••" /></div>
              <div class="fg"><label>Nueva contraseña</label><input v-model="pwForm.password" type="password" class="fi" placeholder="••••••••••••" /></div>
              <div class="fg"><label>Confirmar nueva</label><input v-model="pwForm.password_confirmation" type="password" class="fi" placeholder="••••••••••••" /></div>
            </div>
            <div v-if="pwMsg" class="msg-banner" :class="pwMsg.type">{{ pwMsg.text }}</div>
            <div class="form-actions">
              <button @click="savePassword" class="bp" :disabled="savingPw">{{ savingPw ? 'Actualizando...' : 'Actualizar Contraseña' }}</button>
            </div>
          </div>

          <!-- Sesiones -->
          <div class="edit-card">
            <h3 class="card-title"><Monitor :size="16" class="card-icon" /> Mis Sesiones Activas</h3>
            <div v-if="loadingS" class="spinner-sm"></div>
            <div v-else-if="!sessions.length" class="text-muted">Solo hay una sesión activa (la actual).</div>
            <ul v-else class="sessions-list">
              <li v-for="s in sessions" :key="s.id" class="session-item">
                <div>
                  <p class="s-ip"><strong>{{ s.ip_address || 'IP desconocida' }}</strong></p>
                  <p class="s-ua">{{ (s.user_agent || '').slice(0, 70) }}</p>
                  <p class="s-date">Última actividad: {{ fdt(s.last_activity || s.updated_at) }}</p>
                </div>
              </li>
            </ul>
            <button @click="doRevokeOthers" class="btn-danger" :disabled="revokingOthers" style="margin-top:1rem">
              {{ revokingOthers ? 'Cerrando...' : 'Cerrar todas mis otras sesiones' }}
            </button>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { User, Camera, Pencil, Key, Monitor, Save, Lock, Ban, Shield } from 'lucide-vue-next'
import { getSuperAdminProfile, updateSuperAdminProfile, changeSuperAdminPassword, getMySessions, revokeMyOtherSessions } from '@/services/admin'

const profile = ref({})
const loading = ref(true)
const error = ref(null)
const saving = ref(false)
const savingPw = ref(false)
const fileInput = ref(null)
const profileMsg = ref(null)
const pwMsg = ref(null)
const form = ref({ nombre: '', apellidos: '', email: '', username: '' })
const pwForm = ref({ current_password: '', password: '', password_confirmation: '' })
const sessions = ref([])
const loadingS = ref(false)
const revokingOthers = ref(false)

const loadProfile = async () => {
  loading.value = true; error.value = null
  try {
    const res = await getSuperAdminProfile()
    profile.value = res.data || res
    form.value = {
      nombre: profile.value.nombre || '',
      apellidos: profile.value.apellidos || '',
      email: profile.value.email || '',
      username: profile.value.username || ''
    }
  } catch (e) { error.value = e.response?.data?.message || 'Error al cargar perfil' }
  finally { loading.value = false }
}

const loadSessions = async () => {
  loadingS.value = true
  try { const r = await getMySessions(); sessions.value = r.data || r } catch { }
  finally { loadingS.value = false }
}

const saveProfile = async () => {
  saving.value = true; profileMsg.value = null
  try {
    await updateSuperAdminProfile(form.value)
    profileMsg.value = { type: 'success', text: '✅ Perfil actualizado correctamente' }
    await loadProfile()
  } catch (e) {
    profileMsg.value = { type: 'error', text: '⚠️ ' + (e.response?.data?.message || 'Error al guardar') }
  } finally { saving.value = false }
}

const savePassword = async () => {
  pwMsg.value = null
  if (pwForm.value.password.length < 12) { pwMsg.value = { type: 'error', text: '⚠️ La contraseña debe tener al menos 12 caracteres' }; return }
  if (pwForm.value.password !== pwForm.value.password_confirmation) { pwMsg.value = { type: 'error', text: '⚠️ Las contraseñas no coinciden' }; return }
  savingPw.value = true
  try {
    await changeSuperAdminPassword(pwForm.value)
    pwMsg.value = { type: 'success', text: '✅ Contraseña actualizada correctamente' }
    pwForm.value = { current_password: '', password: '', password_confirmation: '' }
  } catch (e) {
    pwMsg.value = { type: 'error', text: '⚠️ ' + (e.response?.data?.message || 'Error al cambiar contraseña') }
  } finally { savingPw.value = false }
}

const doRevokeOthers = async () => {
  if (!confirm('¿Cerrar todas las otras sesiones activas tuyas?')) return
  revokingOthers.value = true
  try { await revokeMyOtherSessions(); await loadSessions(); alert('✅ Otras sesiones cerradas') }
  catch { alert('Error al cerrar sesiones') }
  finally { revokingOthers.value = false }
}

const triggerFile = () => fileInput.value?.click()
const handleAvatar = async (e) => {
  const file = e.target.files[0]; if (!file) return
  const fd = new FormData(); fd.append('foto', file)
  try { await updateSuperAdminProfile(fd); await loadProfile() } catch { alert('Error al subir foto') }
}

const userAvatar = computed(() => {
  const foto = profile.value?.foto
  if (!foto) return '/avatar-default.svg'
  if (foto.startsWith('http')) return foto
  return `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'}/media/file?path=${foto}`
})

const fdt = (d) => d ? new Date(d).toLocaleString('es-MX', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'

onMounted(() => { loadProfile(); loadSessions() })
</script>

<style scoped>
.admin-profile{padding:1.5rem}
.page-header{margin-bottom:1.5rem}
.page-title{font-size:1.8rem;font-weight:800;color:var(--text-main);margin:0}
.page-subtitle{color:var(--text-secondary);margin:0.25rem 0 0;font-size:0.9rem}
.loading-state{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:4rem 2rem;gap:1rem;color:var(--text-secondary)}
.spinner{width:40px;height:40px;border:3px solid var(--border-color);border-top-color:var(--primary-color);border-radius:50%;animation:spin .8s linear infinite}
.spinner-sm{width:28px;height:28px;border:3px solid var(--border-color);border-top-color:var(--primary-color);border-radius:50%;animation:spin .8s linear infinite;margin:1rem auto}
@keyframes spin{to{transform:rotate(360deg)}}
.btn-retry{padding:0.5rem 1.25rem;background:var(--primary-color);color:white;border:none;border-radius:8px;cursor:pointer;font-weight:600}
.profile-layout{display:grid;grid-template-columns:260px 1fr;gap:1.5rem;align-items:start}
.avatar-card{background:var(--bg-card);border:1px solid var(--border-color);border-radius:16px;padding:2rem;display:flex;flex-direction:column;align-items:center;gap:0.5rem;box-shadow:0 2px 8px rgba(0,0,0,.06)}
.avatar-wrap{position:relative;cursor:pointer;margin-bottom:0.5rem}
.profile-avatar{width:110px;height:110px;border-radius:50%;object-fit:cover;border:3px solid var(--primary-color)}
.avatar-overlay{position:absolute;inset:0;background:rgba(0,0,0,.45);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.5rem;opacity:0;transition:opacity .2s}
.avatar-wrap:hover .avatar-overlay{opacity:1}
.hidden{display:none}
.profile-name{font-size:1.1rem;font-weight:700;color:var(--text-main);margin:0;text-align:center}
.profile-role{font-size:0.85rem;color:var(--primary-color);font-weight:600;margin:0}
.profile-email{font-size:0.82rem;color:var(--text-secondary);margin:0;text-align:center;word-break:break-all}
.profile-stats{width:100%;margin-top:1rem;display:flex;flex-direction:column;gap:0.5rem;border-top:1px solid var(--border-color);padding-top:1rem}
.ps-item{display:flex;justify-content:space-between;font-size:0.82rem;color:var(--text-secondary)}
.ps-val{font-weight:700;color:var(--text-main)}
.ps-lbl{text-transform:capitalize}
.edit-cards{display:flex;flex-direction:column;gap:1.5rem}
.edit-card{background:var(--bg-card);border:1px solid var(--border-color);border-radius:16px;padding:1.5rem;box-shadow:0 2px 8px rgba(0,0,0,.06)}
.card-title{font-size:1rem;font-weight:700;color:var(--text-main);margin:0 0 1.25rem}
.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1rem}
.full{grid-column:1/-1}
.fg{display:flex;flex-direction:column;gap:0.35rem}
.fg label{font-size:0.82rem;font-weight:600;color:var(--text-secondary)}
.fi{padding:0.6rem 0.9rem;border:1px solid var(--border-color);border-radius:8px;background:var(--bg-layout);color:var(--text-main);font-size:0.9rem}
.fi:focus{outline:none;border-color:var(--primary-color)}
.msg-banner{padding:0.75rem 1rem;border-radius:8px;font-size:0.9rem;margin-bottom:0.75rem}
.msg-banner.success{background:rgba(39,174,96,0.1);color:#27ae60}
.msg-banner.error{background:rgba(231,76,60,0.1);color:#e74c3c}
.form-actions{display:flex;justify-content:flex-end}
.bp{padding:0.6rem 1.5rem;background:var(--primary-color);color:white;border:none;border-radius:8px;font-weight:600;cursor:pointer}
.bp:disabled{opacity:0.5;cursor:not-allowed}
.text-muted{color:var(--text-secondary);font-size:0.9rem}
.sessions-list{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:0.75rem;max-height:220px;overflow-y:auto}
.session-item{padding:0.75rem;background:var(--bg-layout);border-radius:10px;border:1px solid var(--border-color)}
.s-ip{font-size:0.9rem;color:var(--text-main);margin:0}
.s-ua{font-size:0.78rem;color:var(--text-secondary);margin:0.2rem 0}
.s-date{font-size:0.75rem;color:var(--text-secondary);margin:0}
.btn-danger{padding:0.6rem 1.25rem;background:#e74c3c;color:white;border:none;border-radius:8px;font-weight:600;cursor:pointer}
.btn-danger:disabled{opacity:0.6;cursor:not-allowed}
@media(max-width:900px){.profile-layout{grid-template-columns:1fr}}
@media(max-width:600px){.form-grid{grid-template-columns:1fr}}
</style>



