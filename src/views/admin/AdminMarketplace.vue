<!-- frontend/src/views/admin/AdminMarketplace.vue -->
<template>
  <div class="admin-marketplace">
    <div class="page-header">
      <h1 class="page-title"><ShoppingCart :size="22" class="title-icon" /> Moderación de Marketplace</h1>
      <p class="page-subtitle">Gestiona los productos, categorías y permisos del mercado estudiantil</p>
    </div>

    <!-- Tab nav -->
    <div class="tab-nav">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="tab-btn"
        :class="{ active: activeTab === tab.key }"
        @click="activeTab = tab.key"
      >
        <component :is="tab.icon" :size="15" class="tab-icon" />
        {{ tab.label }}
        <span v-if="tab.key === 'solicitudes' && pendingCount > 0" class="tab-badge">{{ pendingCount }}</span>
      </button>
    </div>

    <!-- ════════════════════════════════════════════════════
         TAB 1: PRODUCTOS
    ════════════════════════════════════════════════════ -->
    <template v-if="activeTab === 'productos'">
      <div class="filters-bar">
        <div class="search-wrap">
          <Search :size="15" class="search-icon-inner" />
          <input v-model="search" @input="debouncedLoad" type="text"
            placeholder="Buscar productos..." class="search-input" />
          <button v-if="search" @click="clearSearch" class="clear-btn"><X :size="14" /></button>
        </div>
        <select v-model="filterStatus" @change="load" class="filter-select">
          <option value="">Todos</option>
          <option value="active">Activos</option>
          <option value="sold">Vendidos</option>
          <option value="trashed">Eliminados</option>
        </select>
      </div>

      <div class="table-card">
        <div v-if="loading" class="table-state"><div class="spinner"></div><p>Cargando productos...</p></div>
        <div v-else-if="error" class="table-state">
          <p><AlertTriangle :size="15" style="vertical-align:middle;margin-right:0.35rem" />{{ error }}</p>
          <button @click="load" class="btn-retry">Reintentar</button>
        </div>
        <div v-else-if="items.length === 0" class="table-state">
          <Store :size="48" class="empty-icon-svg" /><p>No se encontraron productos.</p>
        </div>
        <div v-else>
          <div class="products-grid">
            <div v-for="item in items" :key="item.id" class="product-card" :class="{ 'product-deleted': item.deleted_at }">
              <div class="product-img-wrap">
                <img :src="getProductImg(item)" class="product-img" />
                <span v-if="item.deleted_at" class="product-badge badge-deleted">Eliminado</span>
                <span v-else-if="item.estado === 'vendido'" class="product-badge badge-sold">Vendido</span>
                <span v-else class="product-badge badge-active">Activo</span>
              </div>
              <div class="product-info">
                <p class="product-title">{{ item.titulo }}</p>
                <p class="product-price">{{ formatPrice(item.precio) }}</p>
                <p class="product-seller">
                  <img :src="getAvatar(item.user)" class="seller-thumb" />
                  {{ item.user?.nombre || 'Vendedor' }}
                </p>
                <p class="product-date">{{ formatDate(item.created_at) }}</p>
              </div>
              <div class="product-actions">
                <button v-if="!item.deleted_at" @click="confirmDelete(item)" class="action-btn btn-delete">
                  <Trash2 :size="13" style="vertical-align:middle;margin-right:0.3rem" />Eliminar
                </button>
                <button v-else @click="doRestore(item.id)" class="action-btn btn-restore">
                  <RotateCcw :size="13" style="vertical-align:middle;margin-right:0.3rem" />Restaurar
                </button>
              </div>
            </div>
          </div>

          <div v-if="pagination.last_page > 1" class="pagination">
            <button class="page-btn" :disabled="pagination.current_page <= 1" @click="goToPage(pagination.current_page - 1)">← Anterior</button>
            <span class="page-info">Pág. {{ pagination.current_page }} de {{ pagination.last_page }} ({{ pagination.total }} productos)</span>
            <button class="page-btn" :disabled="pagination.current_page >= pagination.last_page" @click="goToPage(pagination.current_page + 1)">Siguiente →</button>
          </div>
        </div>
      </div>
    </template>

    <!-- ════════════════════════════════════════════════════
         TAB 2: SOLICITUDES DE PERMISO
    ════════════════════════════════════════════════════ -->
    <template v-if="activeTab === 'solicitudes'">
      <div class="filters-bar">
        <select v-model="solicitudFilter" @change="loadSolicitudes" class="filter-select">
          <option value="pendiente">Pendientes</option>
          <option value="aprobada">Aprobadas</option>
          <option value="rechazada">Rechazadas</option>
          <option value="revocada">Revocadas</option>
          <option value="todas">Todas</option>
        </select>
        <span class="filter-hint">Solicitudes de permiso individual para Alimentos y Bebidas</span>
      </div>

      <div class="table-card">
        <div v-if="solicitudesLoading" class="table-state"><div class="spinner"></div><p>Cargando solicitudes...</p></div>
        <div v-else-if="solicitudesError" class="table-state">
          <p><AlertTriangle :size="15" style="vertical-align:middle;margin-right:0.35rem" />{{ solicitudesError }}</p>
          <button @click="loadSolicitudes" class="btn-retry">Reintentar</button>
        </div>
        <div v-else-if="solicitudes.length === 0" class="table-state">
          <ClipboardList :size="48" class="empty-icon-svg" />
          <p>No hay solicitudes {{ solicitudFilter !== 'todas' ? solicitudFilter + 's' : '' }}.</p>
        </div>
        <div v-else class="solicitudes-list">
          <div v-for="sol in solicitudes" :key="sol.id" class="solicitud-card">
            <div class="sol-user">
              <img :src="getAvatar(sol.user)" class="sol-avatar" />
              <div class="sol-user-info">
                <p class="sol-name">{{ sol.user?.nombre }} {{ sol.user?.apellidos }}</p>
                <p class="sol-username">@{{ sol.user?.username }} · {{ sol.user?.carrera?.nombre || '—' }}</p>
              </div>
            </div>
            <div class="sol-meta">
              <span class="sol-category">🍽️ {{ sol.category?.nombre }}</span>
              <span class="sol-date">{{ formatDate(sol.created_at) }}</span>
              <span class="sol-status" :class="'status-' + sol.status">
                {{ { pendiente: '⏳ Pendiente', aprobada: '✅ Aprobada', rechazada: '❌ Rechazada', revocada: '🚫 Revocada' }[sol.status] }}
              </span>
            </div>
            <div class="sol-razon">
              <p class="sol-razon-label">Motivo de la solicitud:</p>
              <p class="sol-razon-text">{{ sol.razon }}</p>
            </div>
            <div v-if="sol.admin_comment" class="sol-comment">
              <p class="sol-razon-label">Comentario del admin:</p>
              <p class="sol-razon-text">{{ sol.admin_comment }}</p>
            </div>
            <div v-if="sol.status === 'pendiente'" class="sol-actions">
              <button @click="resolverSolicitud(sol.id, 'aprobada')" class="sol-btn btn-aprobar"
                :disabled="actionLoading === sol.id">
                <span v-if="actionLoading === sol.id" class="spinner-sm"></span>
                <span v-else>✓ Aprobar</span>
              </button>
              <button @click="openRejectModal(sol)" class="sol-btn btn-rechazar"
                :disabled="actionLoading === sol.id">
                ✗ Rechazar
              </button>
            </div>
            <!-- Revocar permiso aprobado -->
            <div v-else-if="sol.status === 'aprobada'" class="sol-actions">
              <button @click="openRevokeModal(sol)" class="sol-btn btn-revocar"
                :disabled="actionLoading === sol.id">
                🚫 Revocar permiso
              </button>
            </div>
          </div>

          <!-- Pagination -->
          <div v-if="solPagination.last_page > 1" class="pagination">
            <button class="page-btn" :disabled="solPagination.current_page <= 1"
              @click="goToSolPage(solPagination.current_page - 1)">← Anterior</button>
            <span class="page-info">Pág. {{ solPagination.current_page }} de {{ solPagination.last_page }}</span>
            <button class="page-btn" :disabled="solPagination.current_page >= solPagination.last_page"
              @click="goToSolPage(solPagination.current_page + 1)">Siguiente →</button>
          </div>
        </div>
      </div>
    </template>

    <!-- ════════════════════════════════════════════════════
         TAB 3: CATEGORÍAS (Gestión de evento)
    ════════════════════════════════════════════════════ -->
    <template v-if="activeTab === 'categorias'">
      <div class="table-card">
        <div v-if="categoriasLoading" class="table-state"><div class="spinner"></div><p>Cargando categorías...</p></div>
        <div v-else-if="categoriasError" class="table-state">
          <p><AlertTriangle :size="15" style="vertical-align:middle;margin-right:0.35rem" />{{ categoriasError }}</p>
          <button @click="loadCategorias" class="btn-retry">Reintentar</button>
        </div>
        <div v-else>
          <div class="cat-info-box">
            <p>
              <strong>Modo Evento:</strong> Cuando está activo en una categoría restringida,
              <em>todos</em> los estudiantes pueden publicar libremente. Actívalo durante ferias,
              semana cultural, día del estudiante u otros eventos universitarios.
            </p>
          </div>

          <div class="categorias-list">
            <div v-for="cat in categorias" :key="cat.id" class="cat-row">
              <div class="cat-info">
                <p class="cat-nombre">{{ cat.nombre }}</p>
                <div class="cat-tags">
                  <span class="cat-tag" :class="cat.restringida ? 'tag-restricted' : 'tag-open'">
                    {{ cat.restringida ? '🔒 Restringida' : '🔓 Abierta' }}
                  </span>
                  <span v-if="cat.restringida && cat.evento_activo" class="cat-tag tag-evento">🎉 Evento activo</span>
                  <span v-if="cat.solicitudes_pendientes > 0" class="cat-tag tag-pending">
                    {{ cat.solicitudes_pendientes }} solicitud{{ cat.solicitudes_pendientes > 1 ? 'es' : '' }} pendiente{{ cat.solicitudes_pendientes > 1 ? 's' : '' }}
                  </span>
                </div>
                <p class="cat-products">{{ cat.total_productos }} productos publicados</p>
              </div>
              <div class="cat-actions">
                <button
                  v-if="cat.restringida"
                  @click="toggleEvento(cat)"
                  class="btn-evento"
                  :class="cat.evento_activo ? 'btn-evento-off' : 'btn-evento-on'"
                  :disabled="eventoLoading === cat.id"
                >
                  <span v-if="eventoLoading === cat.id" class="spinner-sm"></span>
                  <span v-else-if="cat.evento_activo">⏹ Desactivar evento</span>
                  <span v-else>▶ Activar evento</span>
                </button>
                <span v-else class="cat-open-note">Categoría sin restricción</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ════════════════════════════════════════════════════
         MODAL: Confirmar eliminación de producto
    ════════════════════════════════════════════════════ -->
    <div v-if="confirmModal.show" class="modal-overlay" @click.self="confirmModal.show = false">
      <div class="modal-card">
        <div class="modal-header">
          <h3>Eliminar producto</h3>
          <button @click="confirmModal.show = false" class="modal-close"><X :size="16" /></button>
        </div>
        <div class="modal-body"><p>¿Eliminar el producto "<strong>{{ confirmModal.title }}</strong>"? Pasará a la papelera.</p></div>
        <div class="modal-footer">
          <button @click="confirmModal.show = false" class="btn-modal btn-secondary">Cancelar</button>
          <button @click="confirmModal.action(); confirmModal.show = false" class="btn-modal btn-danger">Eliminar</button>
        </div>
      </div>
    </div>

    <!-- ════════════════════════════════════════════════════
         MODAL: Rechazar solicitud con comentario opcional
    ════════════════════════════════════════════════════ -->
    <div v-if="rejectModal.show" class="modal-overlay" @click.self="rejectModal.show = false">
      <div class="modal-card">
        <div class="modal-header">
          <h3>Rechazar solicitud</h3>
          <button @click="rejectModal.show = false" class="modal-close"><X :size="16" /></button>
        </div>
        <div class="modal-body">
          <p style="margin:0 0 1rem">Solicitud de <strong>{{ rejectModal.userName }}</strong> para publicar en <strong>{{ rejectModal.categoryName }}</strong>.</p>
          <label class="reject-label">Comentario (opcional — se enviará al estudiante)</label>
          <textarea
            v-model="rejectModal.comment"
            rows="3"
            maxlength="500"
            placeholder="Ej: Tu solicitud no incluye suficiente información sobre el contexto de la venta."
            class="reject-textarea"
          ></textarea>
          <p class="char-count-modal">{{ rejectModal.comment.length }}/500</p>
        </div>
        <div class="modal-footer">
          <button @click="rejectModal.show = false" class="btn-modal btn-secondary">Cancelar</button>
          <button @click="doReject" :disabled="actionLoading === rejectModal.id" class="btn-modal btn-danger">
            <span v-if="actionLoading === rejectModal.id" class="spinner-sm" style="border-top-color:#fff"></span>
            <span v-else>Rechazar</span>
          </button>
        </div>
      </div>
    </div>

    <!-- ════════════════════════════════════════════════════
         MODAL: Revocar permiso aprobado
    ════════════════════════════════════════════════════ -->
    <div v-if="revokeModal.show" class="modal-overlay" @click.self="revokeModal.show = false">
      <div class="modal-card">
        <div class="modal-header">
          <h3>🚫 Revocar permiso</h3>
          <button @click="revokeModal.show = false" class="modal-close"><X :size="16" /></button>
        </div>
        <div class="modal-body">
          <p style="margin:0 0 1rem">
            Vas a revocar el permiso de <strong>{{ revokeModal.userName }}</strong>
            para publicar en <strong>{{ revokeModal.categoryName }}</strong>.
            El estudiante <strong>ya no podrá publicar</strong> en esa categoría
            y recibirá una notificación. Podrá solicitar un nuevo permiso si lo necesita.
          </p>
          <label class="reject-label">Motivo (opcional — se enviará al estudiante)</label>
          <textarea
            v-model="revokeModal.comment"
            rows="3"
            maxlength="500"
            placeholder="Ej: Se detectaron publicaciones que no cumplen con las normas de la categoría."
            class="reject-textarea"
          ></textarea>
          <p class="char-count-modal">{{ revokeModal.comment.length }}/500</p>
        </div>
        <div class="modal-footer">
          <button @click="revokeModal.show = false" class="btn-modal btn-secondary">Cancelar</button>
          <button @click="doRevoke" :disabled="actionLoading === revokeModal.id" class="btn-modal btn-danger">
            <span v-if="actionLoading === revokeModal.id" class="spinner-sm" style="border-top-color:#fff"></span>
            <span v-else>Revocar permiso</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import {
  ShoppingCart, Search, X, AlertTriangle, Store, Trash2, RotateCcw,
  ClipboardList, Tag
} from 'lucide-vue-next'
import { getMarketplaceItems, deleteMarketplaceItem, restoreMarketplaceItem } from '@/services/admin'
import api from '@/services/api'

