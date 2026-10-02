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
              <select v-model="form.category_id" required>
              <option value="" disabled>Selecciona una</option>
                <option value="1">Alimentos y Bebidas</option>
                <option value="2">Tutorías y Asesorías</option>
                <option value="3">Material Escolar</option>
                <option value="4">Electrónica y Software</option>
                <option value="5">Ropa y Calzado</option>
                <option value="6">Servicios Generales</option>
                <option value="7">Manualidades y Artesanías</option>
                <option value="8">Otros</option>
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
            <p v-if="marketplaceFilterError" class="marketplace-filter-error">
              <svg viewBox="0 0 24 24" fill="currentColor" style="width:12px;height:12px"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1 14H9V9h2v6zm0-8H9V5h2v2z"/></svg>
              Lenguaje no permitido en RedUT
            </p>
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
                <span><Plus class="inline-icon w-4 h-4" /> Añadir fotos</span>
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
            <button type="submit" class="btn-submit" :disabled="loading || !isValid || marketplaceFilterError">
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
import { Plus } from 'lucide-vue-next'
import { checkContent } from '@/composables/useContentFilter'

const emit = defineEmits(['close', 'created'])

const form = ref({
  title: '',
  price: '',
  category_id: '',
  description: ''
})

const files = ref([])
const previews = ref([])
const loading = ref(false)

const isValid = computed(() => {
  return form.value.title && form.value.price !== '' && form.value.category_id && form.value.description && files.value.length > 0
})

const marketplaceFilterError = computed(() => {
  const titleCheck = form.value.title ? !checkContent(form.value.title).clean : false
  const descCheck = form.value.description ? !checkContent(form.value.description).clean : false
  return titleCheck || descCheck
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
    
    formData.append('titulo', form.value.title)
    formData.append('precio', form.value.price)
    formData.append('category_id', form.value.category_id)
    formData.append('tipo', ['6', '7'].includes(String(form.value.category_id)) ? 'servicio' : 'producto')
    formData.append('descripcion', form.value.description)
    formData.append('universidad_id', user.universidad_id || 1)
    
    files.value.forEach((file) => {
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
  background: var(--bg-card);
  width: 100%;
  max-width: 550px;
  max-height: 95vh; /* Evitar que supere la pantalla */
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 10px 25px var(--shadow-color);
  display: flex; flex-direction: column;
}

.modal-header {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--border-color);
  display: flex; justify-content: space-between; align-items: center;
}

.modal-header h2 { margin: 0; font-size: 1.25rem; color: var(--text-main); }
.close-btn { background: transparent; border: none; cursor: pointer; color: var(--text-secondary); width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center;}
.close-btn:hover { background: var(--hover-bg); color: #e41e3f; }
.close-btn svg { width: 20px; height: 20px; }

.modal-content { padding: 1.5rem; overflow-y: auto; flex: 1; }

.form-group { margin-bottom: 1.25rem; }
.form-row { display: flex; gap: 1rem; }
.form-row .form-group { flex: 1; }

label { display: block; font-weight: 600; margin-bottom: 0.5rem; font-size: 0.9rem; color: var(--text-main); }
input[type="text"], input[type="number"], select, textarea {
  width: 100%; padding: 0.75rem; border: 1px solid var(--border-color); border-radius: 8px; font-family: inherit; font-size: 0.95rem; background: var(--bg-layout); color: var(--text-main);
}
input:focus, select:focus, textarea:focus { outline: none; border-color: var(--primary-color); }

.file-input { display: none; }
.upload-btn {
  display: inline-block; padding: 0.75rem 1rem; background: var(--hover-bg); color: var(--primary-color); border-radius: 8px; cursor: pointer; font-weight: 600; text-align: center; border: 1px dashed var(--primary-color); width: 100%;
}
.upload-btn.disabled { opacity: 0.5; pointer-events: none; }

.previews-grid {
  display: flex; gap: 0.5rem; margin-top: 1rem; flex-wrap: wrap;
}
.preview-item {
  width: 80px; height: 80px; position: relative; border-radius: 8px; overflow: hidden; border: 1px solid var(--border-color);
}
.preview-item img { width: 100%; height: 100%; object-fit: cover; }
.remove-photo {
  position: absolute; top: 2px; right: 2px; background: rgba(0,0,0,0.6); color: white; border: none; width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; cursor: pointer; padding-bottom: 2px;
}
.remove-photo:hover { background: #e41e3f; }

.modal-footer {
  display: flex; justify-content: flex-end; gap: 1rem; padding: 1.25rem 1.5rem; border-top: 1px solid var(--border-color); background: var(--bg-card); border-radius: 0 0 12px 12px;
}
.btn-cancel { background: transparent; border: none; font-weight: 600; color: var(--text-secondary); cursor: pointer; padding: 0.5rem 1rem; border-radius: 6px; }
.btn-cancel:hover { background: var(--hover-bg); }

.btn-submit { background: var(--primary-color); color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 6px; font-weight: 600; cursor: pointer; min-width: 120px; display: flex; justify-content: center; }
.btn-submit:hover:not(:disabled) { background: var(--hover-bg); }
.btn-submit:disabled { background: var(--bg-layout); color: var(--text-secondary); cursor: not-allowed; border: 1px solid var(--border-color); }

.spinner { width: 20px; height: 20px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.8s linear infinite; }

@media (max-width: 640px) {
  .form-row {
    flex-direction: column;
    gap: 0;
  }
  .form-row .form-group {
    width: 100%;
  }
}

.w-4 { width: 1rem; }
.h-4 { height: 1rem; }
.inline-icon { display: inline-block; vertical-align: middle; margin-top: -3px; margin-right: 4px; }

.marketplace-filter-error {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.78rem;
  color: #e41e3f;
  margin: 0.35rem 0 0 0;
  animation: fadeInMarket 0.2s ease;
}

@keyframes fadeInMarket {
  from { opacity: 0; transform: translateY(-3px); }
  to   { opacity: 1; transform: translateY(0); }
}

</style>



