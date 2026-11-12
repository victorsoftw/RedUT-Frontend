<!-- frontend/src/components/Profile/CoverPhotoModal.vue -->
<!--
  Foto de portada (banner) del perfil.
  - Subir una foto nueva (se comprime en el navegador antes de subirla).
  - Arrastrar la foto hacia arriba/abajo para elegir qué parte se ve.
  - Eliminarla: vuelve el fondo verde por defecto.
-->
<template>
  <div class="cover-overlay" @click.self="cerrar">
    <div class="cover-modal" role="dialog" aria-modal="true" aria-labelledby="cover-titulo">
      <div class="cover-header">
        <h3 id="cover-titulo">Foto de portada</h3>
        <button class="cover-close" aria-label="Cerrar" @click="cerrar">
          <X :size="20" />
        </button>
      </div>

      <div class="cover-body">
        <!-- Vista previa con el mismo recorte que el perfil -->
        <div
          ref="marcoRef"
          class="cover-preview"
          :class="{ 'puede-arrastrar': imagenActual && sobrante > 0, arrastrando }"
          @pointerdown="iniciarArrastre"
          @pointermove="moverArrastre"
          @pointerup="terminarArrastre"
          @pointercancel="terminarArrastre"
        >
          <img
            v-if="imagenActual"
            :src="imagenActual"
            alt="Vista previa de la portada"
            class="cover-preview-img"
            :style="{ objectPosition: `center ${posicion}%` }"
            draggable="false"
            @load="medir"
          />
          <div v-else class="cover-preview-default">
            <ImageIcon :size="32" />
            <span>Sin foto: se muestra el fondo verde</span>
          </div>

          <div v-if="imagenActual && sobrante > 0" class="cover-drag-hint">
            <Move :size="16" /> Arrastra para acomodar
          </div>
        </div>

        <!-- Ajuste fino (también sirve en celulares y con teclado) -->
        <label v-if="imagenActual && sobrante > 0" class="cover-slider">
          <span>Posición</span>
          <input type="range" min="0" max="100" step="1" v-model.number="posicion" aria-label="Posición vertical de la portada" />
        </label>

        <div class="cover-actions">
          <button class="cover-btn cover-btn-outline" :disabled="cargando" @click="elegirArchivo">
            <ImagePlus :size="18" />
            {{ imagenActual ? 'Elegir otra foto' : 'Subir foto' }}
          </button>
          <button
            v-if="urlActual && !archivo"
            class="cover-btn cover-btn-danger"
            :disabled="cargando"
            @click="eliminar"
          >
            <Trash2 :size="18" />
            Quitar portada
          </button>
          <button
            v-if="archivo"
            class="cover-btn cover-btn-ghost"
            :disabled="cargando"
            @click="cancelarSeleccion"
          >
            Cancelar selección
          </button>
        </div>

        <input
          ref="inputRef"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          style="display: none"
          @change="alSeleccionar"
        />

        <p class="cover-info">JPG, PNG o WEBP. Se ve mejor una foto horizontal.</p>
        <p v-if="error" class="cover-error">{{ error }}</p>
      </div>

      <div class="cover-footer">
        <button class="cover-btn cover-btn-ghost" :disabled="cargando" @click="cerrar">Cancelar</button>
        <button class="cover-btn cover-btn-primary" :disabled="!hayCambios || cargando" @click="guardar">
          {{ cargando ? (archivo ? 'Subiendo...' : 'Guardando...') : 'Guardar' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { X, ImagePlus, Trash2, Move, Image as ImageIcon } from 'lucide-vue-next'
import { updateCoverPhoto, updateCoverPosition, deleteCoverPhoto } from '../../services/profile'

const props = defineProps({
  currentUrl: { type: String, default: null },
  currentPos: { type: Number, default: 50 }
})
const emit = defineEmits(['close', 'saved'])

const MAX_LADO = 1920          // se reduce a este ancho/alto máximo
const MAX_BYTES = 10 * 1024 * 1024
const FORMATOS = ['image/jpeg', 'image/png', 'image/webp']

const inputRef = ref(null)
const marcoRef = ref(null)
const urlActual = ref(props.currentUrl)
const archivo = ref(null)
const previewUrl = ref(null)
const posicion = ref(Number.isFinite(props.currentPos) ? props.currentPos : 50)
const cargando = ref(false)
const error = ref(null)

const imagenActual = computed(() => previewUrl.value || urlActual.value)
const hayCambios = computed(() => !!archivo.value || (urlActual.value && posicion.value !== props.currentPos))

// --- Arrastre vertical ---
// sobrante = cuántos px de la imagen quedan fuera del marco (arriba + abajo)
const sobrante = ref(0)
const arrastrando = ref(false)
let inicioY = 0
let inicioPos = 50

const medir = () => {
  const marco = marcoRef.value
  const img = marco?.querySelector('img')
  if (!marco || !img || !img.naturalWidth) { sobrante.value = 0; return }
  const altoMostrado = marco.clientWidth * (img.naturalHeight / img.naturalWidth)
  sobrante.value = Math.max(0, altoMostrado - marco.clientHeight)
}

const iniciarArrastre = (e) => {
  if (!imagenActual.value || sobrante.value <= 0 || cargando.value) return
  arrastrando.value = true
  inicioY = e.clientY
  inicioPos = posicion.value
  e.currentTarget.setPointerCapture?.(e.pointerId)
}
const moverArrastre = (e) => {
  if (!arrastrando.value) return
  // Arrastrar hacia abajo muestra la parte de arriba de la foto
  const delta = ((e.clientY - inicioY) / sobrante.value) * 100
  posicion.value = Math.round(Math.min(100, Math.max(0, inicioPos - delta)))
}
const terminarArrastre = () => { arrastrando.value = false }

// --- Archivo ---
const elegirArchivo = () => inputRef.value?.click()

const comprimir = (file) => new Promise((resolve) => {
  const url = URL.createObjectURL(file)
  const img = new Image()
  img.onload = () => {
    const escala = Math.min(1, MAX_LADO / Math.max(img.width, img.height))
    // Si ya es chica y ligera, se sube tal cual
    if (escala === 1 && file.size <= 1.5 * 1024 * 1024) { URL.revokeObjectURL(url); resolve(file); return }
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(img.width * escala)
    canvas.height = Math.round(img.height * escala)
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    URL.revokeObjectURL(url)
    canvas.toBlob((blob) => {
      if (!blob || blob.size >= file.size) { resolve(file); return }
      resolve(new File([blob], 'portada.jpg', { type: 'image/jpeg' }))
    }, 'image/jpeg', 0.85)
  }
  img.onerror = () => { URL.revokeObjectURL(url); resolve(file) }
  img.src = url
})

const alSeleccionar = async (e) => {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file) return
  error.value = null

  if (!FORMATOS.includes(file.type)) {
    error.value = 'Solo se permiten imágenes JPG, PNG o WEBP.'
    return
  }

  const listo = await comprimir(file)
  if (listo.size > MAX_BYTES) {
    error.value = 'La imagen no debe superar los 10 MB.'
    return
  }

  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  archivo.value = listo
  previewUrl.value = URL.createObjectURL(listo)
  posicion.value = 50
}

const cancelarSeleccion = () => {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  archivo.value = null
  previewUrl.value = null
  posicion.value = props.currentPos
  error.value = null
}

const mensajeError = (err, porDefecto) => {
  const errores = err.response?.data?.errors
  if (errores) return Object.values(errores).flat()[0]
  return err.response?.data?.message || porDefecto
}

const guardar = async () => {
  if (!hayCambios.value || cargando.value) return
  cargando.value = true
  error.value = null
  try {
    if (archivo.value) {
      const res = await updateCoverPhoto(archivo.value, posicion.value)
      emit('saved', { url: res.foto_portada, pos: res.foto_portada_pos })
    } else {
      const res = await updateCoverPosition(posicion.value)
      emit('saved', { url: urlActual.value, pos: res.foto_portada_pos })
    }
    emit('close')
  } catch (err) {
    error.value = mensajeError(err, 'No se pudo guardar la portada. Intenta de nuevo.')
  } finally {
    cargando.value = false
  }
}

const eliminar = async () => {
  if (!confirm('¿Quitar tu foto de portada? Se mostrará el fondo verde.')) return
  cargando.value = true
  error.value = null
  try {
    await deleteCoverPhoto()
    emit('saved', { url: null, pos: 50 })
    emit('close')
  } catch (err) {
    error.value = mensajeError(err, 'No se pudo quitar la portada. Intenta de nuevo.')
  } finally {
    cargando.value = false
  }
}

const cerrar = () => { if (!cargando.value) emit('close') }
const onKey = (e) => { if (e.key === 'Escape') cerrar() }

onMounted(() => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('resize', medir)
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', medir)
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
})
</script>

