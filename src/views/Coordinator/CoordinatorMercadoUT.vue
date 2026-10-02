<template>
  <div class="mercado-ut-page">
    <!-- Header -->
    <div class="page-header">
      <div class="header-left">
        <ShoppingBag class="header-icon" />
        <div>
          <h1 class="page-title">Mercado UT</h1>
          <p class="page-subtitle">Gestiona los productos institucionales de tu unidad</p>
        </div>
      </div>
      <button class="btn-primary" @click="openCreate">
        <Plus class="btn-icon" /> Nuevo Producto
      </button>
    </div>

    <!-- Filtros -->
    <div class="filters-bar">
      <div class="search-wrapper">
        <Search class="search-icon" />
        <input v-model="filters.search" type="text" placeholder="Buscar producto..." class="search-input" @input="fetchProducts" />
      </div>
      <select v-model="filters.categoria_id" class="filter-select" @change="fetchProducts">
        <option value="">Todas las categorías</option>
        <option v-for="cat in categorias" :key="cat.id" :value="cat.id">{{ cat.nombre }}</option>
      </select>
      <select v-model="filters.estado" class="filter-select" @change="fetchProducts">
        <option value="">Todos los estados</option>
        <option value="disponible">Disponible</option>
        <option value="agotado">Agotado</option>
        <option value="descontinuado">Descontinuado</option>
      </select>
    </div>

    <!-- Grid de productos -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <span>Cargando productos...</span>
    </div>

    <div v-else-if="products.length === 0" class="empty-state">
      <Package class="empty-icon" />
      <h3>No hay productos todavía</h3>
      <p>Comienza publicando el primer producto institucional.</p>
      <button class="btn-primary" @click="openCreate">
        <Plus class="btn-icon" /> Crear primer producto
      </button>
    </div>

    <div v-else class="products-grid">
      <div v-for="product in products" :key="product.id" class="product-card">
        <div class="product-image-wrap">
          <img v-if="product.imagenes?.length" :src="product.imagenes[0].url" :alt="product.titulo" class="product-img" />
          <div v-else class="product-no-img"><Package class="no-img-icon" /></div>
          <span class="product-badge" :class="'badge-' + product.estado">{{ estadoLabel(product.estado) }}</span>
          <span v-if="product.imagenes?.length > 1" class="img-count">
            <ImageIcon class="img-count-icon" /> {{ product.imagenes.length }}
          </span>
        </div>
        <div class="product-body">
          <h3 class="product-title">{{ product.titulo }}</h3>
          <p class="product-cat">{{ catLabel(product.categoria) }}</p>
          <p class="product-desc">{{ product.descripcion }}</p>
          <div class="product-meta">
            <span class="product-price">${{ formatPrice(product.precio) }}</span>
            <span v-if="product.stock !== null" class="product-stock">Stock: {{ product.stock }}</span>
          </div>
        </div>
        <div class="product-actions">
          <button class="action-btn btn-questions" @click="openQuestions(product)" title="Ver preguntas">
            <MessageCircle class="action-icon" />
            <span>Preguntas</span>
          </button>
          <button class="action-btn btn-edit" @click="openEdit(product)" title="Editar">
            <Edit2 class="action-icon" />
            <span>Editar</span>
          </button>
          <button class="action-btn btn-delete" @click="confirmDelete(product)" title="Eliminar">
            <Trash2 class="action-icon" />
            <span>Eliminar</span>
          </button>
        </div>
      </div>
    </div>

    <!-- ── MODAL: Crear / Editar ─────────────────────────────── -->
    <Teleport to="body">
      <div v-if="showForm" class="modal-backdrop" @click.self="closeForm">
        <div class="modal modal-form">
          <div class="modal-header">
            <h2>{{ editingProduct ? 'Editar Producto' : 'Nuevo Producto' }}</h2>
            <button class="modal-close" @click="closeForm"><X /></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="submitForm" class="form-grid">
              <div class="form-group full-width">
                <label>Título *</label>
                <input v-model="form.titulo" type="text" required maxlength="255" class="form-input" placeholder="Ej. Playera RedUT Edición 2024" />
              </div>
              <div class="form-group full-width">
                <label>Descripción *</label>
                <textarea v-model="form.descripcion" required rows="3" class="form-textarea" placeholder="Describe el producto..."></textarea>
              </div>
              <div class="form-group">
                <label>Precio (MXN) *</label>
                <input v-model.number="form.precio" type="number" required min="0" step="0.01" class="form-input" placeholder="150.00" />
              </div>
              <div class="form-group">
                <label>Stock (opcional)</label>
                <input v-model.number="form.stock" type="number" min="0" class="form-input" placeholder="Dejar vacío = ilimitado" />
              </div>
              <div class="form-group">
                <label>Categoría *</label>
                <select v-model="form.categoria_id" required class="form-select">
                  <option v-for="cat in categorias" :key="cat.id" :value="cat.id">{{ cat.nombre }}</option>
                </select>
              </div>
              <div class="form-group">
                <label>Estado *</label>
                <select v-model="form.estado" required class="form-select">
                  <option value="disponible">Disponible</option>
                  <option value="agotado">Agotado</option>
                  <option value="descontinuado">Descontinuado</option>
                </select>
              </div>

              <!-- Imágenes actuales (modo edición) -->
              <div v-if="editingProduct && currentImages.length" class="form-group full-width">
                <label>Imágenes actuales</label>
                <div class="current-images">
                  <div v-for="img in currentImages" :key="img.id" class="current-img-item" :class="{ 'to-delete': toDeleteImages.includes(img.id) }">
                    <img :src="img.url" :alt="'Imagen ' + img.orden" />
                    <button type="button" class="img-delete-btn" @click="toggleDeleteImage(img.id)">
                      <X v-if="!toDeleteImages.includes(img.id)" />
                      <RotateCcw v-else />
                    </button>
                  </div>
                </div>
              </div>

              <!-- Subir nuevas imágenes -->
              <div class="form-group full-width">
                <label>{{ editingProduct ? 'Agregar imágenes' : 'Imágenes' }} (máx. 6, JPG/PNG/WebP)</label>
                <div class="file-drop" @click="$refs.fileInput.click()" @dragover.prevent @drop.prevent="handleDrop">
                  <Upload class="upload-icon" />
                  <span>Arrastra imágenes o haz clic aquí</span>
                  <input ref="fileInput" type="file" multiple accept="image/jpeg,image/png,image/webp" class="hidden-input" @change="handleFiles" />
                </div>
                <div v-if="newImagePreviews.length" class="new-images-preview">
                  <div v-for="(src, i) in newImagePreviews" :key="i" class="preview-item">
                    <img :src="src" />
                    <button type="button" class="img-delete-btn" @click="removeNewImage(i)"><X /></button>
                  </div>
                </div>
              </div>

              <div v-if="formError" class="form-error full-width">{{ formError }}</div>

              <div class="form-actions full-width">
                <button type="button" class="btn-secondary" @click="closeForm">Cancelar</button>
                <button type="submit" class="btn-primary" :disabled="formLoading">
                  <span v-if="formLoading" class="spinner-sm"></span>
                  {{ editingProduct ? 'Guardar cambios' : 'Publicar producto' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- ── MODAL: Preguntas ──────────────────────────────────── -->
    <Teleport to="body">
      <div v-if="showQuestions" class="modal-backdrop" @click.self="closeQuestions">
        <div class="modal modal-questions">
          <div class="modal-header">
            <h2>Preguntas — {{ activeProduct?.titulo }}</h2>
            <button class="modal-close" @click="closeQuestions"><X /></button>
          </div>
          <div class="modal-body">
            <div v-if="questionsLoading" class="loading-state">
              <div class="spinner"></div><span>Cargando...</span>
            </div>
            <div v-else-if="questions.length === 0" class="empty-questions">
              <MessageCircle class="empty-icon-sm" />
              <p>Aún no hay preguntas sobre este producto.</p>
            </div>
            <div v-else class="questions-list">
              <div v-for="q in questions" :key="q.id" class="question-item">
                <div class="q-header">
                  <img v-if="q.usuario?.foto" :src="q.usuario.foto" class="q-avatar" />
                  <div v-else class="q-avatar-placeholder"><User2 /></div>
                  <div class="q-meta">
                    <strong>{{ q.usuario?.nombre || 'Estudiante' }}</strong>
                    <span>{{ formatDate(q.created_at) }}</span>
                  </div>
                </div>
                <p class="q-text">{{ q.pregunta }}</p>

                <!-- Ya respondida -->
                <div v-if="q.respuesta" class="q-answer">
                  <CheckCircle class="answer-icon" />
                  <div>
                    <span class="answer-label">Tu respuesta:</span>
                    <p>{{ q.respuesta }}</p>
                  </div>
                </div>

                <!-- Form de respuesta -->
                <div v-else class="q-reply-form">
                  <textarea v-model="replyText[q.id]" rows="2" placeholder="Escribe tu respuesta..." class="form-textarea"></textarea>
                  <button class="btn-answer" :disabled="!replyText[q.id]?.trim() || answeringId === q.id" @click="sendAnswer(q)">
                    <span v-if="answeringId === q.id" class="spinner-sm"></span>
                    Responder
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- ── MODAL: Confirmar eliminación ─────────────────────── -->
    <Teleport to="body">
      <div v-if="showDeleteConfirm" class="modal-backdrop" @click.self="showDeleteConfirm = false">
        <div class="modal modal-confirm">
          <div class="modal-header">
            <h2>Eliminar producto</h2>
            <button class="modal-close" @click="showDeleteConfirm = false"><X /></button>
          </div>
          <div class="modal-body">
            <div class="confirm-content">
              <AlertTriangle class="confirm-icon" />
              <p>¿Seguro que deseas eliminar <strong>{{ productToDelete?.titulo }}</strong>?</p>
              <p class="confirm-sub">Esta acción no se puede deshacer. Las imágenes también se eliminarán.</p>
            </div>
            <div class="form-actions">
              <button class="btn-secondary" @click="showDeleteConfirm = false">Cancelar</button>
              <button class="btn-danger" :disabled="deleteLoading" @click="doDelete">
                <span v-if="deleteLoading" class="spinner-sm"></span>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import {
  ShoppingBag, Plus, Search, Package, MessageCircle, Edit2, Trash2,
  X, Upload, CheckCircle, AlertTriangle, ImageIcon, User2, RotateCcw
} from 'lucide-vue-next'
import {
  getUTProducts, createUTProduct, updateUTProduct, deleteUTProduct,
  getProductQuestions, answerQuestion, getUTCategories
} from '@/services/mercadoUT'

// ── Estado principal ────────────────────────────────────────────
const products = ref([])
const loading  = ref(true)
const filters  = reactive({ search: '', categoria_id: '', estado: '' })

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
    const res = await getUTProducts({ ...filters })
    products.value = res.data || []
  } catch (e) {
    console.error('Error cargando productos UT:', e)
  } finally {
    loading.value = false
  }
}

