<!-- frontend/src/components/Marketplace/ProductDetailModal.vue -->
<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-wrapper">
      <button class="close-btn" @click="$emit('close')">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
        </svg>
      </button>

      <div class="modal-content">
        <!-- Carrusel de Imágenes -->
        <div class="product-gallery">
          <div class="main-image-container">
            <img :src="currentImage || '/default-product.png'" class="main-image" />
            <div class="badge-sold-large" v-if="product.estado === 'vendido' || product.status === 'sold'">VENDIDO</div>
          </div>
          
          <div class="thumbnails" v-if="product.images && product.images.length > 1">
            <img 
              v-for="(img, idx) in product.images" 
              :key="idx" 
              :src="img" 
              class="thumb-img"
              :class="{ active: currentImageIndex === idx }"
              @click="currentImageIndex = idx"
            />
          </div>
        </div>

        <!-- Detalles e Info -->
        <div class="product-details">
          <span class="category-tag">{{ product.category || product.categoria }}</span>
          <h2 class="title">{{ product.title || product.titulo }}</h2>
          <div class="price">${{ formatPrice(product.price || product.precio) }} MXN</div>

          <!-- Informacion del vendedor -->
          <div class="seller-card" @click="goToSellerProfile">
            <img :src="product.seller?.foto || '/avatar-default.svg'" class="seller-avatar" />
            <div class="seller-info">
              <span class="seller-name">{{ product.seller?.nombre || product.seller?.username }}</span>
              <span class="seller-rating">
                <Star class="inline-icon w-4 h-4 text-yellow-500" /> {{ product.seller?.rating || 'Nuevo Vendedor' }}
              </span>
            </div>
            <div class="icon-right">➔</div>
          </div>

          <div class="description-box">
            <h3>Descripción</h3>
            <p>
              {{ displayedDescription }}
              <button 
                v-if="shouldTruncate" 
                class="btn-ver-mas" 
                @click="isDescriptionExpanded = !isDescriptionExpanded"
              >
                {{ isDescriptionExpanded ? 'Ver menos' : '... Ver más' }}
              </button>
            </p>
          </div>

          <!-- Botones de Acción -->
          <div class="action-buttons" v-if="!isOwnProduct">
            <button class="btn-primary" @click="contactSeller" :disabled="product.estado === 'vendido' || product.status === 'sold'">
              <MessageCircle class="inline-icon w-5 h-5" /> Enviar Mensaje
            </button>
            <button class="btn-secondary" @click="toggleFavorite">
              <span v-if="isFavorite"><Heart class="inline-icon w-5 h-5 fill-current text-red-500" /> Guardado</span>
              <span v-else><Heart class="inline-icon w-5 h-5" /> Guardar</span>
            </button>
            <button class="btn-icon report-btn" @click="reportProduct" title="Reportar">
              <Flag class="w-5 h-5" />
            </button>
          </div>
          
          <div class="action-buttons user-actions" v-else>
            <button class="btn-primary" @click="markAsSold" v-if="product.estado !== 'vendido' && product.status !== 'sold'">
              Marcar como Vendido
            </button>
            <button class="btn-danger" @click="deleteItem">
              Eliminar Publicación
            </button>
          </div>



        </div>
      </div>
    </div>

    <!-- Integrar el modal de reporte -->
    <Teleport to="body">
      <ReportModal 
        v-if="showReportModal"
        target-type="product"
        :target-id="product.id"
        @close="showReportModal = false"
      />
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toggleFavorite as toggleFavApi, deleteProduct, updateProduct } from '@/services/marketplace'
import ReportModal from '@/components/Common/ReportModal.vue'
import { Star, MessageCircle, Heart, Flag } from 'lucide-vue-next'

const props = defineProps({
  product: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'updated', 'deleted'])
const router = useRouter()

const currentImageIndex = ref(0)
// is_favorited es el campo que manda el backend (no is_favorite)
const isFavorite = ref(props.product.is_favorited || props.product.is_favorite || false)
const showReportModal = ref(false)
const isDescriptionExpanded = ref(false)

