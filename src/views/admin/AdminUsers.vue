<!-- frontend/src/views/admin/AdminUsers.vue -->
<template>
  <div class="admin-users">

    <!-- Header -->
    <div class="page-header">
      <div>
        <h1 class="page-title"><Users class="inline-icon w-8 h-8" /> Gestión de Estudiantes</h1>
        <p class="page-subtitle">Administra todos los usuarios registrados en la plataforma</p>
      </div>
      <div class="header-tabs">
        <button :class="['tab-btn', { active: viewMode === 'active' }]" @click="switchView('active')">Activos</button>
        <button :class="['tab-btn', { active: viewMode === 'trashed' }]" @click="switchView('trashed')">Eliminados</button>
      </div>
    </div>

    <!-- Filtros y búsqueda -->
    <div class="filters-bar">
      <div class="search-wrap">
        <span class="search-icon-inner"><Search class="w-4 h-4" /></span>
        <input
          v-model="search"
          @input="debouncedLoad"
          type="text"
          placeholder="Buscar por nombre, email, username o matrícula..."
          class="search-input"
        />
        <button v-if="search" @click="clearSearch" class="clear-btn"><X class="w-4 h-4" /></button>
      </div>
      <select v-model="filterStatus" @change="loadUsers" class="filter-select">
        <option value="">Todos los estados</option>
        <option value="activo">Activo</option>
        <option value="suspendido">Suspendido</option>
        <option value="inactivo">Inactivo</option>
      </select>
    </div>

    <!-- Tabla -->
    <div class="table-card">
      <!-- Loading -->
      <div v-if="loading" class="table-loading">
        <div class="spinner"></div>
        <p>Cargando usuarios...</p>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="table-error">
        <p><AlertTriangle class="inline-icon w-5 h-5" /> {{ error }}</p>
        <button @click="loadUsers" class="btn-retry">Reintentar</button>
      </div>

      <!-- Sin resultados -->
      <div v-else-if="users.length === 0" class="table-empty">
        <UserIcon class="empty-icon w-12 h-12" />
        <p>No se encontraron usuarios con los filtros aplicados.</p>
      </div>

      <!-- Tabla de datos -->
      <div v-else class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Matrícula</th>
              <th>Email</th>
              <th>Carrera</th>
              <th>Estado</th>
              <th>Registro</th>
              <th class="actions-col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in users" :key="user.id" class="table-row">
              <td>
                <div class="user-cell">
                  <img
                    :src="getAvatar(user)"
                    :alt="user.nombre"
                    class="user-thumb"
                  />
                  <div class="user-cell-info">
                    <p class="user-cell-name">{{ user.nombre }} {{ user.apellidos }}</p>
                    <p class="user-cell-username">@{{ user.username }}</p>
                  </div>
                </div>
              </td>
              <td class="mono-text">{{ user.matricula || '—' }}</td>
              <td class="email-text">{{ user.email }}</td>
              <td>
                <span class="career-badge" :title="user.carrera?.nombre">
                  {{ truncate(user.carrera?.nombre, 20) || '—' }}
                </span>
              </td>
              <td>
                <span class="status-pill" :class="getStatusClass(user.estado)">
                  {{ user.estado || 'activo' }}
                </span>
              </td>
              <td class="date-text">{{ formatDate(user.created_at) }}</td>
              <td class="actions-td">
                <div class="action-btns">
                  <button
                    v-if="viewMode === 'active'"
                    @click="openUser(user)"
                    class="action-btn btn-view"
                    title="Ver perfil"
                  ><Eye class="w-4 h-4" /></button>
                  <button
                    v-if="viewMode === 'active' && user.estado === 'activo'"
                    @click="confirmToggle(user)"
                    class="action-btn btn-suspend"
                    title="Suspender"
                  ><Ban class="w-4 h-4" /></button>
                  <button
                    v-if="viewMode === 'active' && user.estado === 'suspendido'"
                    @click="confirmToggle(user)"
                    class="action-btn btn-restore"
                    title="Reactivar"
                  ><CheckCircle class="w-4 h-4" /></button>
                  <!--<button
                    v-if="viewMode === 'active'"
                    @click="confirmDelete(user)"
                    class="action-btn btn-delete"
                    title="Eliminar"
                  ><Trash2 class="w-4 h-4" /></button>-->
                  <button
                    v-if="viewMode === 'trashed'"
                    @click="confirmRestore(user)"
                    class="action-btn btn-restore"
                    title="Restaurar"
                  ><RefreshCcw class="w-4 h-4" /></button>
                  <button
                    v-if="viewMode === 'trashed' && canForceDelete"
                    @click="confirmForceDelete(user)"
                    class="action-btn btn-delete"
                    title="Eliminar permanentemente"
                  ><XOctagon class="w-4 h-4" /></button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Paginación -->
      <div v-if="pagination.last_page > 1" class="pagination">
        <button
          class="page-btn"
          :disabled="pagination.current_page <= 1"
          @click="goToPage(pagination.current_page - 1)"
        >← Anterior</button>
        <span class="page-info">Pág. {{ pagination.current_page }} de {{ pagination.last_page }} ({{ pagination.total }} usuarios)</span>
        <button
          class="page-btn"
          :disabled="pagination.current_page >= pagination.last_page"
          @click="goToPage(pagination.current_page + 1)"
        >Siguiente →</button>
      </div>
    </div>

    <!-- Modal: Ver usuario -->
    <div v-if="selectedUser" class="modal-overlay" @click.self="selectedUser = null">
      <div class="modal-card">
        <div class="modal-header">
          <h3>Perfil de {{ selectedUser.nombre }}</h3>
          <button @click="selectedUser = null" class="modal-close"><X class="w-5 h-5" /></button>
        </div>
        <div class="modal-body">
          <div class="profile-preview">
            <img :src="getAvatar(selectedUser)" class="profile-avatar" />
            <div class="profile-details">
              <p><strong>Nombre:</strong> {{ selectedUser.nombre }} {{ selectedUser.apellidos }}</p>
              <p><strong>Username:</strong> @{{ selectedUser.username }}</p>
              <p><strong>Email:</strong> {{ selectedUser.email }}</p>
              <p><strong>Matrícula:</strong> {{ selectedUser.matricula || '—' }}</p>
              <p><strong>Carrera:</strong> {{ selectedUser.carrera?.nombre || '—' }}</p>
              <p><strong>Estado:</strong> <span :class="getStatusClass(selectedUser.estado)" class="status-pill">{{ selectedUser.estado }}</span></p>
              <p><strong>Registrado:</strong> {{ formatDate(selectedUser.created_at) }}</p>
              <p><strong>Email verificado:</strong> {{ selectedUser.email_verified_at ? '✅ Sí' : '❌ No' }}</p>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="confirmToggle(selectedUser); selectedUser = null" class="btn-modal-action btn-warn">
            <Ban v-if="selectedUser.estado === 'activo'" class="w-4 h-4 inline-icon" />
            <CheckCircle v-else class="w-4 h-4 inline-icon" />
            {{ selectedUser.estado === 'activo' ? ' Suspender' : ' Reactivar' }}
          </button>
          <button @click="selectedUser = null" class="btn-modal-action btn-secondary">Cerrar</button>
        </div>
      </div>
    </div>

    <!-- Modal: Confirmación -->
    <div v-if="confirmModal.show" class="modal-overlay" @click.self="confirmModal.show = false">
      <div class="modal-card modal-sm">
        <div class="modal-header">
          <h3>{{ confirmModal.title }}</h3>
          <button @click="confirmModal.show = false" class="modal-close"><X class="w-5 h-5" /></button>
        </div>
        <div class="modal-body">
          <p>{{ confirmModal.message }}</p>
        </div>
        <div class="modal-footer">
          <button @click="confirmModal.show = false" class="btn-modal-action btn-secondary">Cancelar</button>
          <button
            @click="confirmModal.action(); confirmModal.show = false"
            class="btn-modal-action"
            :class="confirmModal.danger ? 'btn-danger' : 'btn-primary'"
          >{{ confirmModal.confirmText }}</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import {
  getUsers, getTrashedUsers, toggleUserStatus,
  deleteUser, restoreUser, forceDeleteUser, verifyUserEmail
} from '@/services/admin'
import { Users, Search, X, AlertTriangle, User as UserIcon, Eye, Ban, CheckCircle, Trash2, RefreshCcw, XOctagon } from 'lucide-vue-next'

