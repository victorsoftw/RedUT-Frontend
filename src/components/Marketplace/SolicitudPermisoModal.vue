<!-- frontend/src/components/Marketplace/SolicitudPermisoModal.vue -->
<!-- Modal para que el estudiante solicite permiso individual para publicar
     en una categoría restringida (ej. Alimentos y Bebidas).
     Aparece cuando la categoría está bloqueada y el usuario no tiene permiso. -->
<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-wrapper">

      <div class="modal-header">
        <div class="header-icon">🍽️</div>
        <div>
          <h2>Solicitar permiso para publicar</h2>
          <p class="header-sub">Categoría: <strong>{{ categoryName }}</strong></p>
        </div>
        <button class="close-btn" @click="$emit('close')">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
        </button>
      </div>

      <div class="modal-body">

        <!-- Estado: pendiente -->
        <div v-if="solicitudStatus === 'pendiente'" class="status-box status-pending">
          <div class="status-icon">⏳</div>
          <h3>Solicitud en revisión</h3>
          <p>Tu solicitud ya fue enviada y está siendo revisada por el administrador de la UTC. Recibirás una notificación cuando sea procesada.</p>
        </div>

        <!-- Estado: rechazada → puede reenviar -->
        <div v-else-if="solicitudStatus === 'rechazada'" class="status-box status-rejected">
          <div class="status-icon">❌</div>
          <h3>Solicitud rechazada</h3>
          <p v-if="solicitudComment" class="admin-comment">Comentario del admin: <em>{{ solicitudComment }}</em></p>
          <p>Puedes enviar una nueva solicitud con más detalles sobre tu caso.</p>
        </div>

        <!-- Estado: revocada → puede volver a solicitar (como primera vez) -->
        <div v-else-if="solicitudStatus === 'revocada'" class="status-box status-revoked">
          <div class="status-icon">📦</div>
          <h3>Permiso utilizado</h3>
          <p>Tu permiso fue utilizado al publicar en esta categoría. Puedes solicitar uno nuevo a continuación.</p>
        </div>

        <!-- Formulario de envío (nueva solicitud, reenvío tras rechazo, o nueva tras revocación) -->
        <form v-if="solicitudStatus === null || solicitudStatus === 'rechazada' || solicitudStatus === 'revocada'" @submit.prevent="submit">
          <div class="info-note">
            <span class="info-icon">ℹ️</span>
            <p>La categoría <strong>{{ categoryName }}</strong> requiere autorización para publicar. Cuéntanos el motivo de tu venta para que el administrador pueda evaluarlo.</p>
          </div>

          <div class="form-group">
            <label>Motivo de tu solicitud <span class="required">*</span></label>
            <textarea
              v-model="razon"
              rows="4"
              :placeholder="placeholder"
              maxlength="500"
              :class="{ 'field-error': showError }"
            ></textarea>
            <div class="field-meta">
              <span v-if="showError" class="error-text">Mínimo 20 caracteres.</span>
              <span class="char-count" :class="{ 'count-warn': razon.length > 450 }">{{ razon.length }}/500</span>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn-cancel" @click="$emit('close')">Cancelar</button>
            <button type="submit" class="btn-submit" :disabled="loading || razon.trim().length < 20">
              <span v-if="loading" class="spinner"></span>
              <span v-else>{{ solicitudStatus === 'rechazada' ? 'Reenviar solicitud' : 'Solicitar permiso' }}</span>
            </button>
          </div>
        </form>

        <!-- Estado: pendiente → solo cerrar -->
        <div v-if="solicitudStatus === 'pendiente'" class="modal-footer">
          <button class="btn-cancel" @click="$emit('close')">Entendido</button>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { sendPermissionRequest } from '@/services/marketplace'

const props = defineProps({
  categoryId:      { type: Number, required: true },
  categoryName:    { type: String, default: 'Alimentos y Bebidas' },
  solicitudStatus: { type: String, default: null },   // null|'pendiente'|'rechazada'|'revocada'
  solicitudComment:{ type: String, default: null },
})

const emit = defineEmits(['close', 'sent'])

const razon    = ref('')
const loading  = ref(false)
const showError = ref(false)

