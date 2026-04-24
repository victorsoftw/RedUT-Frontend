<!-- frontend/src/components/Marketplace/CreateProductModal.vue -->
<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-wrapper">
      <div class="modal-header">
        <h2>Publicar un Producto</h2>
        <button class="close-btn" @click="$emit('close')">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </div>

      <div class="modal-content">
        <form @submit.prevent="handleSubmit">
          <div class="form-group">
            <label>Título del producto *</label>
            <input type="text" v-model="form.title" required placeholder="Ej. Laptops Dell Inpiron" maxlength="100"/>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Precio (MXN) *</label>
              <input type="number" v-model="form.price" required min="0" placeholder="0.00" step="0.01"/>
            </div>
            <div class="form-group">
              <label>Categoría *</label>
              <select v-model="form.category" required>
                <option value="" disabled>Selecciona una</option>
                <option value="Tecnología">Tecnología y Electrónica</option>
                <option value="Libros">Libros y Material Médico</option>
                <option value="Ropa">Ropa y Accesorios</option>
                <option value="Hogar">Hogar y Muebles</option>
                <option value="Servicios">Servicios y Tutorías</option>
                <option value="Otros">Otros</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label>Descripción *</label>
            <textarea 
              v-model="form.description" 
              required 
              rows="4" 
              placeholder="Describe el estado de tu producto, entrega o tu número de WhatsApp para contacto."
            ></textarea>
          </div>

          <div class="form-group">
            <label>Fotos (Máximo 4) *</label>
            <div class="photo-uploader">
              <input 
                type="file" 
                id="product-photos"
                multiple 
                accept="image/*" 
                @change="handleFileChange" 
                class="file-input"
              />
              <label for="product-photos" class="upload-btn" :class="{ disabled: previews.length >= 4 }">
                <span>➕ Añadir fotos</span>
              </label>
              
              <div class="previews-grid" v-if="previews.length > 0">
                <div class="preview-item" v-for="(src, index) in previews" :key="index">
                  <img :src="src" />
                  <button type="button" class="remove-photo" @click="removePhoto(index)">x</button>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn-cancel" @click="$emit('close')">Cancelar</button>
            <button type="submit" class="btn-submit" :disabled="loading || !isValid">
               <span v-if="loading" class="spinner"></span>
               <span v-else>Publicar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { createProduct } from '@/services/marketplace'

const emit = defineEmits(['close', 'created'])

const form = ref({
  title: '',
  price: '',
  category: '',
  description: ''
})

const files = ref([])
const previews = ref([])
const loading = ref(false)

const isValid = computed(() => {
  return form.value.title && form.value.price !== '' && form.value.category && form.value.description && files.value.length > 0
})

const handleFileChange = (e) => {
  const newFiles = Array.from(e.target.files)
  
  if (files.value.length + newFiles.length > 4) {
    alert('Solo puedes subir hasta 4 imágenes por producto.')
    return
  }

  newFiles.forEach(file => {
    if(!file.type.startsWith('image/')) return
    files.value.push(file)
    previews.value.push(URL.createObjectURL(file))
  })
  
  // reset input
  e.target.value = null
}

const removePhoto = (index) => {
  files.value.splice(index, 1)
  previews.value.splice(index, 1)
}

const handleSubmit = async () => {
  if (!isValid.value) return

  loading.value = true
  try {
    const formData = new FormData()
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    
    // Mapeo de categorías a IDs (Asegúrate que coincidan con los de la DB)
    const categoryMap = {
      'Tecnología': 1,
      'Libros': 2,
      'Ropa': 3,
      'Hogar': 4,
      'Servicios': 5,
      'Otros': 6
    }
    
    formData.append('titulo', form.value.title)
    formData.append('precio', form.value.price)
    formData.append('category_id', categoryMap[form.value.category] || 6)
    formData.append('tipo', form.value.category === 'Servicios' ? 'servicio' : 'producto')
    formData.append('descripcion', form.value.description)
    formData.append('universidad_id', user.universidad_id || 1)
    
    files.value.forEach((file, index) => {
      formData.append('fotos[]', file)
    })

    const newProduct = await createProduct(formData)
    emit('created', newProduct)
    emit('close')
  } catch (error) {
    console.error('Error creating product:', error)
    const backendMsg = error.response?.data?.message || 'Error desconocido';
    const validationErrors = error.response?.data?.errors ? JSON.stringify(error.response.data.errors) : '';
    alert(`Error del Servidor: ${backendMsg}\nDetalles: ${validationErrors}`)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: rgba(0,0,0,0.6);
  display: flex; align-items: center; justify-content: center;
  z-index: 1000; backdrop-filter: blur(4px);
  padding: 1rem; /* Margen de seguridad en móviles */
}

.modal-wrapper {
  background: white;
  width: 100%;
  max-width: 550px;
  max-height: 95vh; /* Evitar que supere la pantalla */
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 10px 25px rgba(0,0,0,0.2);
  display: flex; flex-direction: column;
}

.modal-header {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #e4e6eb;
  display: flex; justify-content: space-between; align-items: center;
}

.modal-header h2 { margin: 0; font-size: 1.25rem; color: #050505; }
.close-btn { background: transparent; border: none; cursor: pointer; color: #65676b; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center;}
.close-btn:hover { background: #f0f2f5; color: #e41e3f; }
.close-btn svg { width: 20px; height: 20px; }

.modal-content { padding: 1.5rem; overflow-y: auto; flex: 1; }

.form-group { margin-bottom: 1.25rem; }
.form-row { display: flex; gap: 1rem; }
.form-row .form-group { flex: 1; }

label { display: block; font-weight: 600; margin-bottom: 0.5rem; font-size: 0.9rem; color: #050505; }
input[type="text"], input[type="number"], select, textarea {
  width: 100%; padding: 0.75rem; border: 1px solid #ccd0d5; border-radius: 8px; font-family: inherit; font-size: 0.95rem; background: white;
}
input:focus, select:focus, textarea:focus { outline: none; border-color: #03837b; }

.file-input { display: none; }
.upload-btn {
  display: inline-block; padding: 0.75rem 1rem; background: #e8f5e9; color: #03837b; border-radius: 8px; cursor: pointer; font-weight: 600; text-align: center; border: 1px dashed #03837b; width: 100%;
}
.upload-btn.disabled { opacity: 0.5; pointer-events: none; }

.previews-grid {
  display: flex; gap: 0.5rem; margin-top: 1rem; flex-wrap: wrap;
}
.preview-item {
  width: 80px; height: 80px; position: relative; border-radius: 8px; overflow: hidden; border: 1px solid #e4e6eb;
}
.preview-item img { width: 100%; height: 100%; object-fit: cover; }
.remove-photo {
  position: absolute; top: 2px; right: 2px; background: rgba(0,0,0,0.6); color: white; border: none; width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; cursor: pointer; padding-bottom: 2px;
}
.remove-photo:hover { background: #e41e3f; }

.modal-footer {
  display: flex; justify-content: flex-end; gap: 1rem; padding: 1.25rem 1.5rem; border-top: 1px solid #e4e6eb; background: white;
}
.btn-cancel { background: transparent; border: none; font-weight: 600; color: #65676b; cursor: pointer; padding: 0.5rem 1rem; border-radius: 6px; }
.btn-cancel:hover { background: #f0f2f5; }

.btn-submit { background: #03837b; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 6px; font-weight: 600; cursor: pointer; min-width: 120px; display: flex; justify-content: center; }
.btn-submit:hover:not(:disabled) { background: #033d3c; }
.btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }

.spinner { width: 20px; height: 20px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.8s linear infinite; }
</style>
