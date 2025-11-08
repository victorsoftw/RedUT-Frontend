<!-- frontend/src/components/Feed/CreatePostModal.vue -->
<template>
  <div class="modal-overlay" @click="handleClose">
    <div class="modal-container" @click.stop>
      
      <!-- Header del modal -->
      <div class="modal-header">
        <h3>Crear publicación</h3>
        <button class="close-btn" @click="handleClose">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </div>

      <!-- Usuario info -->
      <div class="user-info">
        <img :src="currentUser?.foto || '/default-avatar.png'" alt="Tu foto" class="user-avatar" />
        <div>
          <h4>{{ currentUser?.nombre }}</h4>
          <p class="user-career">{{ userCareer }}</p>
        </div>
      </div>

      <!-- Textarea para el contenido -->
      <div class="post-input-section">
        <textarea
          v-model="postText"
          placeholder="¿Qué estás pensando?"
          class="post-textarea"
          :maxlength="220"
          ref="textareaRef"
        ></textarea>
        <div class="char-counter" :class="{ warning: postText.length > 200 }">
          {{ postText.length }}/220
        </div>
      </div>

      <!-- Preview de imágenes -->
      <div v-if="selectedImages.length > 0" class="images-preview">
        <div v-for="(image, index) in selectedImages" :key="index" class="image-preview-item">
          <img :src="image.preview" alt="Preview" />
          <button class="remove-image-btn" @click="removeImage(index)">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- Opciones de agregar contenido -->
      <div class="add-options">
        <p class="options-label">Agregar a tu publicación</p>
        <div class="options-buttons">
          <button class="option-btn" @click="triggerImageUpload" :disabled="selectedImages.length >= 4">
            <span class="option-icon">📷</span>
            <span>Foto/Video</span>
          </button>
          <button class="option-btn" disabled>
            <span class="option-icon">😊</span>
            <span>Sentimiento</span>
          </button>
          <button class="option-btn" disabled>
            <span class="option-icon">📍</span>
            <span>Ubicación</span>
          </button>
        </div>
      </div>

      <!-- Input oculto para seleccionar imágenes -->
      <input
        type="file"
        ref="imageInputRef"
        accept="image/*"
        multiple
        @change="handleImageSelect"
        style="display: none"
      />

      <!-- Botón de publicar -->
      <button 
        class="publish-btn" 
        :disabled="!canPublish || loading"
        @click="handlePublish"
      >
        {{ loading ? 'Publicando...' : 'Publicar' }}
      </button>

      <!-- Mensaje de error -->
      <p v-if="error" class="error-msg">{{ error }}</p>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, defineEmits } from 'vue'
import { CARRERAS_MAP } from '../../services/auth'

const emit = defineEmits(['close', 'created'])

const currentUser = ref(null)
const postText = ref('')
const selectedImages = ref([])
const loading = ref(false)
const error = ref(null)

const textareaRef = ref(null)
const imageInputRef = ref(null)

// Cargar usuario actual
onMounted(() => {
  const userData = localStorage.getItem('user')
  if (userData) {
    currentUser.value = JSON.parse(userData)
  }
  
  // Enfocar textarea
  if (textareaRef.value) {
    textareaRef.value.focus()
  }
})

// Computed
const userCareer = computed(() => {
  if (!currentUser.value?.matricula) return ''
  const prefijo = `al${currentUser.value.matricula.substring(0, 2)}`
  return CARRERAS_MAP[prefijo]?.nombre || ''
})

const canPublish = computed(() => {
  return postText.value.trim().length > 0 || selectedImages.value.length > 0
})

// Métodos
const handleClose = () => {
  emit('close')
}

const triggerImageUpload = () => {
  if (imageInputRef.value) {
    imageInputRef.value.click()
  }
}

const handleImageSelect = (event) => {
  const files = Array.from(event.target.files)
  
  // Límite de 4 imágenes
  const remainingSlots = 4 - selectedImages.value.length
  const filesToAdd = files.slice(0, remainingSlots)
  
  filesToAdd.forEach(file => {
    // Validar tamaño (máx 5MB)
    if (file.size > 5 * 1024 * 1024) {
      error.value = 'Las imágenes no deben superar los 5MB'
      return
    }
    
    // Crear preview
    const reader = new FileReader()
    reader.onload = (e) => {
      selectedImages.value.push({
        file: file,
        preview: e.target.result
      })
    }
    reader.readAsDataURL(file)
  })
  
  // Limpiar input
  event.target.value = ''
}

const removeImage = (index) => {
  selectedImages.value.splice(index, 1)
}

