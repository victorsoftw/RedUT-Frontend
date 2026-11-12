<!-- frontend/src/components/Feed/CreatePostModal.vue -->
<template>
  <div class="modal-overlay" @click="handleClose">
    <div class="modal-container" @click.stop>
      
      <!-- Header -->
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
        <img :src="userAvatar" alt="Tu foto" class="user-avatar" />
        <div>
          <h4>{{ currentUser?.nombre }}</h4>
          <p class="user-career">{{ currentUser?.carrera || 'Desarrollo de Software' }}</p>
        </div>
      </div>

      <!-- Textarea -->
      <div class="post-input-section">
        <textarea
          v-model="postText"
          placeholder="¿Qué quieres compartir?"
          class="post-textarea"
          :class="{ 'textarea-blocked': filterError }"
          :maxlength="600"
          ref="textareaRef"
        ></textarea>
        <div class="char-counter-row">
          <span v-if="filterError" class="filter-warning">
            <svg viewBox="0 0 24 24" fill="currentColor" class="shield-icon"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1 14H9V9h2v6zm0-8H9V5h2v2z"/></svg>
            Lenguaje no permitido en RedUT
          </span>
          <span v-else style="flex:1"></span>
          <div class="char-counter" :class="{ warning: postText.length > 550, danger: postText.length >= 590 }">
            {{ postText.length }}/600
          </div>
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

      <!-- Preview del video -->
      <div v-if="selectedVideo" class="video-preview">
        <video :src="selectedVideo.preview" controls playsinline preload="metadata"></video>
        <span v-if="selectedVideo.duration" class="video-duration">{{ selectedVideo.duration.toFixed(1) }} s</span>
        <button class="remove-image-btn" @click="removeVideo" :disabled="loading">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </div>

      <!-- ¿Quién la puede ver? -->
      <div class="alcance-selector" role="radiogroup" aria-label="Quién puede ver la publicación">
        <span class="alcance-label">Visible para:</span>
        <button
          type="button"
          :class="['alcance-btn', { active: alcance === 'todas' }]"
          :aria-pressed="alcance === 'todas'"
          @click="alcance = 'todas'"
          :disabled="loading"
        >🌎 Todas las universidades</button>
        <button
          type="button"
          :class="['alcance-btn', { active: alcance === 'universidad' }]"
          :aria-pressed="alcance === 'universidad'"
          @click="alcance = 'universidad'"
          :disabled="loading"
        >🏫 Solo {{ miUniversidad }}</button>
      </div>

      <!-- Agregar contenido -->
      <div class="add-options">
        <p class="options-label">Agregar a tu publicación</p>
        <div class="options-buttons">
          <button class="option-btn" @click="triggerImageUpload" :disabled="selectedImages.length >= 4 || !!selectedVideo">
            <Camera class="option-icon w-5 h-5" />
            <span>Foto</span>
          </button>

          <button class="option-btn" @click="triggerVideoUpload" :disabled="selectedImages.length > 0 || !!selectedVideo" title="Video de máximo 15 segundos">
            <Video class="option-icon w-5 h-5" />
            <span>Video</span>
          </button>
          
          <div class="emoji-picker-wrapper">
            <button class="option-btn" @click="showEmojiPicker = !showEmojiPicker">
              <Smile class="option-icon w-5 h-5" />
              <span>Emoji</span>
            </button>
            
          </div>
        </div>
      </div>
      
      <!-- Emoji Picker via Teleport -->
      <teleport to="body">
        <EmojiPicker
          v-if="showEmojiPicker"
          @select="insertEmoji"
          @close="showEmojiPicker = false"
        />
      </teleport>

      <!-- Input oculto -->
      <input
        type="file"
        ref="imageInputRef"
        accept="image/jpeg,image/jpg,image/png,image/gif"
        multiple
        @change="handleImageSelect"
        style="display: none"
      />

      <input
        type="file"
        ref="videoInputRef"
        accept="video/mp4,video/quicktime,video/x-m4v,.mp4,.mov,.m4v"
        @change="handleVideoSelect"
        style="display: none"
      />

      <!-- Botón publicar -->
      <button 
        class="publish-btn" 
        :disabled="!canPublish || loading || !!filterError"
        @click="handlePublish"
      >
        {{ loading ? (uploadProgress !== null && selectedVideo ? `Subiendo video… ${uploadProgress}%` : 'Publicando...') : 'Publicar' }}
      </button>

      <!-- Error -->
      <p v-if="error" class="error-msg">{{ error }}</p>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { createPost } from '@/services/posts'
import { Camera, Smile, Video } from 'lucide-vue-next'
import EmojiPicker from '../Common/EmojiPicker.vue'
import { checkContent } from '@/composables/useContentFilter'

const emit = defineEmits(['close', 'created'])

// Desde "Mi Universidad" / "Mi Carrera" se publica solo para tu universidad;
// desde "Todos" / "Siguiendo", para todas. El estudiante lo puede cambiar.
const props = defineProps({
  alcanceInicial: { type: String, default: 'todas' }
})
const alcance = ref(props.alcanceInicial === 'universidad' ? 'universidad' : 'todas')