// ── Tab state ─────────────────────────────────────────────────────────────────
// ── Rol del admin actual ──────────────────────────────────────────────────────
const currentAdminUser = computed(() => {
  try { return JSON.parse(localStorage.getItem('user') || '{}') } catch { return {} }
})
const isUniversidadAdmin = computed(() => {
  const u = currentAdminUser.value
  return Number(u.rol_id) === 2 && u.tipo_admin === 'universidad'
})

// Ambos tipos de admin (RedUT y UTC) tienen acceso completo al marketplace
const activeTab = ref('productos')
const pendingCount = ref(0)

const allTabs = [
  { key: 'productos',   label: 'Productos',   icon: Store },
  { key: 'solicitudes', label: 'Solicitudes',  icon: ClipboardList },
  { key: 'categorias',  label: 'Categorías',   icon: Tag },
]
const tabs = computed(() => allTabs)

watch(activeTab, (tab) => {
  if (tab === 'solicitudes') loadSolicitudes()
  if (tab === 'categorias')  loadCategorias()
})

// ── TAB 1: Productos ─────────────────────────────────────────────────────────
const items = ref([])
const loading = ref(true)
const error = ref(null)
const search = ref('')
const filterStatus = ref('')
const currentPage = ref(1)
const pagination = ref({ current_page: 1, last_page: 1, total: 0 })
const confirmModal = ref({ show: false, title: '', action: () => {} })