const users = ref([])
const loading = ref(true)
const error = ref(null)
const search = ref('')
const filterStatus = ref('')
const viewMode = ref('active')
const selectedUser = ref(null)
const pagination = ref({ current_page: 1, last_page: 1, total: 0 })
const currentPage = ref(1)

const confirmModal = ref({
  show: false,
  title: '',
  message: '',
  confirmText: 'Confirmar',
  danger: false,
  action: () => {}
})

// C4: El personal universitario no puede eliminar permanentemente
const currentUser = computed(() => {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}')
  } catch {
    return {}
  }
})
const canForceDelete = computed(() => {
  const u = currentUser.value
  // superadmin (rol_id=1) siempre puede; admin RedUT puede; admin universidad NO puede
  if (u.rol_id === 1) return true
  if (u.rol_id === 2) return u.tipo_admin !== 'universidad'
  return false
})

let searchTimeout = null
const debouncedLoad = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => { currentPage.value = 1; loadUsers() }, 400)
}

const loadUsers = async () => {
  loading.value = true
  error.value = null
  try {
    const params = { page: currentPage.value, rol_id: 4 }  // Solo estudiantes (rol_id = 4)
    if (search.value) params.search = search.value
    if (filterStatus.value) params.estado = filterStatus.value

    const fn = viewMode.value === 'trashed' ? getTrashedUsers : getUsers
    const res = await fn(params)

    if (res.success || res.data) {
      const data = res.data || res
      users.value = data.data || data
      if (data.last_page) {
        pagination.value = {
          current_page: data.current_page,
          last_page: data.last_page,
          total: data.total
        }
      }
    }
  } catch (e) {
    error.value = e.response?.data?.message || 'Error al cargar usuarios'
  } finally {
    loading.value = false
  }
}

