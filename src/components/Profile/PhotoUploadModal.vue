<!-- frontend/src/components/Profile/PhotoUploadModal.vue -->
<template>
  <div class="modal-overlay" @click="handleClose">
    <div class="modal-container" @click.stop>
      
      <!-- Header -->
      <div class="modal-header">
        <h3>Actualizar foto de perfil</h3>
        <button class="close-btn" @click="handleClose">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </div>

      <!-- Body -->
      <div class="modal-body">
        
        <!-- Preview de la imagen -->
        <div class="preview-section">
          <div class="preview-container">
            <img 
              :src="previewUrl || currentPhotoUrl" 
              alt="Preview" 
              class="preview-image"
            />
          </div>
          <p class="preview-hint">La imagen se mostrará en forma circular</p>
        </div>

        <!-- Botones de acción -->
        <div class="action-buttons">
          <button class="btn-select" @click="triggerFileInput" :disabled="loading">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
            </svg>
            {{ selectedFile ? 'Cambiar imagen' : 'Seleccionar imagen' }}
          </button>

          <button 
            v-if="currentPhoto && !currentPhoto.includes('avatar-') && !currentPhoto.includes('googleusercontent')" 
            @click="handleDelete"
            class="btn-delete"
            :disabled="loading"
          >
            Eliminar foto actual
          </button>

          <button 
            v-if="selectedFile"
            class="btn-remove"
            @click="removeSelection"
            :disabled="loading"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
            Cancelar selección
          </button>
        </div>

        <!-- Input oculto -->
        <input
          ref="fileInputRef"
          type="file"
          accept="image/*"
          @change="handleFileSelect"
          style="display: none"
        />

        <!-- Información -->
        <div class="info-box">
          <p><strong>Requisitos:</strong></p>
          <ul>
            <li>Formato: JPG, JPEG, PNG</li>
            <li>Tamaño máximo: 5MB</li>
            <li>Recomendado: Imagen cuadrada</li>
          </ul>
        </div>

        <!-- Error -->
        <p v-if="error" class="error-msg">{{ error }}</p>

      </div>

      <!-- Footer -->
      <div class="modal-footer">
        <button class="btn-secondary" @click="handleClose" :disabled="loading">
          Cancelar
        </button>
        <button 
          class="btn-primary" 
          @click="handleUpload"
          :disabled="!selectedFile || loading"
        >
          {{ loading ? 'Subiendo...' : 'Guardar cambios' }}
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import api from '../../services/api' // 🔥 IMPORTAR API

const emit = defineEmits(['close', 'uploaded', 'deleted'])

const apiUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'

const fileInputRef = ref(null)
const selectedFile = ref(null)
const previewUrl = ref(null)
const loading = ref(false) // 🔥 USAR loading, NO uploading
const error = ref(null)

// 🔥 COMPUTED PARA FOTO ACTUAL
const currentPhoto = computed(() => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  return user.foto || null
})

// Computed para URL de foto actual
const currentPhotoUrl = computed(() => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  
  if (!user.foto) {
    // Usar avatar SVG por defecto
    const genero = user.genero?.toLowerCase()
    if (genero === 'masculino') return '/avatar-male.svg'
    if (genero === 'femenino') return '/avatar-female.svg'
    return '/avatar-default.svg'
  }
  
  // Si es URL completa (ej: Google), devolver tal cual
  if (user.foto.startsWith('http')) {
    return user.foto
  }
  
  // Si es ruta relativa, construir URL completa
  return `${apiUrl}/media/file?path=${user.foto}`
})

// Métodos
const handleClose = () => {
  if (!loading.value) {
    emit('close')
  }
}

const triggerFileInput = () => {
  if (fileInputRef.value && !loading.value) {
    fileInputRef.value.click()
  }
}

const handleFileSelect = (event) => {
  const file = event.target.files[0]
  if (!file) return

  error.value = null

  // Validar tipo de archivo
  if (!file.type.startsWith('image/')) {
    error.value = 'Por favor selecciona una imagen válida'
    return
  }

  // Validar tamaño (5MB)
  if (file.size > 5 * 1024 * 1024) {
    error.value = 'La imagen no debe superar los 5MB'
    return
  }

  // Validar formato
  const validFormats = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
  if (!validFormats.includes(file.type.toLowerCase())) {
    error.value = 'Solo se permiten imágenes JPG, JPEG, PNG, GIF o WEBP'
    return
  }

  selectedFile.value = file

  // Crear preview
  const reader = new FileReader()
  reader.onload = (e) => {
    previewUrl.value = e.target.result
  }
  reader.readAsDataURL(file)
}