const rawDescription = computed(() => props.product.description || props.product.descripcion || 'Sin descripción')

const shouldTruncate = computed(() => {
  return rawDescription.value.length > 150
})

const displayedDescription = computed(() => {
  if (!shouldTruncate.value || isDescriptionExpanded.value) {
    return rawDescription.value
  }
  return rawDescription.value.substring(0, 150)
})

const currentImage = computed(() => {
  if (!props.product.images || props.product.images.length === 0) return null
  return props.product.images[currentImageIndex.value]
})

// is_mine viene en el listado; en show() no lo devuelve, usamos seller.id como fallback
const isOwnProduct = computed(() => {
  if (props.product.is_mine !== undefined) return props.product.is_mine
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}')
  return props.product.seller?.id === currentUser.id || props.product.seller_id === currentUser.id
})

const formatPrice = (price) => {
  return Number(price).toLocaleString('es-MX', { minimumFractionDigits: 2 })
}

const goToSellerProfile = () => {
  emit('close')
  if(props.product.seller?.username) {
    router.push(`/perfil/${props.product.seller.username}`)
  }
}

const contactSeller = () => {
  emit('close')
  if (props.product.seller?.id) {
    router.push(`/mensajes/${props.product.seller.id}`)
  } else {
    router.push('/mensajes')
  }
}

const toggleFavorite = async () => {
  const prev = isFavorite.value
  isFavorite.value = !prev
  try {
    const res = await toggleFavApi(props.product.id)
    // El backend confirma el estado actual en la respuesta
    if (res.is_favorited !== undefined) isFavorite.value = res.is_favorited
  } catch(e) {
    isFavorite.value = prev // Revertir si falla
  }
}

const reportProduct = () => {
  showReportModal.value = true
}

const markAsSold = async () => {
  if(!confirm('¿Marcar este producto como vendido?')) return
  try {
    // El backend usa toggleStatus que alterna entre 'disponible' y 'vendido'
    const { toggleStatus } = await import('@/services/marketplace')
    await toggleStatus(props.product.id)
    emit('updated')
    emit('close')
  } catch(e) {
    console.error(e)
  }
}

const deleteItem = async () => {
  if(!confirm('¿Seguro que quieres eliminar esta publicación? No se puede deshacer.')) return
  try {
    await deleteProduct(props.product.id)
    emit('deleted')
    emit('close')
  } catch(e) {
    console.error(e)
  }
}

</script>

<style scoped>
.modal-overlay {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background-color: rgba(0,0,0,0.6);
  display: flex; align-items: center; justify-content: center;
  z-index: 1000; backdrop-filter: blur(4px);
}

.modal-wrapper {
  background: var(--bg-card);
  width: 100%; max-width: 900px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 10px 25px var(--shadow-color);
  position: relative;
  max-height: 90vh;
  border: 1px solid var(--border-color);
}