const switchView = (mode) => {
  viewMode.value = mode
  currentPage.value = 1
  search.value = ''
  loadUsers()
}

const clearSearch = () => { search.value = ''; loadUsers() }

const goToPage = (page) => { currentPage.value = page; loadUsers() }

const openUser = (user) => { selectedUser.value = user }

const confirmToggle = (user) => {
  const isSuspended = user.estado === 'suspendido'
  confirmModal.value = {
    show: true,
    title: isSuspended ? 'Reactivar cuenta' : 'Suspender cuenta',
    message: isSuspended
      ? `¿Reactivar la cuenta de @${user.username}?`
      : `¿Suspender la cuenta de @${user.username}? No podrá iniciar sesión.`,
    confirmText: isSuspended ? 'Reactivar' : 'Suspender',
    danger: !isSuspended,
    action: () => doToggle(user.id)
  }
}

const doToggle = async (id) => {
  try {
    await toggleUserStatus(id)
    await loadUsers()
  } catch (e) {
    alert('Error: ' + (e.response?.data?.message || 'No se pudo cambiar el estado'))
  }
}

const confirmDelete = (user) => {
  confirmModal.value = {
    show: true,
    title: 'Eliminar usuario',
    message: `¿Eliminar a @${user.username}? Pasará a la papelera.`,
    confirmText: 'Eliminar',
    danger: true,
    action: () => doDelete(user.id)
  }
}

const doDelete = async (id) => {
  try { await deleteUser(id); await loadUsers() }
  catch (e) { alert('Error al eliminar: ' + (e.response?.data?.message || 'Error desconocido')) }
}

const confirmRestore = (user) => {
  confirmModal.value = {
    show: true,
    title: 'Restaurar usuario',
    message: `¿Restaurar la cuenta de @${user.username}?`,
    confirmText: 'Restaurar',
    danger: false,
    action: () => doRestore(user.id)
  }
}

const doRestore = async (id) => {
  try { await restoreUser(id); await loadUsers() }
  catch (e) { alert('Error al restaurar') }
}