const handlePublish = async () => {
  if (!canPublish.value) return
  
  error.value = null
  loading.value = true
  
  try {
    // Crear FormData para enviar imágenes
    const formData = new FormData()
    formData.append('texto', postText.value.trim())
    
    selectedImages.value.forEach((image, index) => {
      formData.append(`images[${index}]`, image.file)
    })
    
    // Simular llamada a API (reemplazar con llamada real)
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // TODO: Reemplazar con llamada real a la API
    // const response = await api.post('/posts', formData, {
    //   headers: { 'Content-Type': 'multipart/form-data' }
    // })
    
    // Crear post mock para demostración
    const newPost = {
      id: Date.now(),
      user: {
        id: currentUser.value.id,
        nombre: currentUser.value.nombre,
        foto: currentUser.value.foto,
        carrera: userCareer.value
      },
      texto: postText.value.trim(),
      images: selectedImages.value.map(img => ({
        imagen_url: img.preview
      })),
      tiene_video: false,
      likes_count: 0,
      comments_count: 0,
      shares_count: 0,
      liked_by_me: false,
      created_at: new Date().toISOString()
    }
    
    emit('created', newPost)
    emit('close')
    
  } catch (err) {
    console.error('Error al publicar:', err)
    error.value = 'Error al crear la publicación. Intenta nuevamente.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 1rem;
}

.modal-container {
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.3);
}

/* === HEADER === */
.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  border-bottom: 1px solid #e4e6eb;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.25rem;
  color: #050505;
}

.close-btn {
  background: #e4e6eb;
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s;
}

.close-btn:hover {
  background: #d8dadf;
}

.close-btn svg {
  width: 20px;
  height: 20px;
  color: #050505;
}

/* === USER INFO === */
.user-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.user-info h4 {
  margin: 0;
  font-size: 0.95rem;
  color: #050505;
}

.user-career {
  margin: 0.2rem 0 0 0;
  font-size: 0.8rem;
  color: #00b49d;
  font-weight: 600;
}

/* === POST INPUT === */
.post-input-section {
  padding: 0 1rem 1rem;
  position: relative;
}

.post-textarea {
  width: 100%;
  min-height: 120px;
  border: none;
  resize: none;
  font-size: 1.5rem;
  color: #050505;
  font-family: inherit;
  padding: 0.5rem 0;
}

.post-textarea:focus {
  outline: none;
}

.post-textarea::placeholder {
  color: #b0b3b8;
}

.char-counter {
  text-align: right;
  font-size: 0.8rem;
  color: #65676b;
  margin-top: 0.5rem;
}

.char-counter.warning {
  color: #e41e3f;
  font-weight: 600;
}

/* === IMAGES PREVIEW === */
.images-preview {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.5rem;
  padding: 0 1rem 1rem;
}

.image-preview-item {
  position: relative;
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
}

.image-preview-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-image-btn {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background: rgba(0, 0, 0, 0.7);
  border: none;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s;
}

.remove-image-btn:hover {
  background: rgba(0, 0, 0, 0.85);
}

.remove-image-btn svg {
  width: 16px;
  height: 16px;
  color: white;
}

/* === ADD OPTIONS === */
.add-options {
  padding: 0.75rem 1rem;
  border: 1px solid #e4e6eb;
  border-radius: 8px;
  margin: 0 1rem 1rem;
}

.options-label {
  margin: 0 0 0.75rem 0;
  font-size: 0.9rem;
  color: #050505;
  font-weight: 600;
}

.options-buttons {
  display: flex;
  gap: 0.5rem;
}

.option-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.5rem;
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
  font-size: 0.85rem;
  color: #050505;
}

.option-btn:not(:disabled):hover {
  background: #f0f2f5;
}

.option-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.option-icon {
  font-size: 1.2rem;
}

/* === PUBLISH BUTTON === */
.publish-btn {
  width: calc(100% - 2rem);
  margin: 0 1rem 1rem;
  padding: 0.75rem;
  background: #00b49d;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s;
}

.publish-btn:not(:disabled):hover {
  background: #009688;
}

.publish-btn:disabled {
  background: #e4e6eb;
  color: #bcc0c4;
  cursor: not-allowed;
}

/* === ERROR === */
.error-msg {
  color: #e41e3f;
  font-size: 0.85rem;
  text-align: center;
  padding: 0 1rem 1rem;
  margin: 0;
}

/* === SCROLLBAR === */
.modal-container::-webkit-scrollbar {
  width: 8px;
}

.modal-container::-webkit-scrollbar-track {
  background: #f0f2f5;
}

.modal-container::-webkit-scrollbar-thumb {
  background: #bcc0c4;
  border-radius: 4px;
}

.modal-container::-webkit-scrollbar-thumb:hover {
  background: #8a8d91;
}

/* === RESPONSIVE === */
@media (max-width: 640px) {
  .modal-container {
    max-width: 100%;
    border-radius: 0;
    max-height: 100vh;
  }

  .post-textarea {
    font-size: 1.25rem;
  }
}
</style>