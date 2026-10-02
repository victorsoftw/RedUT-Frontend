<!-- frontend/src/views/admin/AdminMarketplace.vue -->
<template>
  <div class="admin-marketplace">
    <div class="page-header">
      <h1 class="page-title"><ShoppingCart :size="22" class="title-icon" /> Moderación de Marketplace</h1>
      <p class="page-subtitle">Gestiona los productos publicados en el mercado estudiantil</p>
    </div>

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
      <div v-else-if="error" class="table-state"><p><AlertTriangle :size="15" style="vertical-align:middle;margin-right:0.35rem" />{{ error }}</p><button @click="load" class="btn-retry">Reintentar</button></div>
      <div v-else-if="items.length === 0" class="table-state"><Store :size="48" class="empty-icon-svg" /><p>No se encontraron productos.</p></div>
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
              <button v-if="!item.deleted_at" @click="confirmDelete(item)" class="action-btn btn-delete"><Trash2 :size="13" style="vertical-align:middle;margin-right:0.3rem" />Eliminar</button>
              <button v-else @click="doRestore(item.id)" class="action-btn btn-restore"><RotateCcw :size="13" style="vertical-align:middle;margin-right:0.3rem" />Restaurar</button>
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

    <!-- Modal -->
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
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ShoppingCart, Search, X, AlertTriangle, Store, Trash2, RotateCcw } from 'lucide-vue-next'
import { getMarketplaceItems, deleteMarketplaceItem, restoreMarketplaceItem } from '@/services/admin'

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

const getAvatar = (user) => {
  if (!user?.foto) return '/avatar-default.svg'
  if (user.foto.startsWith('http')) return user.foto
  const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
  return `${base}/storage/${user.foto}`
}
const getProductImg = (item) => {
  if (item.images && item.images.length > 0 && item.images[0].imagen_url) {
    const path = item.images[0].imagen_url;
    if (path.startsWith('http')) return path;
    const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000';
    return `${base}/storage/${path}`;
  }
  if (!item.imagen) return '/placeholder-product.svg'
  if (item.imagen.startsWith('http')) return item.imagen
  const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
  return `${base}/storage/${item.imagen}`
}
const formatPrice = (p) => p != null ? `$${Number(p).toLocaleString('es-MX', { minimumFractionDigits: 2 })}` : '—'
const formatDate = (d) => d ? new Date(d).toLocaleDateString('es-MX') : '—'

onMounted(load)
</script>

<style scoped>
.admin-marketplace { padding: 1.5rem; }
.page-header { margin-bottom: 1.5rem; }
.page-title { font-size: 1.8rem; font-weight: 800; color: var(--text-main); margin: 0; }
.page-subtitle { color: var(--text-secondary); margin: 0.25rem 0 0; font-size: 0.95rem; }
.filters-bar { display: flex; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap; }
.search-wrap { position: relative; flex: 1; min-width: 250px; }
.search-icon-inner { position: absolute; left: 0.75rem; top: 50%; transform: translateY(-50%); pointer-events: none; color: var(--text-secondary); }
.search-input { width: 100%; padding: 0.6rem 2.5rem 0.6rem 2.25rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-main); font-size: 0.9rem; }
.search-input:focus { outline: none; border-color: var(--primary-color); }
.clear-btn { position: absolute; right: 0.75rem; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: var(--text-secondary); }
.filter-select { padding: 0.6rem 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-main); cursor: pointer; }
.table-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.06); padding: 1.5rem; }
.table-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem 2rem; gap: 1rem; color: var(--text-secondary); }
.empty-icon-svg { opacity: 0.2; color: var(--text-secondary); display: block; margin: 0 auto; }
.title-icon { display: inline-block; vertical-align: middle; margin-right: 0.4rem; color: var(--primary-color); }
.spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-top-color: var(--primary-color); border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.btn-retry { padding: 0.5rem 1.25rem; background: var(--primary-color); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; }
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
.pagination { display: flex; align-items: center; justify-content: space-between; padding: 1rem 0; gap: 1rem; flex-wrap: wrap; }
.page-btn { padding: 0.5rem 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-card); color: var(--text-main); font-weight: 600; cursor: pointer; }
.page-btn:hover:not(:disabled) { background: var(--primary-color); color: white; border-color: var(--primary-color); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.page-info { color: var(--text-secondary); font-size: 0.9rem; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 1rem; }
.modal-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; width: 100%; max-width: 420px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
.modal-header { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border-color); }
.modal-header h3 { margin: 0; font-size: 1.1rem; color: var(--text-main); }
.modal-close { background: none; border: none; font-size: 1.2rem; cursor: pointer; color: var(--text-secondary); }
.modal-body { padding: 1.5rem; }
.modal-body p { color: var(--text-secondary); margin: 0; }
.modal-footer { display: flex; gap: 0.75rem; justify-content: flex-end; padding: 1rem 1.5rem; border-top: 1px solid var(--border-color); }
.btn-modal { padding: 0.55rem 1.25rem; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
.btn-danger { background: #e74c3c; color: white; }
.btn-secondary { background: var(--bg-layout); color: var(--text-main); border: 1px solid var(--border-color); }
@media (max-width: 768px) { .admin-marketplace { padding: 1rem; } }
</style>