const confirmForceDelete = (user) => {
  confirmModal.value = {
    show: true,
    title: '⚠️ Eliminación permanente',
    message: `Esta acción es IRREVERSIBLE. ¿Eliminar permanentemente a @${user.username}?`,
    confirmText: 'Eliminar definitivamente',
    danger: true,
    action: () => doForceDelete(user.id)
  }
}

const doForceDelete = async (id) => {
  try { await forceDeleteUser(id); await loadUsers() }
  catch (e) { alert('Error al eliminar permanentemente') }
}

const verifyEmail = async (id) => {
  try {
    await verifyUserEmail(id)
    alert('Email verificado correctamente')
    await loadUsers()
  } catch (e) { alert('Error al verificar email') }
}

const getAvatar = (user) => {
  if (!user.foto) return '/avatar-default.svg'
  if (user.foto.startsWith('http')) return user.foto
  const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
  return `${base}/media/file?path=${user.foto}`
}

const getStatusClass = (estado) => {
  switch (estado) {
    case 'activo': return 'status-active'
    case 'suspendido': return 'status-suspended'
    case 'inactivo': return 'status-inactive'
    default: return 'status-active'
  }
}

const truncate = (text, len) => text && text.length > len ? text.slice(0, len) + '…' : (text || '')
const formatDate = (d) => d ? new Date(d).toLocaleDateString('es-MX') : '—'

onMounted(loadUsers)
</script>

<style scoped>
.admin-users { padding: 1.5rem; }

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}
.page-title { font-size: 1.8rem; font-weight: 800; color: var(--text-main); margin: 0; }
.page-subtitle { color: var(--text-secondary); margin: 0.25rem 0 0; font-size: 0.95rem; }

.header-tabs { display: flex; gap: 0.5rem; }
.tab-btn {
  padding: 0.5rem 1.25rem;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-card);
  color: var(--text-secondary);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.tab-btn.active {
  background: var(--primary-color);
  color: white;
  border-color: var(--primary-color);
}

/* Filters */
.filters-bar {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}
.search-wrap {
  position: relative;
  flex: 1;
  min-width: 250px;
}
.search-icon-inner {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  display: flex;
  align-items: center;
  color: var(--text-secondary);
}
.search-input {
  width: 100%;
  padding: 0.6rem 2.5rem 0.6rem 2.25rem;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-card);
  color: var(--text-main);
  font-size: 0.9rem;
}
.search-input:focus { outline: none; border-color: var(--primary-color); }
.search-input::placeholder { color: var(--text-secondary); }
.clear-btn {
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-secondary);
  font-size: 0.9rem;
}
.filter-select {
  padding: 0.6rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-card);
  color: var(--text-main);
  font-size: 0.9rem;
  cursor: pointer;
}