const miUniversidad = (() => {
  try {
    const u = JSON.parse(localStorage.getItem('user') || '{}')
    return u.universidad_corto || 'mi universidad'
  } catch (e) { return 'mi universidad' }
})()

const apiUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'

const currentUser = ref(null)
const postText = ref('')
const selectedImages = ref([])
const selectedVideo = ref(null) // { file, preview, duration }
const uploadProgress = ref(null)

// Mismos límites que el backend
const VIDEO_MAX_SECONDS = 15
const VIDEO_MAX_MB = 50
const loading = ref(false)
const error = ref(null)
const filterError = ref(false)
const showEmojiPicker = ref(false)

const textareaRef = ref(null)
const imageInputRef = ref(null)
const videoInputRef = ref(null)

onMounted(() => {
  const userData = localStorage.getItem('user')
  if (userData) {
    currentUser.value = JSON.parse(userData)
  }
  
  if (textareaRef.value) {
    textareaRef.value.focus()
  }
})

// Computed
const userAvatar = computed(() => {
  if (!currentUser.value?.foto) return '/avatar-default.svg'
  if (currentUser.value.foto.startsWith('http')) return currentUser.value.foto
  return `${apiUrl}/media/file?path=${currentUser.value.foto}`
})

const canPublish = computed(() => {
  return postText.value.trim().length > 0 || selectedImages.value.length > 0 || !!selectedVideo.value
})

// Vigilar el texto para filtrar en tiempo real
watch(postText, (newVal) => {
  if (!newVal.trim()) {
    filterError.value = false
    return
  }
  const result = checkContent(newVal)
  filterError.value = !result.clean
})

// Métodos
const handleClose = () => {
  if (loading.value) return // no cerrar a media subida
  showEmojiPicker.value = false
  releaseVideoPreview()
  emit('close')
}

const insertEmoji = (emoji) => {
  postText.value += emoji
  showEmojiPicker.value = false
  if (textareaRef.value) {
    textareaRef.value.focus()
  }
}

const triggerImageUpload = () => {
  if (imageInputRef.value) {
    imageInputRef.value.click()
  }
}

const handleImageSelect = (event) => {
  const files = Array.from(event.target.files)
  
  const remainingSlots = 4 - selectedImages.value.length
  const filesToAdd = files.slice(0, remainingSlots)
  
  filesToAdd.forEach(file => {
    if (!file.type.startsWith('image/')) {
      error.value = 'Solo se permiten imágenes'
      return
    }
    
    if (file.size > 10 * 1024 * 1024) {
      error.value = 'Las imágenes no deben superar los 10 MB'
      return
    }
    
    const reader = new FileReader()
    reader.onload = (e) => {
      selectedImages.value.push({
        file: file,
        preview: e.target.result
      })
    }
    reader.readAsDataURL(file)
  })
  
  event.target.value = ''
}

const triggerVideoUpload = () => {
  if (videoInputRef.value) {
    videoInputRef.value.click()
  }
}

// Lee la duración del video en el navegador antes de subirlo
const readVideoDuration = (url) => new Promise((resolve) => {
  const v = document.createElement('video')
  v.preload = 'metadata'
  v.muted = true
  v.onloadedmetadata = () => resolve(Number.isFinite(v.duration) ? v.duration : null)
  v.onerror = () => resolve(null) // algunos formatos (p. ej. HEVC en ciertos navegadores) no se pueden leer aquí; el servidor lo revisa
  v.src = url
})

const handleVideoSelect = async (event) => {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return
  error.value = null

  const okType = ['video/mp4', 'video/quicktime', 'video/x-m4v'].includes(file.type) || /\.(mp4|mov|m4v)$/i.test(file.name)
  if (!okType) {
    error.value = 'El video debe ser MP4 o MOV'
    return
  }

  if (file.size > VIDEO_MAX_MB * 1024 * 1024) {
    error.value = `El video no debe pesar más de ${VIDEO_MAX_MB} MB. Grábalo en 1080p o menos.`
    return
  }

  const preview = URL.createObjectURL(file)
  const duration = await readVideoDuration(preview)

  if (duration !== null && duration > VIDEO_MAX_SECONDS + 0.5) {
    URL.revokeObjectURL(preview)
    error.value = `Tu video dura ${duration.toFixed(1)} segundos. El máximo es ${VIDEO_MAX_SECONDS} segundos.`
    return
  }

  releaseVideoPreview()
  selectedVideo.value = { file, preview, duration }
}

const releaseVideoPreview = () => {
  if (selectedVideo.value?.preview) URL.revokeObjectURL(selectedVideo.value.preview)
}

const removeVideo = () => {
  releaseVideoPreview()
  selectedVideo.value = null
  error.value = null
}

const removeImage = (index) => {
  selectedImages.value.splice(index, 1)
  error.value = null
}