const placeholder = computed(() => {
  return props.solicitudStatus === 'rechazada'
    ? 'Proporciona más detalles sobre por qué necesitas publicar en esta categoría. Ej: "Soy estudiante de gastronomía y estaré vendiendo pan artesanal los viernes del semestre como parte de mi práctica profesional."'
    : 'Ej: "Soy estudiante de gastronomía y elaboraré tamales los días viernes como parte de mis prácticas. Solo venderé los viernes de octubre."'
})

const submit = async () => {
  showError.value = false
  const trimmed = razon.value.trim()
  if (trimmed.length < 20) {
    showError.value = true
    return
  }

  loading.value = true
  try {
    await sendPermissionRequest(props.categoryId, trimmed)
    emit('sent')
  } catch (err) {
    const msg = err.response?.data?.message || 'Error al enviar la solicitud.'
    alert(msg)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
  padding: 1rem;
  backdrop-filter: blur(4px);
}

.modal-wrapper {
  background: var(--bg-card);
  width: 100%;
  max-width: 500px;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.35);
  display: flex;
  flex-direction: column;
  max-height: 90vh;
}

.modal-header {
  display: flex;
  align-items: flex-start;
  gap: 0.85rem;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--border-color);
}

.header-icon { font-size: 1.75rem; flex-shrink: 0; }

.modal-header h2 { margin: 0; font-size: 1.1rem; color: var(--text-main); }
.header-sub { margin: 0.2rem 0 0; font-size: 0.85rem; color: var(--text-secondary); }

.close-btn {
  margin-left: auto;
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--text-secondary);
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.close-btn:hover { background: var(--hover-bg); color: #e41e3f; }
.close-btn svg { width: 18px; height: 18px; }

.modal-body {
  padding: 1.5rem;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

/* Estado boxes */
.status-box {
  border-radius: 10px;
  padding: 1.25rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}
.status-pending  { background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.3); }
.status-rejected { background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.25); }
.status-revoked  { background: rgba(107, 114, 128, 0.08); border: 1px solid rgba(107, 114, 128, 0.25); }
.status-icon { font-size: 2rem; }
.status-box h3 { margin: 0; font-size: 1rem; color: var(--text-main); }
.status-box p  { margin: 0; font-size: 0.87rem; color: var(--text-secondary); line-height: 1.6; }
.admin-comment { font-style: italic; color: var(--text-main) !important; }

/* Info note */
.info-note {
  display: flex;
  gap: 0.65rem;
  background: var(--bg-layout);
  border-radius: 8px;
  padding: 0.85rem 1rem;
  border: 1px solid var(--border-color);
}
.info-icon { font-size: 1.1rem; flex-shrink: 0; }
.info-note p { margin: 0; font-size: 0.875rem; color: var(--text-secondary); line-height: 1.6; }

/* Form */
.form-group { display: flex; flex-direction: column; gap: 0.4rem; }
.form-group label { font-weight: 600; font-size: 0.9rem; color: var(--text-main); }
.required { color: #e41e3f; }

textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-family: inherit;
  font-size: 0.93rem;
  background: var(--bg-layout);
  color: var(--text-main);
  resize: vertical;
  line-height: 1.5;
  box-sizing: border-box;
}
textarea:focus { outline: none; border-color: var(--primary-color); }
textarea.field-error { border-color: #e41e3f; }

.field-meta { display: flex; justify-content: space-between; align-items: center; }
.error-text { font-size: 0.78rem; color: #e41e3f; }
.char-count { font-size: 0.78rem; color: var(--text-secondary); }
.count-warn { color: #f59e0b; }

/* Footer */
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid var(--border-color);
  background: var(--bg-card);
}

.btn-cancel {
  background: transparent;
  border: none;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 0.5rem 1rem;
  border-radius: 6px;
}
.btn-cancel:hover { background: var(--hover-bg); }

.btn-submit {
  background: var(--primary-color);
  color: white;
  border: none;
  padding: 0.7rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  min-width: 140px;
  display: flex;
  justify-content: center;
  align-items: center;
}
.btn-submit:hover:not(:disabled) { opacity: 0.9; }
.btn-submit:disabled {
  background: var(--bg-layout);
  color: var(--text-secondary);
  cursor: not-allowed;
  border: 1px solid var(--border-color);
}

.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
