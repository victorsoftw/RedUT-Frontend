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
            <div class="badge-sold-large" v-if="product.status === 'sold'">VENDIDO</div>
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
          <span class="category-tag">{{ product.category }}</span>
          <h2 class="title">{{ product.title }}</h2>
          <div class="price">${{ formatPrice(product.price) }} MXN</div>

          <!-- Informacion del vendedor -->
          <div class="seller-card" @click="goToSellerProfile">
            <img :src="product.seller?.foto || '/default-avatar.png'" class="seller-avatar" />
            <div class="seller-info">
              <span class="seller-name">{{ product.seller?.nombre || product.seller?.username }}</span>
              <span class="seller-rating">
                ⭐ {{ product.seller?.rating || 'Nuevo Vendedor' }}
              </span>
            </div>
            <div class="icon-right">➔</div>
          </div>

          <div class="description-box">
            <h3>Descripción</h3>
            <p>{{ product.description }}</p>
          </div>

          <!-- Botones de Acción -->
          <div class="action-buttons" v-if="!isOwnProduct">
            <button class="btn-primary" @click="contactSeller" :disabled="product.status === 'sold'">
              💬 Enviar Mensaje
            </button>
            <button class="btn-secondary" @click="toggleFavorite">
              <span v-if="isFavorite">💖 Guardado</span>
              <span v-else>🤍 Guardar</span>
            </button>
            <button class="btn-icon report-btn" @click="reportProduct" title="Reportar">
              🚩
            </button>
          </div>
          
          <div class="action-buttons user-actions" v-else>
            <button class="btn-primary" @click="markAsSold" v-if="product.status !== 'sold'">
              Marcar como Vendido
            </button>
            <button class="btn-danger" @click="deleteItem">
              Eliminar Publicación
            </button>
          </div>

          <!-- Q&A (Preguntas Públicas) -->
          <div class="qa-section">
            <hr class="qa-divider" />
            <h3>Preguntas Públicas</h3>
            
            <div class="qa-list">
              <div v-if="!product.questions || product.questions.length === 0" class="empty-qa">
                Nadie ha preguntado aún. Sé el primero.
              </div>
              <div class="qa-item" v-for="q in product.questions" :key="q.id">
                <div class="qa-user"><strong>{{ q.user?.username || 'Usuario' }}</strong>: {{ q.question }}</div>
                <div class="qa-answer" v-if="q.answer">
                  <strong>Vendedor:</strong> {{ q.answer }}
                </div>
                <div class="qa-reply" v-else-if="isOwnProduct">
                  <input type="text" v-model="answers[q.id]" placeholder="Responder a esta pregunta..." class="qa-input"/>
                  <button class="btn-small" @click="submitAnswer(q.id)">Responder</button>
                </div>
              </div>
            </div>

            <div class="qa-box" v-if="!isOwnProduct">
              <input type="text" v-model="newQuestion" placeholder="Escribe una pregunta para el vendedor..." class="qa-input" maxlength="200" />
              <button class="btn-primary btn-auto" :disabled="!newQuestion.trim()" @click="submitQuestion">Preguntar</button>
            </div>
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
import { toggleFavorite as toggleFavApi, deleteProduct, updateProduct, askQuestion, replyQuestion } from '@/services/marketplace'
import ReportModal from '@/components/Common/ReportModal.vue'

const props = defineProps({
  product: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'updated', 'deleted'])
const router = useRouter()

const currentImageIndex = ref(0)
const isFavorite = ref(props.product.is_favorite || false)
const showReportModal = ref(false)

const newQuestion = ref('')
const answers = ref({})

const currentImage = computed(() => {
  if (!props.product.images || props.product.images.length === 0) return null
  return props.product.images[currentImageIndex.value]
})

const isOwnProduct = computed(() => {
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}')
  return props.product.seller_id === currentUser.id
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
  // Módulo 6: Redirigir a mensajes e iniciar chat (requiere un query auth si no se ha chateado)
  // Por simplicidad redirigiremos a /mensajes y allí debería buscarse / solicitarse
  router.push('/mensajes')
}

const toggleFavorite = async () => {
  isFavorite.value = !isFavorite.value
  try {
    await toggleFavApi(props.product.id)
  } catch(e) {
    isFavorite.value = !isFavorite.value
  }
}

const reportProduct = () => {
  showReportModal.value = true
}