// ── Formulario Crear/Editar ─────────────────────────────────────
const showForm       = ref(false)
const editingProduct = ref(null)
const formLoading    = ref(false)
const formError      = ref('')
const form           = reactive({ titulo: '', descripcion: '', precio: '', stock: null, categoria_id: null, estado: 'disponible' })
const newFiles       = ref([])
const newImagePreviews = ref([])
const currentImages  = ref([])
const toDeleteImages = ref([])

function openCreate() {
  editingProduct.value = null
  Object.assign(form, { titulo: '', descripcion: '', precio: '', stock: null, categoria_id: null, estado: 'disponible' })
  newFiles.value = []
  newImagePreviews.value = []
  currentImages.value = []
  toDeleteImages.value = []
  formError.value = ''
  showForm.value = true
}

function openEdit(product) {
  editingProduct.value = product
  Object.assign(form, {
    titulo:       product.titulo,
    descripcion:  product.descripcion,
    precio:       product.precio,
    stock:        product.stock,
    categoria_id: product.categoria?.id ?? null,
    estado:       product.estado,
  })
  currentImages.value  = [...(product.imagenes || [])]
  toDeleteImages.value = []
  newFiles.value = []
  newImagePreviews.value = []
  formError.value = ''
  showForm.value = true
}

function closeForm() { showForm.value = false }