let searchTimeout = null
const debouncedLoad = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => { currentPage.value = 1; load() }, 400)
}

const load = async () => {
  loading.value = true; error.value = null
  try {
    const params = { page: currentPage.value }
    if (search.value) params.search = search.value
    if (filterStatus.value) params.status = filterStatus.value
    const res = await getMarketplaceItems(params)
    const data = res.data || res
    items.value = data.data || data
    if (data.last_page) pagination.value = { current_page: data.current_page, last_page: data.last_page, total: data.total }
  } catch (e) {
    error.value = e.response?.data?.message || 'Error al cargar marketplace'
  } finally { loading.value = false }
}

const clearSearch = () => { search.value = ''; load() }
const goToPage = (p) => { currentPage.value = p; load() }

const confirmDelete = (item) => {
  confirmModal.value = { show: true, title: item.titulo, action: () => doDelete(item.id) }
}
const doDelete = async (id) => {
  try { await deleteMarketplaceItem(id); await load() } catch { alert('Error al eliminar') }
}
const doRestore = async (id) => {
  try { await restoreMarketplaceItem(id); await load() } catch { alert('Error al restaurar') }
}

// ── TAB 2: Solicitudes ───────────────────────────────────────────────────────
const solicitudes = ref([])
const solicitudesLoading = ref(false)
const solicitudesError = ref(null)
const solicitudFilter = ref('pendiente')
const solCurrentPage = ref(1)
const solPagination = ref({ current_page: 1, last_page: 1, total: 0 })
const actionLoading = ref(null)

