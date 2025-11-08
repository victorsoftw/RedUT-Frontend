<!-- frontend/src/components/Profile/PhotoUploadModal.vue -->
<template>
  <div class="modal-overlay" @click="$emit('close')">
    <div class="modal-container" @click.stop>
      
      <div class="modal-header">
        <h3>Actualizar foto de perfil</h3>
        <button class="close-btn" @click="$emit('close')">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </div>

      <div class="modal-body">
        
        <!-- Preview de la imagen -->
        <div v-if="previewUrl" class="preview-section">
          <img :src="previewUrl" alt="Preview" class="preview-image" />
          <button class="remove-preview-btn" @click="removePreview">
            Cambiar imagen
          </button>
        </div>

        <!-- Upload area -->
        <div v-else class="upload-area" @click="triggerFileInput">
          <div class="upload-icon">📷</div>
          <p class="upload-text">Haz clic para seleccionar una foto</p>
          <p class="upload-hint">JPG, PNG o GIF (máx. 5MB)</p>
        </div>

        <input
          ref="fileInputRef"
          type="file"
          accept="image/*"
          @change="handleFileSelect"
          style="display: none"
        />

        <!-- Error message -->
        <p v-if="error" class="error-msg">{{ error }}</p>

      </div>

      <div class="modal-footer">
        <button class="btn-secondary" @click="$emit('close')">
          Cancelar
        </button>
        <button 
          class="btn-primary" 
          :disabled="!selectedFile || loading"
          @click="handleUpload"
        >
          {{ loading ? 'Subiendo...' : 'Guardar' }}
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, defineEmits } from 'vue'
import { updateProfilePhoto } from '../../services/profile'

const emit = defineEmits(['close', 'uploaded'])

const fileInputRef = ref(null)
const selectedFile = ref(null)
const previewUrl = ref(null)
const loading = ref(false)
const error = ref(null)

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

  // Validar tamaño (máx 5MB)
  if (file.size > 5 * 1024 * 1024) {
    error.value = 'La imagen no debe superar los 5MB'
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

const removePreview = () => {
  selectedFile.value = null
  previewUrl.value = null
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

const handleUpload = async () => {
  if (!selectedFile.value) return

  error.value = null
  loading.value = true

  try {
    const formData = new FormData()
    formData.append('foto', selectedFile.value)

    const response = await updateProfilePhoto(formData)
    
    emit('uploaded', response.data.foto_url)
  } catch (err) {
    console.error('Error al subir foto:', err)
    error.value = err.response?.data?.message || 'Error al subir la foto'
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
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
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

.modal-body {
  padding: 1.5rem;
}

/* Preview */
.preview-section {
  text-align: center;
}

.preview-image {
  width: 200px;
  height: 200px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 1rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.remove-preview-btn {
  padding: 0.5rem 1rem;
  background: #e4e6eb;
  color: #050505;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background 0.2s;
}

.remove-preview-btn:hover {
  background: #d8dadf;
}

/* Upload area */
.upload-area {
  border: 2px dashed #ccd0d5;
  border-radius: 12px;
  padding: 3rem 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.upload-area:hover {
  border-color: #00b49d;
  background: #f7fffe;
}

.upload-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.upload-text {
  font-size: 1rem;
  color: #050505;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
}

.upload-hint {
  font-size: 0.85rem;
  color: #65676b;
  margin: 0;
}

.error-msg {
  color: #c41e3a;
  font-size: 0.9rem;
  text-align: center;
  margin-top: 1rem;
  padding: 0.75rem;
  background: #fee;
  border-radius: 6px;
}

.modal-footer {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  padding: 1rem 1.5rem;
  border-top: 1px solid #e4e6eb;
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
  background: #00b49d;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #009688;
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
  .modal-footer {
    flex-direction: column-reverse;
  }

  .btn-primary,
  .btn-secondary {
    width: 100%;
  }
}
</style>