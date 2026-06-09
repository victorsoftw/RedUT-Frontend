<!-- frontend/src/views/MarketplaceView.vue -->
<template>
  <div class="marketplace-page">
    <div class="marketplace-header">
      <div class="header-content">
        <h2>Marketplace Universitario</h2>
        <p>Compra, vende e impulsa el comercio dentro de la universidad.</p>
      </div>
      <button class="btn-create" @click="showCreateModal = true">
        <Plus class="inline-icon w-5 h-5" /> Publicar Artículo
      </button>
    </div>

    <div class="marketplace-layout">
      <!-- Sidebar de Categorías -->
      <aside class="sidebar-categories">
        <div class="sidebar-top">
          <div class="header-cats" @click="showMobileCats = !showMobileCats">
            <h3>Categorías</h3>
            <span class="mobile-only toggle-icon">{{ showMobileCats ? '▲' : '▼' }}</span>
          </div>
          <div class="market-search">
            <Search class="search-icon w-4 h-4" />
            <input type="text" v-model="filters.query" @input="debouncedSearch" placeholder="Buscar en Marketplace..." />
          </div>
        </div>
        <ul class="category-list" :class="{ 'mobile-hidden': !showMobileCats }">
          <li :class="{ active: filters.category === '' }" @click="setCategory('')">
            <span class="emoji"><ShoppingBag class="w-5 h-5" /></span> Todo
          </li>
          <li :class="{ active: filters.category === 'my-products' }" @click="setCategory('my-products')">
            <span class="emoji"><Package class="w-5 h-5" /></span> Mis Productos
          </li>
          <li :class="{ active: filters.category === 'saved' }" @click="setCategory('saved')">
            <span class="emoji"><Bookmark class="w-5 h-5" /></span> Guardados
          </li>
          <li :class="{ active: filters.category === '1' }" @click="setCategory('1')">
            <span class="emoji"><Utensils class="w-5 h-5" /></span> Alimentos y Bebidas
          </li>
          <li :class="{ active: filters.category === '2' }" @click="setCategory('2')">
            <span class="emoji"><BookOpen class="w-5 h-5" /></span> Tutorías y Asesorías
          </li>
          <li :class="{ active: filters.category === '3' }" @click="setCategory('3')">
            <span class="emoji"><Pencil class="w-5 h-5" /></span> Material Escolar / Apuntes
          </li>
          <li :class="{ active: filters.category === '4' }" @click="setCategory('4')">
            <span class="emoji"><Laptop class="w-5 h-5" /></span> Electrónica y Software
          </li>
          <li :class="{ active: filters.category === '5' }" @click="setCategory('5')">
            <span class="emoji"><Shirt class="w-5 h-5" /></span> Ropa y Calzado
          </li>
          <li :class="{ active: filters.category === '6' }" @click="setCategory('6')">
            <span class="emoji"><Wrench class="w-5 h-5" /></span> Servicios Generales
          </li>
          <li :class="{ active: filters.category === '7' }" @click="setCategory('7')">
            <span class="emoji"><Car class="w-5 h-5" /></span> Transporte / Taxis
          </li>
          <li :class="{ active: filters.category === '8' }" @click="setCategory('8')">
            <span class="emoji"><Home class="w-5 h-5" /></span> Hospedaje / Foranéos
          </li>
          <li :class="{ active: filters.category === '9' }" @click="setCategory('9')">
            <span class="emoji"><Palette class="w-5 h-5" /></span> Manualidades
          </li>
          <li :class="{ active: filters.category === '10' }" @click="setCategory('10')">
            <span class="emoji"><Package class="w-5 h-5" /></span> Otros
          </li>
        </ul>
      </aside>

      <!-- Grilla de Productos -->
      <main class="products-main">
        <div v-if="loading" class="loading-state">
          <div class="spinner"></div>
          <p>Cargando productos...</p>
        </div>

        <div v-else-if="products.length > 0" class="products-grid">
          <div class="product-card" v-for="product in products" :key="product.id" @click="openProductDetail(product)">
            <div class="product-image-wrapper">
              <img :src="(product.images || product.fotos)?.[0] || '/default-product.png'" class="product-image" />
              <div v-if="product.status === 'sold' || product.estado === 'vendido'" class="badge-sold">VENDIDO</div>
            </div>
            <div class="product-info">
              <span class="product-price">${{ formatPrice(product.price || product.precio) }} MXN</span>
              <h4 class="product-title">{{ product.title || product.titulo }}</h4>
              <p class="product-location">{{ product.category || product.categoria }}</p>
            </div>
          </div>
        </div>

        <div v-else class="empty-state">
          <div class="empty-icon"><Store class="w-16 h-16 inline-icon" /></div>
          <h3>Aún no hay productos</h3>
          <p>Sé el primero en vender algo en esta categoría.</p>
        </div>
      </main>
    </div>

    <!-- Modal de Creación -->
    <Teleport to="body">
      <CreateProductModal 
        v-if="showCreateModal" 
        @close="showCreateModal = false" 
        @created="handleProductCreated"
      />
      <ProductDetailModal
        v-if="selectedProduct"
        :product="selectedProduct"
        @close="selectedProduct = null"
        @updated="loadData"
        @deleted="loadData"
      />
    </Teleport>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getProducts, getMyProducts, getSavedProducts } from '@/services/marketplace'