const rejectModal = ref({
  show: false, id: null, userName: '', categoryName: '', comment: ''
})

const loadSolicitudes = async () => {
  solicitudesLoading.value = true; solicitudesError.value = null
  try {
    const res = await api.get('/admin/marketplace/solicitudes', {
      params: { status: solicitudFilter.value, page: solCurrentPage.value }
    })
    const data = res.data.data || res.data
    solicitudes.value = data.data || data
    if (data.last_page) solPagination.value = { current_page: data.current_page, last_page: data.last_page }
    // Update pending badge count
    if (solicitudFilter.value === 'pendiente') {
      pendingCount.value = data.total || solicitudes.value.length
    }
  } catch (e) {
    solicitudesError.value = e.response?.data?.message || 'Error al cargar solicitudes'
  } finally {
    solicitudesLoading.value = false
  }
}

const goToSolPage = (p) => { solCurrentPage.value = p; loadSolicitudes() }

const resolverSolicitud = async (id, decision, comment = '') => {
  actionLoading.value = id
  try {
    await api.put(`/admin/marketplace/solicitudes/${id}/resolver`, {
      decision,
      admin_comment: comment || undefined,
    })
    await loadSolicitudes()
  } catch (e) {
    alert(e.response?.data?.message || 'Error al procesar solicitud')
  } finally {
    actionLoading.value = null
  }
}