const removeSelection = () => {
  selectedFile.value = null
  previewUrl.value = null
  error.value = null
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

const handleUpload = async () => {
  if (!selectedFile.value) {
    error.value = 'Por favor selecciona una imagen'
    return
  }

  loading.value = true // 🔥 USAR loading
  error.value = null

  try {
    const formData = new FormData()
    formData.append('foto', selectedFile.value)

    console.log('📤 Subiendo foto...')

    const response = await api.post('/perfil/foto', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })

    console.log('✅ Respuesta del servidor:', response.data)

    // 🔥 ACTUALIZAR FOTO EN LOCALSTORAGE
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    
    // El backend puede devolver 'url', 'path', o 'foto_url'
    const newFoto = response.data.url || response.data.path || response.data.foto_url
    
    user.foto = newFoto
    localStorage.setItem('user', JSON.stringify(user))
    window.dispatchEvent(new CustomEvent('profile-updated'))
    
    console.log('✅ Foto actualizada en localStorage:', user.foto)

    emit('uploaded', newFoto)
    emit('close')

  } catch (err) {
    console.error('❌ Error al subir foto:', err)
    error.value = err.response?.data?.message || 'Error al subir la imagen'
  } finally {
    loading.value = false
  }
}

const handleDelete = async () => {
  if (!confirm('¿Estás seguro de eliminar tu foto de perfil?')) return

  error.value = null
  loading.value = true

  try {
    console.log('🗑️ Eliminando foto...')
    
    await api.delete('/perfil/foto')
    
    console.log('✅ Foto eliminada del servidor')
    
    // 🔥 ACTUALIZAR LOCALSTORAGE
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    user.foto = null
    localStorage.setItem('user', JSON.stringify(user))
    window.dispatchEvent(new CustomEvent('profile-updated'))
    
    console.log('✅ Foto eliminada de localStorage')
    
    emit('deleted')
    emit('close')

  } catch (err) {
    console.error('❌ Error al eliminar foto:', err)
    error.value = err.response?.data?.message || 'Error al eliminar la foto'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 1rem;
}

.modal-container {
  background: var(--bg-card, white);
  border-radius: 16px;
  max-width: 500px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px var(--shadow-color, rgba(0, 0, 0, 0.3));
  border: 1px solid var(--border-color, #e5e7eb);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color, #e5e7eb);
}

.modal-header h3 {
  margin: 0;
  font-size: 1.25rem;
  color: var(--text-main, #111827);
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  color: var(--text-secondary, #6b7280);
  transition: color 0.2s;
}

.close-btn:hover {
  color: var(--danger-color, #ef4444);
}

.close-btn svg {
  width: 24px;
  height: 24px;
}

.modal-body {
  padding: 1.5rem;
}

.preview-section {
  text-align: center;
  margin-bottom: 2rem;
}

.preview-container {
  width: 200px;
  height: 200px;
  margin: 0 auto 1rem;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid var(--border-color, #e5e7eb);
  background: var(--hover-bg, #f3f4f6);
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-hint {
  color: var(--text-secondary, #6b7280);
  font-size: 0.875rem;
  margin: 0;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.btn-select,
.btn-delete,
.btn-remove {
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border: none;
}

.btn-select {
  background: var(--primary-color, #03837b);
  color: white;
}

.btn-select:hover:not(:disabled) {
  background: #033d3c;
}

.btn-delete {
  background: var(--danger-color, #ef4444);
  color: white;
}

.btn-delete:hover:not(:disabled) {
  background: #dc2626;
}

.btn-remove {
  background: var(--hover-bg, #f3f4f6);
  color: var(--text-main, #6b7280);
}

.btn-remove:hover:not(:disabled) {
  background: var(--border-color, #e5e7eb);
}

.btn-select:disabled,
.btn-delete:disabled,
.btn-remove:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-select svg,
.btn-remove svg {
  width: 20px;
  height: 20px;
}

.info-box {
  background: var(--hover-bg, #f3f4f6);
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
  border: 1px solid var(--border-color, #e5e7eb);
}

.info-box p {
  margin: 0 0 0.5rem 0;
  color: var(--text-main, #374151);
  font-size: 0.875rem;
}

.info-box ul {
  margin: 0;
  padding-left: 1.5rem;
  color: var(--text-secondary, #6b7280);
  font-size: 0.875rem;
}

.info-box li {
  margin-bottom: 0.25rem;
}

.error-msg {
  color: var(--danger-color, #ef4444);
  background: rgba(239, 68, 68, 0.1);
  padding: 0.75rem;
  border-radius: 8px;
  margin: 0;
  font-size: 0.875rem;
  border: 1px solid rgba(239, 68, 68, 0.3);
}

.modal-footer {
  display: flex;
  gap: 0.75rem;
  padding: 1.5rem;
  border-top: 1px solid var(--border-color, #e5e7eb);
}

.btn-secondary,
.btn-primary {
  flex: 1;
  padding: 0.75rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-secondary {
  background: var(--hover-bg, #f3f4f6);
  color: var(--text-main, #374151);
  border: 1px solid var(--border-color, #e5e7eb);
}

.btn-secondary:hover:not(:disabled) {
  background: var(--border-color, #e5e7eb);
}

.btn-primary {
  background: var(--primary-color, #03837b);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #033d3c;
}

.btn-primary:disabled,
.btn-secondary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>