import CreateProductModal from '@/components/Marketplace/CreateProductModal.vue'
import ProductDetailModal from '@/components/Marketplace/ProductDetailModal.vue'
import { Plus, Search, ShoppingBag, Package, Bookmark, Utensils, BookOpen, Pencil, Laptop, Shirt, Wrench, Car, Home, Palette, Store } from 'lucide-vue-next'

const products = ref([])
const loading = ref(true)
const showCreateModal = ref(false)
const selectedProduct = ref(null)
const showMobileCats = ref(false)

const filters = ref({
  category: '',
  query: ''
})

let searchTimeout = null
const debouncedSearch = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    loadData()
  }, 400)
}

const loadData = async () => {
  loading.value = true
  try {
    if (filters.value.category === 'my-products') {
      const data = await getMyProducts()
      products.value = data || []
    } else if (filters.value.category === 'saved') {
      const data = await getSavedProducts()
      products.value = data || []
    } else {
      const apiFilters = {
        search: filters.value.query,
        category_id: filters.value.category || ''
      }
      const data = await getProducts(apiFilters)
      products.value = data.data || data.products || []
    }
  } catch (error) {
    console.error('Error fetching marketplace products:', error)
  } finally {
    loading.value = false
  }
}

const setCategory = (cat) => {
  filters.value.category = cat
  showMobileCats.value = false // close on select in mobile
  loadData()
}

const formatPrice = (price) => {
  return Number(price).toLocaleString('es-MX', { minimumFractionDigits: 2 })
}

const openProductDetail = (product) => {
  selectedProduct.value = product
}