const openRejectModal = (sol) => {
  rejectModal.value = {
    show: true,
    id: sol.id,
    userName: `${sol.user?.nombre} ${sol.user?.apellidos || ''}`.trim(),
    categoryName: sol.category?.nombre || '',
    comment: ''
  }
}

const doReject = async () => {
  const { id, comment } = rejectModal.value
  rejectModal.value.show = false
  await resolverSolicitud(id, 'rechazada', comment)
}

// ── Revocar permiso ────────────────────────────────────────────────────────────
const revokeModal = ref({
  show: false, id: null, userName: '', categoryName: '', comment: ''
})

const openRevokeModal = (sol) => {
  revokeModal.value = {
    show: true,
    id: sol.id,
    userName: `${sol.user?.nombre} ${sol.user?.apellidos || ''}`.trim(),
    categoryName: sol.category?.nombre || '',
    comment: ''
  }
}

const doRevoke = async () => {
  const { id, comment } = revokeModal.value
  revokeModal.value.show = false
  actionLoading.value = id
  try {
    await api.put(`/admin/marketplace/solicitudes/${id}/revocar`, {
      admin_comment: comment || undefined,
    })
    await loadSolicitudes()
  } catch (e) {
    alert(e.response?.data?.message || 'Error al revocar el permiso')
  } finally {
    actionLoading.value = null
  }
}

// ── TAB 3: Categorías ─────────────────────────────────────────────────────────
const categorias = ref([])
const categoriasLoading = ref(false)
const categoriasError = ref(null)
const eventoLoading = ref(null)

const loadCategorias = async () => {
  categoriasLoading.value = true; categoriasError.value = null
  try {
    const res = await api.get('/admin/marketplace/categorias')
    categorias.value = res.data.data || res.data
  } catch (e) {
    categoriasError.value = e.response?.data?.message || 'Error al cargar categorías'
  } finally {
    categoriasLoading.value = false
  }
}