<style scoped>
.cover-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 9999;
}

.cover-modal {
  width: 100%;
  max-width: 640px;
  max-height: calc(100vh - 32px);
  overflow-y: auto;
  background: var(--bg-card, #fff);
  color: var(--text-main, #111827);
  border: 1px solid var(--border-color, #e5e7eb);
  border-radius: 14px;
  box-shadow: 0 20px 60px var(--shadow-color, rgba(0, 0, 0, 0.3));
}

.cover-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  border-bottom: 1px solid var(--border-color, #e5e7eb);
}
.cover-header h3 { margin: 0; font-size: 1.15rem; }

.cover-close {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: none;
  background: var(--hover-bg, #f3f4f6);
  color: var(--text-main, #111827);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.cover-body { padding: 18px; }

/* Misma proporción que la portada del perfil (≈ 713 × 280 en computadora, 390 × 200 en celular) */
.cover-preview {
  position: relative;
  width: 100%;
  aspect-ratio: 5 / 2;
  min-height: 130px;
  border-radius: 10px;
  overflow: hidden;
  background: linear-gradient(135deg, #03837b 0%, #006a55 100%);
  touch-action: none;
  user-select: none;
}
.cover-preview.puede-arrastrar { cursor: grab; }
.cover-preview.arrastrando { cursor: grabbing; }

.cover-preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  pointer-events: none;
}

.cover-preview-default {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: rgba(255, 255, 255, 0.9);
  font-size: 0.9rem;
  text-align: center;
  padding: 0 12px;
}

.cover-drag-hint {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  font-size: 0.82rem;
  pointer-events: none;
  white-space: nowrap;
}
.cover-preview.arrastrando .cover-drag-hint { opacity: 0; }

.cover-slider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 12px;
  font-size: 0.88rem;
  color: var(--text-secondary, #6b7280);
}
.cover-slider input { flex: 1; accent-color: #03837b; }

.cover-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
}

.cover-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.92rem;
  cursor: pointer;
  border: 1px solid transparent;
  transition: background 0.15s, opacity 0.15s;
}
.cover-btn:disabled { opacity: 0.55; cursor: not-allowed; }

.cover-btn-primary { background: #03837b; color: #fff; }
.cover-btn-primary:hover:not(:disabled) { background: #026b65; }

.cover-btn-outline {
  background: transparent;
  color: #03837b;
  border-color: #03837b;
}
.cover-btn-outline:hover:not(:disabled) { background: rgba(3, 131, 123, 0.1); }

.cover-btn-danger {
  background: transparent;
  color: var(--danger-color, #ef4444);
  border-color: var(--danger-color, #ef4444);
}
.cover-btn-danger:hover:not(:disabled) { background: rgba(239, 68, 68, 0.1); }

.cover-btn-ghost {
  background: var(--hover-bg, #f3f4f6);
  color: var(--text-main, #111827);
}
.cover-btn-ghost:hover:not(:disabled) { background: var(--border-color, #e5e7eb); }

.cover-info {
  margin: 14px 0 0;
  font-size: 0.82rem;
  color: var(--text-secondary, #6b7280);
}

.cover-error {
  margin: 12px 0 0;
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 0.88rem;
  color: var(--danger-color, #ef4444);
  background: rgba(239, 68, 68, 0.1);
}

.cover-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 18px;
  border-top: 1px solid var(--border-color, #e5e7eb);
}

@media (max-width: 640px) {
  .cover-preview { aspect-ratio: 2 / 1; }
  .cover-actions .cover-btn { flex: 1 1 100%; }
}
</style>
