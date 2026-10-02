<template>
  <div class="mercado-ut-view">
    <!-- Header -->
    <div class="view-header">
      <div class="header-brand">
        <GraduationCap class="brand-icon" />
        <div>
          <h1 class="view-title">Mercado UT</h1>
          <p class="view-subtitle">Productos oficiales de tu institución</p>
        </div>
      </div>
    </div>

    <!-- Búsqueda + categorías -->
    <div class="search-section">
      <div class="search-wrapper">
        <Search class="search-icon" />
        <input v-model="search" type="text" placeholder="Buscar producto..." class="search-input" @input="onSearch" />
      </div>
    </div>

    <div class="category-pills">
      <button
        v-for="cat in [{ id: '', nombre: 'Todos' }, ...categorias]"
        :key="cat.id"
        class="pill"
        :class="{ active: activeCat === cat.id }"
        @click="selectCat(cat.id)"
      >{{ cat.nombre }}</button>
    </div>

    <!-- Estado de carga -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <span>Cargando productos...</span>
    </div>

    <div v-else-if="products.length === 0" class="empty-state">
      <Package class="empty-icon" />
      <h3>No hay productos disponibles</h3>
      <p>Por el momento no hay productos en esta categoría.</p>
    </div>

    <!-- Grid de productos -->
    <div v-else class="products-grid">
      <div v-for="product in products" :key="product.id" class="product-card" @click="openDetail(product)">
        <div class="card-image-wrap">
          <img v-if="product.imagenes?.length" :src="product.imagenes[0].url" :alt="product.titulo" class="card-img" />
          <div v-else class="card-no-img"><Package class="no-img-icon" /></div>
          <span v-if="product.imagenes?.length > 1" class="img-count">
            <ImageIcon class="img-count-icon" /> {{ product.imagenes.length }}
          </span>
        </div>
        <div class="card-body">
          <span class="card-cat">{{ catLabel(product.categoria) }}</span>
          <h3 class="card-title">{{ product.titulo }}</h3>
          <p class="card-desc">{{ product.descripcion }}</p>
          <div class="card-footer">
            <span class="card-price">${{ formatPrice(product.precio) }}</span>
            <span v-if="product.stock !== null" class="card-stock">
              {{ product.stock > 0 ? `${product.stock} disponibles` : 'Agotado' }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- ── MODAL: Detalle de producto ──────────────────────────── -->
    <Teleport to="body">
      <div v-if="showDetail && activeProduct" class="modal-backdrop" @click.self="closeDetail">
        <div class="modal-detail">
          <button class="modal-close-btn" @click="closeDetail"><X /></button>

          <!-- Galería de imágenes -->
          <div class="detail-gallery" v-if="activeProduct.imagenes?.length">
            <img :src="activeProduct.imagenes[galleryIdx]?.url" class="gallery-main-img" :alt="activeProduct.titulo" />
            <div v-if="activeProduct.imagenes.length > 1" class="gallery-thumbs">
              <img
                v-for="(img, i) in activeProduct.imagenes"
                :key="img.id"
                :src="img.url"
                class="gallery-thumb"
                :class="{ active: i === galleryIdx }"
                @click="galleryIdx = i"
              />
            </div>
          </div>
          <div v-else class="detail-no-img"><Package class="no-img-icon-lg" /></div>

          <div class="detail-content">
            <div class="detail-header">
              <div>
                <span class="detail-cat">{{ catLabel(activeProduct.categoria) }}</span>
                <h2 class="detail-title">{{ activeProduct.titulo }}</h2>
                <p class="detail-price">${{ formatPrice(activeProduct.precio) }}</p>
              </div>
              <div class="detail-meta">
                <span v-if="activeProduct.stock !== null" class="meta-stock" :class="activeProduct.stock === 0 ? 'out' : ''">
                  {{ activeProduct.stock === 0 ? 'Agotado' : `${activeProduct.stock} en stock` }}
                </span>
                <span class="meta-views"><Eye class="meta-icon" /> {{ activeProduct.vistas }} vistas</span>
              </div>
            </div>

            <div class="detail-desc">
              <h4>Descripción</h4>
              <p>{{ activeProduct.descripcion }}</p>
            </div>

            <div v-if="activeProduct.coordinador" class="detail-coord">
              <img v-if="activeProduct.coordinador.foto" :src="activeProduct.coordinador.foto" class="coord-avatar" />
              <div v-else class="coord-avatar-placeholder"><User2 /></div>
              <div>
                <span class="coord-label">Publicado por</span>
                <strong>{{ activeProduct.coordinador.nombre }}</strong>
              </div>
            </div>

            <!-- Sección de preguntas -->
            <div class="qa-section">
              <h4 class="qa-title">Preguntas y respuestas</h4>

              <!-- Hacer pregunta -->
              <div class="ask-form">
                <textarea
                  v-model="newQuestion"
                  rows="2"
                  placeholder="¿Tienes alguna duda sobre este producto?"
                  class="ask-textarea"
                  maxlength="500"
                ></textarea>
                <div class="ask-footer">
                  <span class="char-count">{{ newQuestion.length }}/500</span>
                  <button class="btn-ask" :disabled="!newQuestion.trim() || askLoading" @click="sendQuestion">
                    <span v-if="askLoading" class="spinner-sm"></span>
                    <Send v-else class="ask-icon" />
                    Preguntar
                  </button>
                </div>
              </div>
              <div v-if="askError" class="ask-error">{{ askError }}</div>

              <!-- Lista de Q&A -->
              <div v-if="detailLoading" class="loading-state-sm">
                <div class="spinner"></div>
              </div>
              <div v-else-if="activeProduct.preguntas?.length === 0" class="no-qa">
                <MessageCircle class="no-qa-icon" />
                <p>Sé el primero en preguntar</p>
              </div>
              <div v-else class="qa-list">
                <div v-for="q in activeProduct.preguntas" :key="q.id" class="qa-item">
                  <div class="q-row">
                    <HelpCircle class="q-icon" />
                    <div>
                      <p class="q-text">{{ q.pregunta }}</p>
                      <span class="q-date">{{ formatDate(q.created_at) }}</span>
                    </div>
                  </div>
                  <div v-if="q.respuesta" class="a-row">
                    <CheckCircle class="a-icon" />
                    <div>
                      <p class="a-text">{{ q.respuesta }}</p>
                      <span class="a-date">Respondido {{ formatDate(q.respondido_at) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import {
  GraduationCap, Search, Package, X, ImageIcon, Eye, User2,
  Send, MessageCircle, HelpCircle, CheckCircle
} from 'lucide-vue-next'
import { getPublicUTProducts, getPublicUTProduct, askUTQuestion, getUTCategories } from '@/services/mercadoUT'

// ── Estado ──────────────────────────────────────────────────────
const products   = ref([])
const loading    = ref(true)
const search     = ref('')
const activeCat  = ref('')
let searchTimeout = null

const categorias = ref([])

async function fetchCategories() {
  try {
    const res = await getUTCategories()
    categorias.value = res.data || []
  } catch (e) {
    console.error('Error cargando categorías:', e)
  }
}

async function fetchProducts() {
  loading.value = true
  try {
    const params = {}
    if (search.value)    params.search    = search.value
    if (activeCat.value) params.categoria_id = activeCat.value
    const res = await getPublicUTProducts(params)
    products.value = res.data || []
  } catch (e) {
    console.error('Error cargando mercado UT:', e)
  } finally {
    loading.value = false
  }
}

function onSearch() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(fetchProducts, 350)
}

function selectCat(val) {
  activeCat.value = val
  fetchProducts()
}

// ── Detalle ─────────────────────────────────────────────────────
const showDetail    = ref(false)
const activeProduct = ref(null)
const galleryIdx    = ref(0)
const detailLoading = ref(false)

async function openDetail(product) {
  activeProduct.value = { ...product, preguntas: [] }
  galleryIdx.value = 0
  showDetail.value = true
  detailLoading.value = true
  try {
    const res = await getPublicUTProduct(product.id)
    activeProduct.value = res.data
  } catch (e) {
    console.error('Error cargando detalle:', e)
  } finally {
    detailLoading.value = false
  }
}

function closeDetail() {
  showDetail.value = false
  activeProduct.value = null
  newQuestion.value = ''
  askError.value = ''
}

// ── Preguntar ───────────────────────────────────────────────────
const newQuestion = ref('')
const askLoading  = ref(false)
const askError    = ref('')

async function sendQuestion() {
  const text = newQuestion.value.trim()
  if (!text) return
  askLoading.value = true
  askError.value = ''
  try {
    const res = await askUTQuestion(activeProduct.value.id, text)
    // Agregar optimisticamente (sin respuesta aún — no se mostrará en la lista pública hasta que el coordinador responda)
    newQuestion.value = ''
    // Mostrar mensaje de éxito simple
    askError.value = '' // re-use as success
    alert('¡Pregunta enviada! El coordinador responderá pronto.')
  } catch (e) {
    askError.value = e?.response?.data?.message || 'Error al enviar la pregunta.'
  } finally {
    askLoading.value = false
  }
}

// ── Helpers ─────────────────────────────────────────────────────
function catLabel(cat) {
  return cat?.nombre || cat || ''
}
function formatPrice(n) {
  return Number(n).toLocaleString('es-MX', { minimumFractionDigits: 2 })
}
function formatDate(d) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
}

onMounted(() => { fetchProducts(); fetchCategories() })
</script>

<style scoped>
.mercado-ut-view {
  padding: 1.5rem;
  max-width: 1200px;
  margin: 0 auto;
}

/* Header */
.view-header { margin-bottom: 1.25rem; }
.header-brand { display: flex; align-items: center; gap: 0.75rem; }
.brand-icon { width: 2.25rem; height: 2.25rem; color: #1a237e; }
.view-title { font-size: 1.6rem; font-weight: 800; color: #1a237e; margin: 0; }
.view-subtitle { font-size: 0.85rem; color: #6b7280; margin: 0; }

/* Search */
.search-section { margin-bottom: 1rem; }
.search-wrapper { position: relative; max-width: 460px; }
.search-icon { position: absolute; left: 0.75rem; top: 50%; transform: translateY(-50%); width: 1rem; color: #9ca3af; }
.search-input {
  width: 100%; padding: 0.6rem 0.75rem 0.6rem 2.25rem;
  border: 1px solid #d1d5db; border-radius: 10px; font-size: 0.9rem; outline: none;
  box-sizing: border-box;
}
.search-input:focus { border-color: #1a237e; box-shadow: 0 0 0 3px rgba(26,35,126,0.1); }

/* Category pills */
.category-pills { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1.5rem; }
.pill {
  padding: 0.35rem 0.9rem; border-radius: 20px;
  border: 1.5px solid #e5e7eb; background: #fff;
  font-size: 0.82rem; font-weight: 600; color: #374151;
  cursor: pointer; transition: all 0.15s;
}
.pill:hover { border-color: #1a237e; color: #1a237e; }
.pill.active { background: #1a237e; border-color: #1a237e; color: #fff; }

/* States */
.loading-state {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; gap: 0.75rem; padding: 4rem 1rem; color: #6b7280;
}
.spinner { width: 2rem; height: 2rem; border: 3px solid #e5e7eb; border-top-color: #1a237e; border-radius: 50%; animation: spin 0.7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.empty-state {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; gap: 0.75rem; padding: 4rem 1rem;
  color: #6b7280; text-align: center;
}
.empty-icon { width: 3.5rem; height: 3.5rem; color: #d1d5db; }
.empty-state h3 { font-size: 1.1rem; color: #374151; margin: 0; }
.empty-state p { margin: 0; }

/* Products grid */
.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1.25rem;
}
.product-card {
  background: #fff; border-radius: 14px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.08);
  overflow: hidden; cursor: pointer; transition: box-shadow 0.2s, transform 0.2s;
}
.product-card:hover { box-shadow: 0 6px 20px rgba(0,0,0,0.14); transform: translateY(-2px); }
.card-image-wrap { position: relative; aspect-ratio: 4/3; background: #f3f4f6; overflow: hidden; }
.card-img { width: 100%; height: 100%; object-fit: cover; }
.card-no-img { display: flex; align-items: center; justify-content: center; height: 100%; }
.no-img-icon { width: 3rem; height: 3rem; color: #d1d5db; }
.img-count {
  position: absolute; bottom: 0.5rem; right: 0.5rem;
  background: rgba(0,0,0,0.55); color: #fff;
  padding: 0.15rem 0.45rem; border-radius: 12px;
  font-size: 0.72rem; display: flex; align-items: center; gap: 0.25rem;
}
.img-count-icon { width: 0.8rem; height: 0.8rem; }
.card-body { padding: 0.9rem; }
.card-cat { font-size: 0.72rem; font-weight: 700; color: #1a237e; text-transform: uppercase; letter-spacing: 0.04em; }
.card-title { font-size: 0.95rem; font-weight: 700; color: #111827; margin: 0.25rem 0 0.4rem; }
.card-desc {
  font-size: 0.82rem; color: #6b7280; margin: 0 0 0.6rem;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.card-footer { display: flex; align-items: center; justify-content: space-between; }
.card-price { font-size: 1.05rem; font-weight: 700; color: #1a237e; }
.card-stock { font-size: 0.76rem; color: #6b7280; }

/* Modal detalle */
.modal-backdrop {
  position: fixed; inset: 0; background: rgba(0,0,0,0.5);
  display: flex; align-items: center; justify-content: center;
  z-index: 1000; padding: 1rem;
}
.modal-detail {
  background: #fff; border-radius: 16px;
  width: 100%; max-width: 720px; max-height: 90vh;
  overflow-y: auto; position: relative;
  box-shadow: 0 20px 50px rgba(0,0,0,0.25);
}
.modal-close-btn {
  position: absolute; top: 1rem; right: 1rem; z-index: 10;
  background: rgba(255,255,255,0.9); border: 1px solid #e5e7eb;
  border-radius: 50%; width: 2rem; height: 2rem;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; color: #374151;
}
.modal-close-btn svg { width: 1rem; height: 1rem; }

/* Gallery */
.detail-gallery { background: #f3f4f6; }
.gallery-main-img { width: 100%; aspect-ratio: 16/9; object-fit: cover; display: block; }
.gallery-thumbs { display: flex; gap: 0.5rem; padding: 0.6rem; overflow-x: auto; }
.gallery-thumb { width: 60px; height: 60px; object-fit: cover; border-radius: 6px; cursor: pointer; border: 2px solid transparent; flex-shrink: 0; }
.gallery-thumb.active { border-color: #1a237e; }
.detail-no-img { aspect-ratio: 16/9; background: #f3f4f6; display: flex; align-items: center; justify-content: center; }
.no-img-icon-lg { width: 5rem; height: 5rem; color: #d1d5db; }

/* Detail content */
.detail-content { padding: 1.4rem; }
.detail-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap; }
.detail-cat { font-size: 0.72rem; font-weight: 700; color: #1a237e; text-transform: uppercase; letter-spacing: 0.04em; display: block; margin-bottom: 0.3rem; }
.detail-title { font-size: 1.3rem; font-weight: 800; color: #111827; margin: 0 0 0.4rem; }
.detail-price { font-size: 1.4rem; font-weight: 800; color: #1a237e; margin: 0; }
.detail-meta { display: flex; flex-direction: column; gap: 0.4rem; align-items: flex-end; }
.meta-stock { padding: 0.2rem 0.6rem; border-radius: 12px; font-size: 0.78rem; font-weight: 600; background: #d1fae5; color: #065f46; }
.meta-stock.out { background: #fee2e2; color: #991b1b; }
.meta-views { display: flex; align-items: center; gap: 0.3rem; font-size: 0.78rem; color: #9ca3af; }
.meta-icon { width: 0.85rem; height: 0.85rem; }

.detail-desc h4, .qa-title { font-size: 0.9rem; font-weight: 700; color: #374151; margin: 0 0 0.5rem; }
.detail-desc p { font-size: 0.9rem; color: #4b5563; line-height: 1.6; margin: 0 0 1.25rem; }

.detail-coord {
  display: flex; align-items: center; gap: 0.6rem;
  background: #f0f4ff; border-radius: 10px; padding: 0.7rem 1rem;
  margin-bottom: 1.25rem;
}
.coord-avatar { width: 2.25rem; height: 2.25rem; border-radius: 50%; object-fit: cover; }
.coord-avatar-placeholder { width: 2.25rem; height: 2.25rem; border-radius: 50%; background: #e5e7eb; display: flex; align-items: center; justify-content: center; color: #9ca3af; }
.coord-avatar-placeholder svg { width: 1.1rem; height: 1.1rem; }
.coord-label { font-size: 0.72rem; color: #6b7280; display: block; }
.detail-coord strong { font-size: 0.88rem; color: #1a237e; }

/* Q&A */
.qa-section { border-top: 1px solid #f3f4f6; padding-top: 1.25rem; }
.ask-form { background: #f9fafb; border-radius: 10px; padding: 0.9rem; margin-bottom: 1rem; }
.ask-textarea {
  width: 100%; border: 1px solid #e5e7eb; border-radius: 8px;
  padding: 0.6rem 0.75rem; font-size: 0.88rem; font-family: inherit;
  resize: none; outline: none; box-sizing: border-box; margin-bottom: 0.5rem;
}
.ask-textarea:focus { border-color: #1a237e; box-shadow: 0 0 0 3px rgba(26,35,126,0.1); }
.ask-footer { display: flex; align-items: center; justify-content: space-between; }
.char-count { font-size: 0.75rem; color: #9ca3af; }
.btn-ask {
  display: inline-flex; align-items: center; gap: 0.4rem;
  background: #1a237e; color: #fff; border: none;
  padding: 0.5rem 1rem; border-radius: 8px; font-weight: 600;
  font-size: 0.85rem; cursor: pointer; transition: background 0.2s;
}
.btn-ask:hover { background: #151b6b; }
.btn-ask:disabled { opacity: 0.6; cursor: not-allowed; }
.ask-icon { width: 0.9rem; height: 0.9rem; }
.ask-error { background: #fef2f2; border: 1px solid #fca5a5; color: #dc2626; padding: 0.5rem 0.75rem; border-radius: 8px; font-size: 0.82rem; margin-bottom: 0.75rem; }
.loading-state-sm { display: flex; justify-content: center; padding: 1.5rem; }
.no-qa { display: flex; flex-direction: column; align-items: center; gap: 0.4rem; padding: 1.5rem; color: #9ca3af; }
.no-qa-icon { width: 2rem; height: 2rem; color: #d1d5db; }
.no-qa p { margin: 0; font-size: 0.85rem; }
.qa-list { display: flex; flex-direction: column; gap: 1rem; }
.qa-item { background: #f9fafb; border-radius: 10px; padding: 0.9rem; }
.q-row { display: flex; gap: 0.6rem; margin-bottom: 0.6rem; }
.q-icon { width: 1rem; height: 1rem; color: #1a237e; flex-shrink: 0; margin-top: 0.1rem; }
.q-text { font-size: 0.88rem; color: #111827; margin: 0 0 0.2rem; font-weight: 600; }
.q-date { font-size: 0.73rem; color: #9ca3af; }
.a-row { display: flex; gap: 0.6rem; background: #e8eaf6; border-radius: 8px; padding: 0.65rem; }
.a-icon { width: 1rem; height: 1rem; color: #1a237e; flex-shrink: 0; margin-top: 0.1rem; }
.a-text { font-size: 0.88rem; color: #1a237e; margin: 0 0 0.2rem; }
.a-date { font-size: 0.73rem; color: #6b7280; }

.spinner-sm {
  width: 1rem; height: 1rem; border: 2px solid rgba(255,255,255,0.4);
  border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite;
}

@media (max-width: 480px) {
  .products-grid { grid-template-columns: 1fr; }
  .detail-header { flex-direction: column; }
  .detail-meta { align-items: flex-start; }
}
</style>