const toggleEvento = async (cat) => {
  eventoLoading.value = cat.id
  try {
    const res = await api.post(`/admin/marketplace/categorias/${cat.id}/toggle-evento`)
    // Update inline without reloading the whole list
    cat.evento_activo = res.data.evento_activo
    // Also refresh pending count badges
    await loadCategorias()
  } catch (e) {
    alert(e.response?.data?.message || 'Error al cambiar el modo evento')
  } finally {
    eventoLoading.value = null
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const getAvatar = (user) => {
  if (!user?.foto) return '/avatar-default.svg'
  if (user.foto.startsWith('http')) return user.foto
  const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
  return `${base}/media/file?path=${user.foto}`
}
const getProductImg = (item) => {
  if (item.images && item.images.length > 0 && item.images[0].imagen_url) {
    const path = item.images[0].imagen_url
    if (path.startsWith('http')) return path
    const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
    return `${base}/media/file?path=${path}`
  }
  if (!item.imagen) return '/placeholder-product.svg'
  if (item.imagen.startsWith('http')) return item.imagen
  const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
  return `${base}/media/file?path=${item.imagen}`
}
const formatPrice = (p) => p != null ? `$${Number(p).toLocaleString('es-MX', { minimumFractionDigits: 2 })}` : '—'
const formatDate = (d) => d ? new Date(d).toLocaleDateString('es-MX') : '—'

// ── Init ──────────────────────────────────────────────────────────────────────
onMounted(async () => {
  // Ambos tipos de admin arrancan en Productos
  load()
  // Load pending count for tab badge
  try {
    const res = await api.get('/admin/marketplace/solicitudes', { params: { status: 'pendiente', per_page: 1 } })
    const data = res.data.data !== undefined ? res.data : res.data
    pendingCount.value = (data.data?.total ?? data.total) || 0
  } catch {}
})
</script>

<style scoped>
.admin-marketplace { padding: 1.5rem; }
.page-header { margin-bottom: 1.5rem; }
.page-title { font-size: 1.8rem; font-weight: 800; color: var(--text-main); margin: 0; }
.page-subtitle { color: var(--text-secondary); margin: 0.25rem 0 0; font-size: 0.95rem; }

/* ── Tabs ── */
.tab-nav {
  display: flex; gap: 0.25rem; margin-bottom: 1.25rem;
  border-bottom: 2px solid var(--border-color);
  padding-bottom: 0;
}
.tab-btn {
  display: flex; align-items: center; gap: 0.45rem;
  padding: 0.65rem 1.1rem; border: none; border-radius: 8px 8px 0 0;
  background: transparent; color: var(--text-secondary); font-weight: 600;
  font-size: 0.9rem; cursor: pointer; transition: all 0.15s; position: relative;
}
.tab-btn:hover { background: var(--hover-bg); color: var(--text-main); }
.tab-btn.active {
  background: var(--bg-card); color: var(--primary-color);
  border: 2px solid var(--border-color); border-bottom: 2px solid var(--bg-card);
  margin-bottom: -2px;
}
.tab-icon { opacity: 0.75; }
.tab-badge {
  background: #e41e3f; color: white; font-size: 0.7rem; font-weight: 700;
  border-radius: 99px; padding: 0.1rem 0.45rem; min-width: 18px; text-align: center;
}

/* ── Filters ── */
.filters-bar { display: flex; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap; align-items: center; }
.search-wrap { position: relative; flex: 1; min-width: 250px; }
.search-icon-inner { position: absolute; left: 0.75rem; top: 50%; transform: translateY(-50%); pointer-events: none; color: var(--text-secondary); }
.search-input { width: 100%; padding: 0.6rem 2.5rem 0.6rem 2.25rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-main); font-size: 0.9rem; box-sizing: border-box; }
.search-input:focus { outline: none; border-color: var(--primary-color); }
.clear-btn { position: absolute; right: 0.75rem; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: var(--text-secondary); }
.filter-select { padding: 0.6rem 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-main); cursor: pointer; }
.filter-hint { font-size: 0.82rem; color: var(--text-secondary); }

/* ── Card ── */
.table-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.06); padding: 1.5rem; }
.table-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem 2rem; gap: 1rem; color: var(--text-secondary); }
.empty-icon-svg { opacity: 0.2; color: var(--text-secondary); display: block; margin: 0 auto; }
.title-icon { display: inline-block; vertical-align: middle; margin-right: 0.4rem; color: var(--primary-color); }
.spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-top-color: var(--primary-color); border-radius: 50%; animation: spin 0.8s linear infinite; }
.spinner-sm { display: inline-block; width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.35); border-top-color: white; border-radius: 50%; animation: spin 0.7s linear infinite; vertical-align: middle; }
@keyframes spin { to { transform: rotate(360deg); } }
.btn-retry { padding: 0.5rem 1.25rem; background: var(--primary-color); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; }