/* Table Card */
.table-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}
.table-loading, .table-error, .table-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  gap: 1rem;
  color: var(--text-secondary);
}
.empty-icon { display: flex; justify-content: center; align-items: center; }
.spinner {
  width: 40px; height: 40px;
  border: 3px solid var(--border-color);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.btn-retry {
  padding: 0.5rem 1.25rem;
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

/* Data Table */
.table-wrapper { overflow-x: auto; }
.data-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 800px;
}
.data-table thead tr {
  background: var(--bg-layout);
  border-bottom: 2px solid var(--border-color);
}
.data-table th {
  padding: 0.9rem 1rem;
  text-align: left;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  white-space: nowrap;
}
.actions-col { text-align: center; }
.table-row {
  border-bottom: 1px solid var(--border-color);
  transition: background 0.15s;
}
.table-row:hover { background: var(--hover-bg); }
.data-table td {
  padding: 0.85rem 1rem;
  font-size: 0.88rem;
  color: var(--text-main);
  vertical-align: middle;
}
.mono-text { font-family: monospace; color: var(--text-secondary); font-size: 0.82rem; }
.email-text { color: var(--text-secondary); font-size: 0.82rem; }
.date-text { color: var(--text-secondary); font-size: 0.82rem; white-space: nowrap; }

.user-cell { display: flex; align-items: center; gap: 0.75rem; }
.user-thumb { width: 38px; height: 38px; border-radius: 50%; object-fit: cover; background: var(--border-color); flex-shrink: 0; }
.user-cell-name { font-weight: 600; color: var(--text-main); margin: 0; font-size: 0.9rem; }
.user-cell-username { color: var(--text-secondary); margin: 0; font-size: 0.78rem; }

.career-badge {
  font-size: 0.78rem;
  padding: 0.2rem 0.6rem;
  background: var(--bg-layout);
  color: var(--text-secondary);
  border-radius: 6px;
  white-space: nowrap;
}

.status-pill {
  display: inline-block;
  padding: 0.2rem 0.75rem;
  border-radius: 20px;
  font-size: 0.78rem;
  font-weight: 600;
  text-transform: capitalize;
}
.status-active { background: rgba(39,174,96,0.15); color: #27ae60; }
.status-suspended { background: rgba(231,76,60,0.15); color: #e74c3c; }
.status-inactive { background: rgba(149,165,166,0.15); color: #7f8c8d; }

.actions-td { text-align: center; }
.action-btns { display: flex; gap: 0.4rem; justify-content: center; }
.action-btn {
  width: 32px; height: 32px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.9rem;
  transition: all 0.15s;
  background: var(--bg-layout);
}
.action-btn:hover { transform: scale(1.1); }
.btn-view:hover { background: #3498db22; }
.btn-suspend:hover { background: #e74c3c22; }
.btn-restore:hover { background: #27ae6022; }
.btn-delete:hover { background: #e74c3c22; }

/* Paginación */
.pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  border-top: 1px solid var(--border-color);
  gap: 1rem;
  flex-wrap: wrap;
}
.page-btn {
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-card);
  color: var(--text-main);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.page-btn:hover:not(:disabled) { background: var(--primary-color); color: white; border-color: var(--primary-color); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.page-info { color: var(--text-secondary); font-size: 0.9rem; }

/* Modales */
.modal-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.5);
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}
.modal-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  width: 100%;
  max-width: 560px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
}
.modal-sm { max-width: 420px; }
.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--border-color);
}
.modal-header h3 { margin: 0; font-size: 1.1rem; color: var(--text-main); }
.modal-close {
  background: none; border: none;
  font-size: 1.2rem; cursor: pointer;
  color: var(--text-secondary);
}
.modal-body { padding: 1.5rem; }
.modal-body p { color: var(--text-secondary); margin: 0; line-height: 1.6; }
.modal-footer {
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
  padding: 1rem 1.5rem;
  border-top: 1px solid var(--border-color);
  flex-wrap: wrap;
}
.btn-modal-action {
  padding: 0.55rem 1.25rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  font-size: 0.9rem;
  transition: opacity 0.2s;
}
.btn-modal-action:hover { opacity: 0.85; }
.btn-primary { background: var(--primary-color); color: white; }
.btn-danger { background: #e74c3c; color: white; }
.btn-warn { background: #f39c12; color: white; }
.btn-info { background: #3498db; color: white; }
.btn-secondary { background: var(--bg-layout); color: var(--text-main); border: 1px solid var(--border-color); }

/* Perfil en modal */
.profile-preview { display: flex; gap: 1.5rem; align-items: flex-start; flex-wrap: wrap; }
.profile-avatar { width: 80px; height: 80px; border-radius: 50%; object-fit: cover; background: var(--border-color); flex-shrink: 0; }
.profile-details { flex: 1; display: flex; flex-direction: column; gap: 0.5rem; }
.profile-details p { margin: 0; font-size: 0.9rem; color: var(--text-main); }
.profile-details strong { color: var(--text-secondary); font-weight: 600; }

@media (max-width: 768px) {
  .admin-users { padding: 1rem; }
  .page-header { flex-direction: column; align-items: flex-start; }
  .filters-bar { flex-direction: column; }
}

.w-4 { width: 1rem; }
.h-4 { height: 1rem; }
.w-5 { width: 1.25rem; }
.h-5 { height: 1.25rem; }
.w-8 { width: 2rem; }
.h-8 { height: 2rem; }
.w-12 { width: 3rem; }
.h-12 { height: 3rem; }
.inline-icon { display: inline-block; vertical-align: middle; margin-top: -2px; margin-right: 4px; }
</style>