const markAsSold = async () => {
  if(!confirm('¿Marcar este producto como vendido?')) return
  try {
    await updateProduct(props.product.id, { status: 'sold' })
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

const submitQuestion = async () => {
  if(!newQuestion.value.trim()) return
  try {
    await askQuestion(props.product.id, newQuestion.value)
    newQuestion.value = ''
    emit('updated')
  } catch (error) {
    console.error('Error al preguntar', error)
  }
}

const submitAnswer = async (questionId) => {
  if(!answers.value[questionId]?.trim()) return
  try {
    await replyQuestion(questionId, answers.value[questionId])
    answers.value[questionId] = ''
    emit('updated')
  } catch(error) {
    console.error('Error al responder', error)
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
  background: white;
  width: 100%; max-width: 900px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 10px 25px rgba(0,0,0,0.2);
  position: relative;
  max-height: 90vh;
}

.close-btn {
  position: absolute; top: 15px; right: 15px;
  background: rgba(255,255,255,0.9); border: none; border-radius: 50%;
  width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;
  cursor: pointer; z-index: 10; color: #050505;
  box-shadow: 0 2px 5px rgba(0,0,0,0.2); transition: background 0.2s;
}
.close-btn:hover { background: white; color: #e41e3f; }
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
  background: #f8f9fa;
  padding: 1.5rem;
  display: flex; flex-direction: column; gap: 1rem;
}

.main-image-container {
  width: 100%; height: 400px; position: relative; border-radius: 8px; overflow: hidden; background: #e4e6eb;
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

.title { margin: 0 0 0.5rem 0; font-size: 1.8rem; color: #050505; line-height: 1.2; }
.price { font-size: 2rem; font-weight: bold; color: #050505; margin-bottom: 1.5rem; }

.seller-card {
  display: flex; align-items: center; gap: 1rem; padding: 1rem; background: #f0f2f5; border-radius: 12px; cursor: pointer; transition: background 0.2s; margin-bottom: 1.5rem;
}
.seller-card:hover { background: #e4e6eb; }
.seller-avatar { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
.seller-info { flex: 1; }
.seller-name { display: block; font-weight: 600; color: #050505; }
.seller-rating { font-size: 0.85rem; color: #65676b; }
.icon-right { color: #bcc0c4; font-weight: bold; }

.description-box { margin-bottom: 2rem; flex: 1;}
.description-box h3 { margin: 0 0 0.5rem 0; font-size: 1.1rem; color: #050505; }
.description-box p { color: #65676b; line-height: 1.6; white-space: pre-wrap; margin: 0;}

.action-buttons { display: flex; gap: 1rem; margin-top: auto; }
.user-actions { flex-direction: column; gap: 0.75rem; }

.btn-primary {
  flex: 1; background: #03837b; color: white; border: none; padding: 0.8rem; border-radius: 8px; font-weight: bold; font-size: 1rem; cursor: pointer; transition: background 0.2s;
}
.btn-primary:hover:not(:disabled) { background: #033d3c; }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-secondary {
  flex: 1; background: #f0f2f5; color: #050505; border: none; padding: 0.8rem; border-radius: 8px; font-weight: bold; font-size: 1rem; cursor: pointer; transition: background 0.2s;
}
.btn-secondary:hover { background: #e4e6eb; }

.btn-danger {
  width: 100%; background: transparent; color: #e41e3f; border: 1px solid #e41e3f; padding: 0.8rem; border-radius: 8px; font-weight: bold; font-size: 1rem; cursor: pointer; transition: background 0.2s;
}
.btn-danger:hover { background: #ffebee; }

.btn-icon {
  background: #f0f2f5; border: none; border-radius: 8px; padding: 0 1rem; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; transition: background 0.2s;
}
.btn-icon:hover { background: #e4e6eb; }

/* Q&A Section */
.qa-section { margin-top: 2rem; }
.qa-divider { border: 0; border-top: 1px solid #e4e6eb; margin-bottom: 1.5rem; }
.qa-section h3 { margin: 0 0 1rem 0; font-size: 1.1rem; color: #050505; }
.empty-qa { color: #65676b; font-size: 0.9rem; margin-bottom: 1rem; }

.qa-list { display: flex; flex-direction: column; gap: 1rem; margin-bottom: 1.5rem; }
.qa-item { background: #f8f9fa; border-radius: 8px; padding: 1rem; font-size: 0.95rem; color: #050505;}
.qa-user { margin-bottom: 0.5rem; }
.qa-answer { margin-top: 0.5rem; border-left: 2px solid #03837b; padding-left: 0.8rem; color: #65676b;}

.qa-box { display: flex; gap: 0.5rem; }
.qa-reply { display: flex; gap: 0.5rem; margin-top: 0.5rem; }
.qa-input { flex: 1; padding: 0.75rem; border: 1px solid #ccd0d5; border-radius: 8px; font-family: inherit; font-size: 0.95rem; }
.qa-input:focus { outline: none; border-color: #03837b; }

.btn-auto { flex: none; width: auto; padding: 0.75rem 1.25rem; }
.btn-small { background: #03837b; color: white; border: none; padding: 0.5rem 1rem; border-radius: 6px; font-weight: bold; cursor: pointer; }
.btn-small:hover { background: #033d3c; }

@media (max-width: 768px) {
  .modal-content { flex-direction: column; }
  .product-gallery { height: 350px; flex: none; }
  .product-details { padding: 1.5rem; }
}
</style>