/* ── Products grid ── */
.products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1rem; }
.product-card { border: 1px solid var(--border-color); border-radius: 12px; overflow: hidden; background: var(--bg-layout); transition: box-shadow 0.2s; }
.product-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.1); }
.product-deleted { opacity: 0.55; }
.product-img-wrap { position: relative; }
.product-img { width: 100%; height: 140px; object-fit: cover; background: var(--border-color); display: block; }
.product-badge { position: absolute; top: 0.5rem; right: 0.5rem; padding: 0.2rem 0.6rem; border-radius: 20px; font-size: 0.72rem; font-weight: 700; }
.badge-active { background: rgba(39,174,96,0.9); color: white; }
.badge-sold { background: rgba(52,152,219,0.9); color: white; }
.badge-deleted { background: rgba(231,76,60,0.9); color: white; }
.product-info { padding: 0.75rem; }
.product-title { font-weight: 600; color: var(--text-main); margin: 0 0 0.25rem; font-size: 0.9rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.product-price { font-weight: 700; color: var(--primary-color); margin: 0 0 0.4rem; font-size: 1rem; }
.product-seller { display: flex; align-items: center; gap: 0.4rem; margin: 0 0 0.25rem; font-size: 0.8rem; color: var(--text-secondary); }
.seller-thumb { width: 20px; height: 20px; border-radius: 50%; object-fit: cover; }
.product-date { font-size: 0.75rem; color: var(--text-secondary); margin: 0; }
.product-actions { padding: 0.6rem 0.75rem; border-top: 1px solid var(--border-color); display: flex; gap: 0.5rem; }
.action-btn { flex: 1; padding: 0.4rem; border: none; border-radius: 6px; cursor: pointer; font-size: 0.8rem; font-weight: 600; transition: opacity 0.2s; }
.action-btn:hover { opacity: 0.8; }
.btn-delete { background: rgba(231,76,60,0.12); color: #e74c3c; }
.btn-restore { background: rgba(39,174,96,0.12); color: #27ae60; }

/* ── Solicitudes ── */
.solicitudes-list { display: flex; flex-direction: column; gap: 1rem; }
.solicitud-card { border: 1px solid var(--border-color); border-radius: 12px; padding: 1.1rem; background: var(--bg-layout); }
.sol-user { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.6rem; }
.sol-avatar { width: 38px; height: 38px; border-radius: 50%; object-fit: cover; border: 2px solid var(--border-color); }
.sol-user-info { flex: 1; }
.sol-name { font-weight: 700; color: var(--text-main); margin: 0; font-size: 0.92rem; }
.sol-username { font-size: 0.8rem; color: var(--text-secondary); margin: 0; }
.sol-meta { display: flex; align-items: center; gap: 0.65rem; flex-wrap: wrap; margin-bottom: 0.75rem; }
.sol-category { font-size: 0.82rem; font-weight: 600; color: var(--text-main); }
.sol-date { font-size: 0.8rem; color: var(--text-secondary); }
.sol-status { font-size: 0.78rem; font-weight: 700; padding: 0.15rem 0.55rem; border-radius: 20px; }
.status-pendiente { background: rgba(245,158,11,0.15); color: #b45309; }
.status-aprobada  { background: rgba(16,185,129,0.12); color: #065f46; }
.status-rechazada { background: rgba(239,68,68,0.1);  color: #b91c1c; }
.status-revocada  { background: rgba(107,114,128,0.12); color: #374151; }
.sol-razon { margin-bottom: 0.5rem; }
.sol-comment { margin-bottom: 0.5rem; padding: 0.5rem 0.75rem; background: var(--hover-bg); border-radius: 6px; }
.sol-razon-label { font-size: 0.78rem; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.04em; margin: 0 0 0.2rem; }
.sol-razon-text { font-size: 0.88rem; color: var(--text-main); margin: 0; line-height: 1.6; }
.sol-actions { display: flex; gap: 0.65rem; margin-top: 0.75rem; }
.sol-btn { padding: 0.45rem 1.1rem; border: none; border-radius: 8px; font-weight: 700; font-size: 0.85rem; cursor: pointer; display: flex; align-items: center; gap: 0.4rem; transition: opacity 0.15s; }
.sol-btn:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-aprobar { background: rgba(16,185,129,0.15); color: #065f46; border: 1px solid rgba(16,185,129,0.3); }
.btn-aprobar:hover:not(:disabled) { background: rgba(16,185,129,0.25); }
.btn-rechazar { background: rgba(239,68,68,0.1); color: #b91c1c; border: 1px solid rgba(239,68,68,0.25); }
.btn-rechazar:hover:not(:disabled) { background: rgba(239,68,68,0.18); }
.btn-revocar  { background: rgba(107,114,128,0.12); color: #374151; border: 1px solid rgba(107,114,128,0.3); }
.btn-revocar:hover:not(:disabled)  { background: rgba(107,114,128,0.22); }

/* ── Categorías ── */
.cat-info-box {
  background: rgba(1,95,89,0.08); border: 1px solid rgba(1,95,89,0.2);
  border-radius: 8px; padding: 0.85rem 1rem; margin-bottom: 1.25rem;
}
.cat-info-box p { margin: 0; font-size: 0.87rem; color: var(--text-secondary); line-height: 1.6; }

.categorias-list { display: flex; flex-direction: column; gap: 0.75rem; }
.cat-row {
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  border: 1px solid var(--border-color); border-radius: 10px; padding: 1rem 1.1rem;
  background: var(--bg-layout); flex-wrap: wrap;
}
.cat-info { flex: 1; min-width: 200px; }
.cat-nombre { font-weight: 700; color: var(--text-main); margin: 0 0 0.4rem; font-size: 0.95rem; }
.cat-tags { display: flex; gap: 0.4rem; flex-wrap: wrap; margin-bottom: 0.35rem; }
.cat-tag { padding: 0.15rem 0.55rem; border-radius: 20px; font-size: 0.75rem; font-weight: 600; }
.tag-restricted { background: rgba(100,100,150,0.12); color: var(--text-secondary); }
.tag-open       { background: rgba(16,185,129,0.1);  color: #065f46; }
.tag-evento     { background: rgba(245,158,11,0.15); color: #92400e; }
.tag-pending    { background: rgba(239,68,68,0.12);  color: #b91c1c; }
.cat-products { font-size: 0.8rem; color: var(--text-secondary); margin: 0; }
.cat-actions { flex-shrink: 0; }
.btn-evento {
  padding: 0.5rem 1.1rem; border: none; border-radius: 8px; font-weight: 700;
  font-size: 0.84rem; cursor: pointer; display: flex; align-items: center; gap: 0.4rem;
  transition: opacity 0.15s;
}
.btn-evento:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-evento-on  { background: var(--primary-color); color: white; }
.btn-evento-on:hover:not(:disabled)  { opacity: 0.88; }
.btn-evento-off { background: rgba(239,68,68,0.1); color: #b91c1c; border: 1px solid rgba(239,68,68,0.25); }
.btn-evento-off:hover:not(:disabled) { background: rgba(239,68,68,0.18); }
.cat-open-note { font-size: 0.82rem; color: var(--text-secondary); }

/* ── Pagination ── */
.pagination { display: flex; align-items: center; justify-content: space-between; padding: 1rem 0; gap: 1rem; flex-wrap: wrap; }
.page-btn { padding: 0.5rem 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-main); font-weight: 600; cursor: pointer; }
.page-btn:hover:not(:disabled) { background: var(--primary-color); color: white; border-color: var(--primary-color); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.page-info { color: var(--text-secondary); font-size: 0.9rem; }

/* ── Modals ── */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 1rem; }
.modal-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; width: 100%; max-width: 440px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
.modal-header { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border-color); }
.modal-header h3 { margin: 0; font-size: 1.1rem; color: var(--text-main); }
.modal-close { background: none; border: none; font-size: 1.2rem; cursor: pointer; color: var(--text-secondary); }
.modal-body { padding: 1.5rem; }
.modal-body p { color: var(--text-secondary); margin: 0; }
.modal-footer { display: flex; gap: 0.75rem; justify-content: flex-end; padding: 1rem 1.5rem; border-top: 1px solid var(--border-color); }
.btn-modal { padding: 0.55rem 1.25rem; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 0.4rem; }
.btn-danger { background: #e74c3c; color: white; }
.btn-secondary { background: var(--bg-layout); color: var(--text-main); border: 1px solid var(--border-color); }

.reject-label { display: block; font-weight: 600; font-size: 0.87rem; color: var(--text-main); margin-bottom: 0.4rem; }
.reject-textarea {
  width: 100%; padding: 0.65rem 0.75rem; border: 1px solid var(--border-color);
  border-radius: 8px; background: var(--bg-layout); color: var(--text-main);
  font-family: inherit; font-size: 0.9rem; resize: vertical; box-sizing: border-box;
}
.reject-textarea:focus { outline: none; border-color: var(--primary-color); }
.char-count-modal { font-size: 0.76rem; color: var(--text-secondary); text-align: right; margin: 0.2rem 0 0; }

@media (max-width: 768px) { .admin-marketplace { padding: 1rem; } }
</style>