const handleProductCreated = () => {
  // Recargar
  loadData()
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.marketplace-page {
  width: 100%;
  margin: 0 auto;
  padding-bottom: 3rem;
}

.marketplace-header {
  background: linear-gradient(135deg, #03837b, #008775);
  border-radius: 12px;
  padding: 2.5rem 3rem;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  box-shadow: 0 4px 15px rgba(0, 180, 157, 0.3);
}

.header-content h2 {
  margin: 0 0 0.5rem 0;
  font-size: 2rem;
}

.header-content p {
  margin: 0;
  font-size: 1.1rem;
  opacity: 0.9;
}

.btn-create {
  background: white;
  color: #03837b;
  border: none;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  font-weight: bold;
  font-size: 1rem;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  flex-shrink: 0;
}

.btn-create:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(0,0,0,0.15);
}

.marketplace-layout {
  display: flex;
  gap: 2rem;
  align-items: flex-start;
}

/* Sidebar */
.sidebar-categories {
  width: 280px;
  background: var(--bg-card);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px var(--shadow-color);
  border: 1px solid var(--border-color);
  position: sticky;
  top: 90px;
  flex-shrink: 0;
}

.sidebar-top {
  margin-bottom: 1.5rem;
}

.header-cats {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.sidebar-categories h3 {
  margin: 0;
  font-size: 1.2rem;
  color: var(--text-main);
}

.mobile-only {
  display: none;
}

.market-search {
  display: flex;
  align-items: center;
  background: var(--hover-bg);
  border-radius: 20px;
  padding: 0.5rem 1rem;
}

.market-search .search-icon {
  margin-right: 0.5rem;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.market-search input {
  border: none;
  background: transparent;
  width: 100%;
  font-size: 0.95rem;
  color: var(--text-main);
  outline: none;
}

.category-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.category-list li {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  cursor: pointer;
  border-radius: 8px;
  transition: background 0.2s;
  color: var(--text-main);
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.category-list li:hover {
  background: var(--hover-bg);
}

.category-list li.active {
  background: rgba(0, 180, 157, 0.1);
  color: #03837b;
}

.category-list li .emoji {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Main Grid */
.products-main {
  flex: 1;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1.5rem;
}

.product-card {
  background: var(--bg-card);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 3px var(--shadow-color);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  border: 1px solid var(--border-color);
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0,0,0,0.1);
}

.product-image-wrapper {
  width: 100%;
  height: 200px;
  position: relative;
  background: var(--hover-bg);
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.badge-sold {
  position: absolute;
  top: 10px;
  right: 10px;
  background: #1c1e21;
  color: white;
  font-weight: bold;
  font-size: 0.7rem;
  padding: 0.3rem 0.6rem;
  border-radius: 6px;
}

.product-info {
  padding: 1rem;
}

.product-price {
  display: block;
  font-size: 1.25rem;
  font-weight: bold;
  color: var(--text-main);
  margin-bottom: 0.25rem;
}

.product-title {
  margin: 0 0 0.5rem 0;
  font-size: 1rem;
  font-weight: 500;
  color: var(--text-main);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.product-location {
  margin: 0;
  font-size: 0.8rem;
  color: var(--text-secondary);
}

/* Loading & Empty state */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem;
  color: var(--text-secondary);
}
.spinner { width: 40px; height: 40px;  border: 4px solid var(--border-color); border-top-color: var(--primary-color); border-radius: 50%; animation: spin 1s linear infinite; margin-bottom: 1rem;}
@keyframes spin { to { transform: rotate(360deg); } }

.empty-state { text-align: center; padding: 4rem; color: var(--text-secondary); }
.empty-icon { font-size: 4rem; margin-bottom: 1rem; opacity: 0.6; }
.empty-state h3 { margin: 0 0 0.5rem 0; }

@media (max-width: 768px) {
  .marketplace-layout { flex-direction: column; }
  .sidebar-categories { width: 100%; position: static; padding: 1rem; }
  .marketplace-header { flex-direction: column; text-align: center; gap: 1rem; padding: 1.5rem; }
  
  .mobile-only { display: block; font-size: 1.2rem; color: var(--text-secondary); cursor: pointer; }
  .header-cats { cursor: pointer; }
  .category-list.mobile-hidden { display: none; }
  
  .products-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.5rem;
  }
  .product-image-wrapper { height: 140px; }
  .product-info { padding: 0.5rem; }
  .product-price { font-size: 1.1rem; }
  .product-title { font-size: 0.9rem; }
  .product-location { font-size: 0.75rem; }
}

.w-4 { width: 1rem; }
.h-4 { height: 1rem; }
.w-5 { width: 1.25rem; }
.h-5 { height: 1.25rem; }
.w-16 { width: 4rem; }
.h-16 { height: 4rem; }
.inline-icon { display: inline-block; vertical-align: middle; margin-top: -2px; margin-right: 4px; }
</style>