function handleFiles(e) {
  addFiles(Array.from(e.target.files))
}
function handleDrop(e) {
  addFiles(Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/')))
}
function addFiles(files) {
  const remaining = 6 - (currentImages.value.length - toDeleteImages.value.length) - newFiles.value.length
  const toAdd = files.slice(0, remaining)
  toAdd.forEach(f => {
    newFiles.value.push(f)
    const reader = new FileReader()
    reader.onload = e => newImagePreviews.value.push(e.target.result)
    reader.readAsDataURL(f)
  })
}
function removeNewImage(i) {
  newFiles.value.splice(i, 1)
  newImagePreviews.value.splice(i, 1)
}
function toggleDeleteImage(id) {
  const idx = toDeleteImages.value.indexOf(id)
  if (idx >= 0) toDeleteImages.value.splice(idx, 1)
  else toDeleteImages.value.push(id)
}

async function submitForm() {
  formError.value = ''
  formLoading.value = true
  try {
    const fd = new FormData()
    fd.append('titulo',      form.titulo)
    fd.append('descripcion', form.descripcion)
    fd.append('precio',      form.precio)
    fd.append('categoria_id', form.categoria_id)
    fd.append('estado',      form.estado)
    if (form.stock !== null && form.stock !== '') fd.append('stock', form.stock)

    newFiles.value.forEach(f => fd.append('imagenes[]', f))

    if (editingProduct.value) {
      toDeleteImages.value.forEach(id => fd.append('eliminar_imagenes[]', id))
      const res = await updateUTProduct(editingProduct.value.id, fd)
      const idx = products.value.findIndex(p => p.id === editingProduct.value.id)
      if (idx >= 0) products.value[idx] = res.data
    } else {
      const res = await createUTProduct(fd)
      products.value.unshift(res.data)
    }
    closeForm()
  } catch (e) {
    formError.value = e?.response?.data?.message || 'Error al guardar el producto.'
  } finally {
    formLoading.value = false
  }
}

// ── Preguntas ───────────────────────────────────────────────────
const showQuestions   = ref(false)
const activeProduct   = ref(null)
const questions       = ref([])
const questionsLoading= ref(false)
const replyText       = ref({})
const answeringId     = ref(null)

async function openQuestions(product) {
  activeProduct.value = product
  showQuestions.value = true
  questionsLoading.value = true
  questions.value = []
  try {
    const res = await getProductQuestions(product.id)
    questions.value = res.data || []
  } catch (e) {
    console.error('Error cargando preguntas:', e)
  } finally {
    questionsLoading.value = false
  }
}

function closeQuestions() { showQuestions.value = false; activeProduct.value = null }

async function sendAnswer(q) {
  const text = replyText.value[q.id]?.trim()
  if (!text) return
  answeringId.value = q.id
  try {
    const res = await answerQuestion(activeProduct.value.id, q.id, text)
    const idx = questions.value.findIndex(item => item.id === q.id)
    if (idx >= 0) questions.value[idx] = res.data
    delete replyText.value[q.id]
  } catch (e) {
    console.error('Error al responder:', e)
  } finally {
    answeringId.value = null
  }
}

// ── Eliminar ────────────────────────────────────────────────────
const showDeleteConfirm = ref(false)
const productToDelete   = ref(null)
const deleteLoading     = ref(false)

function confirmDelete(product) {
  productToDelete.value = product
  showDeleteConfirm.value = true
}

async function doDelete() {
  deleteLoading.value = true
  try {
    await deleteUTProduct(productToDelete.value.id)
    products.value = products.value.filter(p => p.id !== productToDelete.value.id)
    showDeleteConfirm.value = false
    productToDelete.value = null
  } catch (e) {
    console.error('Error al eliminar:', e)
  } finally {
    deleteLoading.value = false
  }
}

// ── Helpers ─────────────────────────────────────────────────────
function estadoLabel(e) {
  return { disponible: 'Disponible', agotado: 'Agotado', descontinuado: 'Descontinuado' }[e] || e
}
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
/* ── Variables ── */
:root {
  --ut-primary: #03837b;
  --ut-primary-dark: #026b64;
  --ut-primary-light: #e0f5f4;
}

.mercado-ut-page {
  padding: 1.5rem;
  max-width: 1200px;
  margin: 0 auto;
}

/* Header */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}
.header-left { display: flex; align-items: center; gap: 0.75rem; }
.header-icon { width: 2rem; height: 2rem; color: #03837b; }
.page-title { font-size: 1.5rem; font-weight: 700; color: #1a1a1a; margin: 0; }
.page-subtitle { font-size: 0.85rem; color: #666; margin: 0; }

/* Buttons */
.btn-primary {
  display: inline-flex; align-items: center; gap: 0.4rem;
  background: #03837b; color: #fff; border: none;
  padding: 0.6rem 1.25rem; border-radius: 8px;
  font-weight: 600; cursor: pointer; transition: background 0.2s;
}
.btn-primary:hover { background: #026b64; }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-secondary {
  display: inline-flex; align-items: center; gap: 0.4rem;
  background: #f3f4f6; color: #374151; border: 1px solid #d1d5db;
  padding: 0.6rem 1.25rem; border-radius: 8px;
  font-weight: 600; cursor: pointer; transition: background 0.2s;
}
.btn-secondary:hover { background: #e5e7eb; }
.btn-danger {
  display: inline-flex; align-items: center; gap: 0.4rem;
  background: #dc2626; color: #fff; border: none;
  padding: 0.6rem 1.25rem; border-radius: 8px;
  font-weight: 600; cursor: pointer; transition: background 0.2s;
}
.btn-danger:hover { background: #b91c1c; }
.btn-danger:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-icon { width: 1rem; height: 1rem; }

/* Filters */
.filters-bar {
  display: flex; gap: 0.75rem; margin-bottom: 1.5rem; flex-wrap: wrap;
}
.search-wrapper { position: relative; flex: 1; min-width: 200px; }
.search-icon { position: absolute; left: 0.75rem; top: 50%; transform: translateY(-50%); width: 1rem; color: #9ca3af; }
.search-input {
  width: 100%; padding: 0.55rem 0.75rem 0.55rem 2.25rem;
  border: 1px solid #d1d5db; border-radius: 8px; font-size: 0.9rem;
  outline: none; box-sizing: border-box;
}
.search-input:focus { border-color: #03837b; box-shadow: 0 0 0 3px rgba(3,131,123,0.12); }
.filter-select {
  padding: 0.55rem 0.75rem; border: 1px solid #d1d5db; border-radius: 8px;
  font-size: 0.9rem; outline: none; background: #fff; cursor: pointer;
}
.filter-select:focus { border-color: #03837b; }

/* States */
.loading-state, .empty-state {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; gap: 0.75rem; padding: 4rem 1rem;
  color: #6b7280; text-align: center;
}
.spinner { width: 2rem; height: 2rem; border: 3px solid #e5e7eb; border-top-color: #03837b; border-radius: 50%; animation: spin 0.7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.empty-icon { width: 3.5rem; height: 3.5rem; color: #d1d5db; }
.empty-state h3 { font-size: 1.1rem; color: #374151; margin: 0; }
.empty-state p { margin: 0; }

/* Grid */
.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.25rem;
}
.product-card {
  background: #fff; border-radius: 12px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.08); overflow: hidden;
  display: flex; flex-direction: column; transition: box-shadow 0.2s;
}
.product-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.12); }
.product-image-wrap { position: relative; aspect-ratio: 4/3; background: #f3f4f6; overflow: hidden; }
.product-img { width: 100%; height: 100%; object-fit: cover; }
.product-no-img { display: flex; align-items: center; justify-content: center; height: 100%; }
.no-img-icon { width: 3rem; height: 3rem; color: #d1d5db; }
.product-badge {
  position: absolute; top: 0.5rem; left: 0.5rem;
  padding: 0.2rem 0.55rem; border-radius: 20px;
  font-size: 0.72rem; font-weight: 600;
}
.badge-disponible  { background: #d1fae5; color: #065f46; }
.badge-agotado     { background: #fee2e2; color: #991b1b; }
.badge-descontinuado { background: #f3f4f6; color: #6b7280; }
.img-count {
  position: absolute; bottom: 0.5rem; right: 0.5rem;
  background: rgba(0,0,0,0.55); color: #fff;
  padding: 0.15rem 0.45rem; border-radius: 12px;
  font-size: 0.72rem; display: flex; align-items: center; gap: 0.25rem;
}
.img-count-icon { width: 0.8rem; height: 0.8rem; }
.product-body { padding: 0.9rem; flex: 1; }
.product-title { font-size: 0.95rem; font-weight: 700; color: #111827; margin: 0 0 0.2rem; }
.product-cat { font-size: 0.78rem; color: #03837b; margin: 0 0 0.4rem; font-weight: 600; }
.product-desc {
  font-size: 0.82rem; color: #6b7280; margin: 0 0 0.6rem;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.product-meta { display: flex; align-items: center; justify-content: space-between; }
.product-price { font-size: 1.05rem; font-weight: 700; color: #03837b; }
.product-stock { font-size: 0.78rem; color: #6b7280; }
.product-actions { display: flex; border-top: 1px solid #f3f4f6; }
.action-btn {
  flex: 1; display: flex; align-items: center; justify-content: center; gap: 0.35rem;
  padding: 0.6rem; border: none; background: transparent; cursor: pointer;
  font-size: 0.78rem; font-weight: 600; transition: background 0.15s;
}
.action-btn:not(:last-child) { border-right: 1px solid #f3f4f6; }
.action-icon { width: 0.9rem; height: 0.9rem; }
.btn-questions { color: #03837b; }
.btn-questions:hover { background: #e0f5f4; }
.btn-edit { color: #2563eb; }
.btn-edit:hover { background: #eff6ff; }
.btn-delete { color: #dc2626; }
.btn-delete:hover { background: #fef2f2; }

/* Modal */
.modal-backdrop {
  position: fixed; inset: 0; background: rgba(0,0,0,0.45);
  display: flex; align-items: center; justify-content: center;
  z-index: 1000; padding: 1rem;
}
.modal {
  background: #fff; border-radius: 14px;
  width: 100%; max-height: 90vh;
  display: flex; flex-direction: column;
  box-shadow: 0 20px 50px rgba(0,0,0,0.25);
}
.modal-form     { max-width: 640px; }
.modal-questions{ max-width: 560px; }
.modal-confirm  { max-width: 420px; }
.modal-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 1.1rem 1.4rem; border-bottom: 1px solid #f3f4f6;
}
.modal-header h2 { font-size: 1.1rem; font-weight: 700; margin: 0; }
.modal-close {
  background: transparent; border: none; cursor: pointer;
  padding: 0.3rem; border-radius: 6px; color: #6b7280;
}
.modal-close:hover { background: #f3f4f6; }
.modal-body { padding: 1.25rem 1.4rem; overflow-y: auto; flex: 1; }

/* Form */
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.form-group { display: flex; flex-direction: column; gap: 0.35rem; }
.full-width { grid-column: 1 / -1; }
.form-group label { font-size: 0.82rem; font-weight: 600; color: #374151; }
.form-input, .form-select, .form-textarea {
  padding: 0.55rem 0.75rem; border: 1px solid #d1d5db; border-radius: 8px;
  font-size: 0.9rem; outline: none; width: 100%; box-sizing: border-box;
}
.form-input:focus, .form-select:focus, .form-textarea:focus {
  border-color: #03837b; box-shadow: 0 0 0 3px rgba(3,131,123,0.12);
}
.form-textarea { resize: vertical; font-family: inherit; }
.form-actions { display: flex; gap: 0.75rem; justify-content: flex-end; padding-top: 0.5rem; }
.form-error {
  background: #fef2f2; border: 1px solid #fca5a5; color: #dc2626;
  padding: 0.6rem 0.85rem; border-radius: 8px; font-size: 0.85rem;
}

/* File upload */
.file-drop {
  border: 2px dashed #d1d5db; border-radius: 10px;
  padding: 1.5rem; text-align: center; cursor: pointer;
  display: flex; flex-direction: column; align-items: center; gap: 0.5rem;
  color: #9ca3af; transition: border-color 0.2s;
}
.file-drop:hover { border-color: #03837b; color: #03837b; }
.upload-icon { width: 1.75rem; height: 1.75rem; }
.hidden-input { display: none; }
.new-images-preview, .current-images {
  display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.5rem;
}
.preview-item, .current-img-item {
  position: relative; width: 70px; height: 70px; border-radius: 8px; overflow: hidden;
}
.preview-item img, .current-img-item img { width: 100%; height: 100%; object-fit: cover; }
.current-img-item.to-delete img { opacity: 0.3; }
.img-delete-btn {
  position: absolute; top: 2px; right: 2px;
  background: rgba(0,0,0,0.6); border: none; cursor: pointer;
  padding: 2px; border-radius: 4px; color: #fff; display: flex;
}
.img-delete-btn svg { width: 0.75rem; height: 0.75rem; }

/* Preguntas */
.empty-questions { text-align: center; padding: 2rem; color: #9ca3af; }
.empty-icon-sm { width: 2.5rem; height: 2.5rem; color: #d1d5db; margin-bottom: 0.5rem; }
.questions-list { display: flex; flex-direction: column; gap: 1.25rem; }
.question-item { background: #f9fafb; border-radius: 10px; padding: 1rem; }
.q-header { display: flex; align-items: center; gap: 0.6rem; margin-bottom: 0.5rem; }
.q-avatar { width: 2rem; height: 2rem; border-radius: 50%; object-fit: cover; }
.q-avatar-placeholder { width: 2rem; height: 2rem; border-radius: 50%; background: #e5e7eb; display: flex; align-items: center; justify-content: center; color: #9ca3af; }
.q-avatar-placeholder svg { width: 1rem; height: 1rem; }
.q-meta { display: flex; flex-direction: column; }
.q-meta strong { font-size: 0.85rem; color: #111827; }
.q-meta span { font-size: 0.75rem; color: #9ca3af; }
.q-text { font-size: 0.9rem; color: #374151; margin: 0 0 0.75rem; }
.q-answer {
  display: flex; gap: 0.6rem; background: #e0f5f4;
  border-radius: 8px; padding: 0.7rem;
}
.answer-icon { width: 1rem; height: 1rem; color: #03837b; flex-shrink: 0; margin-top: 0.1rem; }
.answer-label { font-size: 0.75rem; font-weight: 600; color: #03837b; display: block; margin-bottom: 0.2rem; }
.q-answer p { margin: 0; font-size: 0.88rem; color: #065f46; }
.q-reply-form { display: flex; flex-direction: column; gap: 0.5rem; }
.btn-answer {
  align-self: flex-end; background: #03837b; color: #fff; border: none;
  padding: 0.45rem 1rem; border-radius: 6px; font-weight: 600; cursor: pointer;
  font-size: 0.85rem; display: inline-flex; align-items: center; gap: 0.4rem;
}
.btn-answer:hover { background: #026b64; }
.btn-answer:disabled { opacity: 0.6; cursor: not-allowed; }

/* Confirm */
.confirm-content { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 0.75rem; margin-bottom: 1.5rem; }
.confirm-icon { width: 3rem; height: 3rem; color: #f59e0b; }
.confirm-sub { font-size: 0.85rem; color: #6b7280; margin: 0; }

/* Spinner small */
.spinner-sm {
  width: 1rem; height: 1rem; border: 2px solid rgba(255,255,255,0.4);
  border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite;
}

@media (max-width: 480px) {
  .page-header { flex-direction: column; align-items: flex-start; }
  .form-grid { grid-template-columns: 1fr; }
  .products-grid { grid-template-columns: 1fr; }
}
</style>
