<!-- frontend/src/components/Profile/CoverPhotoModal.vue -->
<template>
  <div class="modal-overlay" @click="handleClose">
    <div class="modal-container" @click.stop>
      
      <!-- Header -->
      <div class="modal-header">
        <h3>Actualizar foto de portada</h3>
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
              :src="previewUrl || '/default-cover.jpg'" 
              alt="Preview" 
              class="preview-image"
            />
          </div>
          <p class="preview-hint">La imagen se mostrará en formato panorámico</p>
        </div>

        <!-- Botones de acción -->
        <div class="action-buttons">
          <button class="btn-select" @click="triggerFileInput">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
            </svg>
            {{ selectedFile ? 'Cambiar imagen' : 'Seleccionar imagen' }}
          </button>

          <button 
            v-if="selectedFile"
            class="btn-remove"
            @click="removeSelection"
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
            <li>Formato: JPG, JPEG o PNG</li>
            <li>Tamaño máximo: 5MB</li>
            <li>Recomendado: Imagen horizontal (1920x1080)</li>
          </ul>
        </div>

        <!-- Error -->
        <p v-if="error" class="error-msg">{{ error }}</p>

      </div>

      <!-- Footer -->
      <div class="modal-footer">
        <button class="btn-secondary" @click="handleClose">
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
import { ref } from 'vue'
import { updateCoverPhoto } from '../../services/profile'

const emit = defineEmits(['close', 'uploaded'])

const fileInputRef = ref(null)
const selectedFile = ref(null)
const previewUrl = ref(null)
const loading = ref(false)
const error = ref(null)

// Métodos
const handleClose = () => {
  if (!loading.value) {
    emit('close')
  }
}

const triggerFileInput = () => {
  if (fileInputRef.value) {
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
  const validFormats = ['image/jpeg', 'image/jpg', 'image/png']
  if (!validFormats.includes(file.type)) {
    error.value = 'Solo se permiten imágenes JPG, JPEG o PNG'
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
  if (!selectedFile.value) return

  error.value = null
  loading.value = true

  try {
    const response = await updateCoverPhoto(selectedFile.value)
    
    // Emitir evento de éxito con la URL completa
    emit('uploaded', response.url)
    emit('close')

  } catch (err) {
    console.error('Error al subir foto de portada:', err)
    
    if (err.response?.data?.errors) {
      const errors = err.response.data.errors
      error.value = Object.values(errors).flat().join(', ')
    } else if (err.response?.data?.message) {
      error.value = err.response.data.message
    } else {
      error.value = 'Error al subir la foto. Intenta nuevamente.'
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* Reutilizamos los estilos del PhotoUploadModal */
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
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e4e6eb;
  position: sticky;
  top: 0;
  background: white;
  z-index: 1;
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

.modal-body {
  padding: 1.5rem;
}

.preview-section {
  text-align: center;
  margin-bottom: 1.5rem;
}

.preview-container {
  width: 100%;
  height: 200px;
  margin: 0 auto 1rem;
  border-radius: 8px;
  overflow: hidden;
  border: 4px solid #e4e6eb;
  background: #f0f2f5;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-hint {
  font-size: 0.85rem;
  color: #65676b;
  margin: 0;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.btn-select,
.btn-remove {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  font-size: 0.95rem;
}

.btn-select {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-select:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-select svg,
.btn-remove svg {
  width: 20px;
  height: 20px;
}

.btn-remove {
  background: #f0f2f5;
  color: #050505;
}

.btn-remove:hover {
  background: #e4e6eb;
}

.info-box {
  background: #f0f2f5;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
}

.info-box p {
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
  color: #050505;
}

.info-box ul {
  margin: 0;
  padding-left: 1.5rem;
  font-size: 0.85rem;
  color: #65676b;
}

.info-box li {
  margin-bottom: 0.25rem;
}

.error-msg {
  color: #c41e3a;
  font-size: 0.9rem;
  text-align: center;
  padding: 0.75rem;
  background: #fee;
  border-radius: 6px;
  border: 1px solid #c41e3a;
  margin: 0;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid #e4e6eb;
  position: sticky;
  bottom: 0;
  background: white;
}

.btn-primary,
.btn-secondary {
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.95rem;
  border: none;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-primary:disabled {
  background: #ccd0d5;
  cursor: not-allowed;
}

.btn-secondary {
  background: #e4e6eb;
  color: #050505;
}

.btn-secondary:hover {
  background: #d8dadf;
}

@media (max-width: 640px) {
  .modal-container {
    max-width: 100%;
    border-radius: 0;
    max-height: 100vh;
  }

  .preview-container {
    height: 150px;
  }
}
</style>