const handlePublish = async () => {
  if (!canPublish.value || filterError.value) return
  
  error.value = null
  loading.value = true
  
  try {
    const formData = new FormData()
    formData.append('texto', postText.value.trim())
    formData.append('alcance', alcance.value)
    
    selectedImages.value.forEach((image) => {
      formData.append(`imagenes[]`, image.file)
    })

    if (selectedVideo.value) {
      formData.append('video', selectedVideo.value.file)
    }

    uploadProgress.value = 0
    const response = await createPost(formData, (pct) => { uploadProgress.value = pct })
    
    loading.value = false
    releaseVideoPreview()
    emit('created', response.post)
    emit('close')
    
  } catch (err) {
    console.error('Error al publicar:', err)
    
    if (err.response?.status === 413) {
      error.value = `El archivo es demasiado pesado. El video no debe pesar más de ${VIDEO_MAX_MB} MB.`
    } else if (err.response?.data?.message && err.response?.status === 422) {
      error.value = err.response.data.message
    } else if (err.response?.data?.errors) {
      const errors = err.response.data.errors
      error.value = Object.values(errors).flat().join(', ')
    } else if (err.response?.data?.message) {
      error.value = err.response.data.message
    } else {
      error.value = 'Error al crear la publicación'
    }
  } finally {
    loading.value = false
    uploadProgress.value = null
  }
}
</script>

<style scoped>
/* (Mantener los mismos estilos que ya tienes) */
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
  background: var(--bg-card);
  border-radius: 12px;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 12px 48px var(--shadow-color);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  border-bottom: 1px solid var(--border-color);
}

.modal-header h3 {
  margin: 0;
  font-size: 1.25rem;
  color: var(--text-main);
}

.close-btn {
  background: var(--hover-bg);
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
  background: var(--border-color);
}

.close-btn svg {
  width: 20px;
  height: 20px;
  color: var(--text-main);
}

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
  color: var(--text-main);
}

.user-career {
  margin: 0.2rem 0 0 0;
  font-size: 0.8rem;
  color: var(--primary-color);
  font-weight: 600;
}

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
  color: var(--text-main);
  background: transparent;
  font-family: inherit;
  padding: 0.5rem 0;
}

.post-textarea:focus {
  outline: none;
}

.post-textarea::placeholder {
  color: var(--text-secondary);
}

.char-counter-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 0.5rem;
  gap: 0.5rem;
}

.char-counter {
  text-align: right;
  font-size: 0.8rem;
  color: var(--text-secondary);
  transition: color 0.2s;
  white-space: nowrap;
}

.char-counter.warning {
  color: #f59e0b;
  font-weight: 600;
}

.char-counter.danger {
  color: #e41e3f;
  font-weight: 700;
}

.filter-warning {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.78rem;
  color: #e41e3f;
  font-weight: 500;
  animation: fadeInFilter 0.2s ease;
}

.shield-icon {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
  fill: #e41e3f;
}

.textarea-blocked {
  border-bottom: 2px solid #e41e3f !important;
  transition: border-color 0.2s;
}

@keyframes fadeInFilter {
  from { opacity: 0; transform: translateY(-4px); }
  to   { opacity: 1; transform: translateY(0); }
}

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

.alcance-selector {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
  margin: 0 1rem 0.75rem;
}

.alcance-label {
  font-size: 0.8rem;
  color: var(--text-secondary);
  margin-right: 0.15rem;
}

.alcance-btn {
  padding: 0.3rem 0.7rem;
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--hover-bg);
  color: var(--text-main);
  font-size: 0.8rem;
  cursor: pointer;
}

.alcance-btn.active {
  background: #03837b;
  border-color: #03837b;
  color: #fff;
  font-weight: 600;
}

.video-preview {
  position: relative;
  margin: 0 1rem 1rem;
  border-radius: 8px;
  overflow: hidden;
  background: #000;
}

.video-preview video {
  width: 100%;
  max-height: 320px;
  display: block;
}

.video-duration {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
  font-size: 0.75rem;
  padding: 0.15rem 0.45rem;
  border-radius: 4px;
}

.add-options {
  padding: 0.75rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  margin: 0 1rem 1rem;
}

.options-label {
  margin: 0 0 0.75rem 0;
  font-size: 0.9rem;
  color: var(--text-main);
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
  color: var(--text-main);
}

.option-btn:not(:disabled):hover {
  background: var(--hover-bg);
}

.option-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.option-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.emoji-picker-wrapper {
  position: relative;
  flex: 1;
  display: flex;
}

.publish-btn {
  width: calc(100% - 2rem);
  margin: 0 1rem 1rem;
  padding: 0.75rem;
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s;
}

.publish-btn:not(:disabled):hover {
  background: var(--hover-bg);
}

.publish-btn:disabled {
  background: var(--bg-layout);
  color: var(--text-secondary);
  cursor: not-allowed;
}

.error-msg {
  color: #e41e3f;
  font-size: 0.85rem;
  text-align: center;
  padding: 0 1rem 1rem;
  margin: 0;
}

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

.w-5 { width: 1.25rem; }
.h-5 { height: 1.25rem; }
</style>