.close-btn {
  position: absolute; top: 15px; right: 15px;
  background: var(--bg-layout); border: 1px solid var(--border-color); border-radius: 50%;
  width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;
  cursor: pointer; z-index: 10; color: var(--text-main);
  box-shadow: 0 2px 5px var(--shadow-color); transition: all 0.2s;
}
.close-btn:hover { background: var(--hover-bg); color: #e41e3f; }
.close-btn svg { width: 20px; height: 20px; }

.modal-content {
  display: flex;
  height: 100%;
  max-height: 90vh;
  overflow-y: auto;
}

/* Columna Izquierda: Galería */
.product-gallery {
  flex: 1.2;
  background: var(--bg-layout);
  padding: 1.5rem;
  display: flex; flex-direction: column; gap: 1rem;
  border-right: 1px solid var(--border-color);
}

.main-image-container {
  width: 100%; height: 400px; position: relative; border-radius: 8px; overflow: hidden; background: var(--hover-bg);
}
.main-image { width: 100%; height: 100%; object-fit: contain; }

.badge-sold-large {
  position: absolute; top: 20px; right: 20px;
  background: #1c1e21; color: white; padding: 0.5rem 1rem; border-radius: 8px; font-weight: bold; letter-spacing: 1px;
}

.thumbnails { display: flex; gap: 0.5rem; justify-content: center; overflow-x: auto; padding-bottom: 0.5rem;}
.thumb-img {
  width: 60px; height: 60px; object-fit: cover; border-radius: 6px; cursor: pointer; opacity: 0.6; transition: all 0.2s; border: 2px solid transparent;
}
.thumb-img.active { opacity: 1; border-color: #03837b; }

/* Columna Derecha: Detalles */
.product-details {
  flex: 1; padding: 2rem; display: flex; flex-direction: column;
}

.category-tag {
  font-size: 0.85rem; font-weight: 600; color: #03837b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 0.5rem; display: block;
}

.title { margin: 0 0 0.5rem 0; font-size: 1.8rem; color: var(--text-main); line-height: 1.2; }
.price { font-size: 2rem; font-weight: bold; color: var(--text-main); margin-bottom: 1.5rem; }

.seller-card {
  display: flex; align-items: center; gap: 1rem; padding: 1rem; background: var(--hover-bg); border-radius: 12px; cursor: pointer; transition: background 0.2s; margin-bottom: 1.5rem; border: 1px solid var(--border-color);
}
.seller-card:hover { background: var(--border-color); }
.seller-avatar { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
.seller-info { flex: 1; }
.seller-name { display: block; font-weight: 600; color: var(--text-main); }
.seller-rating { font-size: 0.85rem; color: var(--text-secondary); }
.icon-right { color: var(--text-secondary); font-weight: bold; }

.description-box { margin-bottom: 2rem; flex: 1;}
.description-box h3 { margin: 0 0 0.5rem 0; font-size: 1.1rem; color: var(--text-main); }
.description-box p { color: var(--text-secondary); line-height: 1.6; white-space: pre-wrap; margin: 0;}

.btn-ver-mas {
  background: none;
  border: none;
  color: #03837b;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  margin-left: 0.25rem;
}
.btn-ver-mas:hover { text-decoration: underline; }

.action-buttons { display: flex; gap: 1rem; margin-top: auto; }
.user-actions { flex-direction: column; gap: 0.75rem; }

.btn-primary {
  flex: 1; background: #03837b; color: white; border: none; padding: 0.8rem; border-radius: 8px; font-weight: bold; font-size: 1rem; cursor: pointer; transition: background 0.2s;
}
.btn-primary:hover:not(:disabled) { background: #033d3c; }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-secondary {
  flex: 1; background: var(--hover-bg); color: var(--text-main); border: 1px solid var(--border-color); padding: 0.8rem; border-radius: 8px; font-weight: bold; font-size: 1rem; cursor: pointer; transition: background 0.2s;
}
.btn-secondary:hover { background: var(--border-color); }

.btn-danger {
  width: 100%; background: transparent; color: #e41e3f; border: 1px solid #e41e3f; padding: 0.8rem; border-radius: 8px; font-weight: bold; font-size: 1rem; cursor: pointer; transition: background 0.2s;
}
.btn-danger:hover { background: rgba(228, 30, 63, 0.1); }

.btn-icon {
  background: var(--hover-bg); border: 1px solid var(--border-color); border-radius: 8px; padding: 0 1rem; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; transition: background 0.2s;
}
.btn-icon:hover { background: var(--border-color); }



@media (max-width: 768px) {
  .modal-content { flex-direction: column; }
  .product-gallery { height: 350px; flex: none; }
  .product-details { padding: 1.5rem; }
}

.w-4 { width: 1rem; }
.h-4 { height: 1rem; }
.w-5 { width: 1.25rem; }
.h-5 { height: 1.25rem; }
.text-yellow-500 { color: #eab308; }
.text-red-500 { color: #ef4444; }
.fill-current { fill: currentColor; }
.inline-icon { display: inline-block; vertical-align: middle; margin-top: -2px; margin-right: 4px; }
</style>



