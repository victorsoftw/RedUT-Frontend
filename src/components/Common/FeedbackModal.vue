<!-- frontend/src/components/Common/FeedbackModal.vue -->
<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-wrapper">
      <div class="modal-header">
        <div class="header-icon">📬</div>
        <div>
          <h2>Buzón de Quejas y Sugerencias</h2>
          <p class="header-sub">Tus comentarios nos ayudan a mejorar RedUT</p>
        </div>
        <button class="close-btn" @click="$emit('close')">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
        </button>
      </div>

      <!-- Success state -->
      <div v-if="submitted" class="modal-content success-state">
        <div class="success-icon">✅</div>
        <h3>¡Gracias por tu mensaje!</h3>
        <p>Tu feedback ha sido recibido. Nuestro equipo lo revisará y tomará las medidas necesarias.</p>
        <button class="btn-submit" @click="$emit('close')">Cerrar</button>
      </div>

      <!-- Form state -->
      <div v-else class="modal-content">
        <form @submit.prevent="handleSubmit">
          <div class="form-group">
            <label class="form-label">Tipo de mensaje *</label>
            <div class="type-options">
              <label v-for="opt in typeOptions" :key="opt.value" class="type-option" :class="{ active: form.tipo === opt.value }">
                <input type="radio" v-model="form.tipo" :value="opt.value" />
                <span class="opt-icon">{{ opt.icon }}</span>
                <span class="opt-label">{{ opt.label }}</span>
              </label>
            </div>
          </div>

          <div class="form-group">
            <label for="feedback-msg" class="form-label">Mensaje *</label>
            <textarea
              id="feedback-msg"
              v-model="form.mensaje"
              placeholder="Describe con detalle tu sugerencia, queja o error encontrado..."
              rows="5"
              class="form-textarea"
              maxlength="1000"
              required
            ></textarea>
            <span class="char-counter">{{ form.mensaje.length }}/1000</span>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn-cancel" @click="$emit('close')" :disabled="loading">Cancelar</button>
            <button type="submit" class="btn-submit" :disabled="!form.tipo || !form.mensaje.trim() || loading">
              <span v-if="loading" class="spinner"></span>
              <span v-else>📤 Enviar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import api from '@/services/api'

const emit = defineEmits(['close'])

const form = ref({ tipo: 'sugerencia', mensaje: '' })
const loading = ref(false)
const submitted = ref(false)

const typeOptions = [
  { value: 'sugerencia', label: 'Sugerencia', icon: '💡' },
  { value: 'queja', label: 'Queja', icon: '😤' },
  { value: 'error', label: 'Error / Bug', icon: '🐛' },
  { value: 'otro', label: 'Otro', icon: '📝' },
]

const handleSubmit = async () => {
  if (!form.value.tipo || !form.value.mensaje.trim()) return
  loading.value = true
  try {
    await api.post('/feedback', form.value)
    submitted.value = true
  } catch (error) {
    console.error('Error enviando feedback:', error)
    alert('Hubo un error al enviar tu mensaje. Inténtalo de nuevo.')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.6);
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
  max-width: 520px;
  max-height: 90vh;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 16px 48px var(--shadow-color);
  display: flex;
  flex-direction: column;
  animation: modalEnter 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

@keyframes modalEnter {
  from { opacity: 0; transform: scale(0.93) translateY(16px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}

.modal-header {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-shrink: 0;
}

.header-icon {
  font-size: 2.2rem;
  flex-shrink: 0;
}

.modal-header h2 {
  margin: 0 0 0.2rem 0;
  font-size: 1.1rem;
  color: var(--text-main);
}

.header-sub {
  font-size: 0.82rem;
  color: var(--text-secondary);
  margin: 0;
}

.close-btn {
  margin-left: auto;
  background: transparent;
  border: none;
  width: 32px; height: 32px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  color: var(--text-secondary);
  transition: background 0.2s;
  flex-shrink: 0;
}

.close-btn:hover { background: var(--hover-bg); color: var(--danger-color); }
.close-btn svg { width: 20px; height: 20px; }

.modal-content {
  padding: 1.5rem;
  overflow-y: auto;
  flex: 1;
}

.form-group { margin-bottom: 1.25rem; }

.form-label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.6rem;
  color: var(--text-main);
  font-size: 0.9rem;
}

.type-options {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.6rem;
}

.type-option {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.7rem 0.9rem;
  border: 1.5px solid var(--border-color);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.9rem;
  color: var(--text-main);
}

.type-option input { display: none; }

.type-option:hover {
  border-color: var(--primary-color);
  background: var(--hover-bg);
}

.type-option.active {
  border-color: var(--primary-color);
  background: var(--hover-bg);
  font-weight: 600;
}

.opt-icon { font-size: 1.2rem; }

.form-textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1.5px solid var(--border-color);
  background: var(--bg-layout);
  border-radius: 10px;
  resize: vertical;
  min-height: 120px;
  font-family: inherit;
  font-size: 0.95rem;
  color: var(--text-main);
  transition: border-color 0.2s;
  box-sizing: border-box;
}

.form-textarea:focus {
  outline: none;
  border-color: var(--primary-color);
}

.char-counter {
  display: block;
  text-align: right;
  font-size: 0.75rem;
  color: var(--text-secondary);
  margin-top: 0.25rem;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.25rem;
}

.btn-cancel {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  font-weight: 600;
  padding: 0.6rem 1rem;
  cursor: pointer;
  border-radius: 8px;
  transition: background 0.2s;
}

.btn-cancel:hover { background: var(--hover-bg); }

.btn-submit {
  background: var(--primary-color);
  color: white;
  border: none;
  padding: 0.7rem 1.4rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
  min-width: 110px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.4rem;
}

.btn-submit:hover:not(:disabled) { opacity: 0.88; }
.btn-submit:disabled { opacity: 0.55; cursor: not-allowed; }

.spinner {
  width: 18px; height: 18px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

.success-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 2.5rem 2rem;
}

.success-icon { font-size: 3.5rem; margin-bottom: 1rem; }
.success-state h3 { margin: 0 0 0.75rem 0; font-size: 1.4rem; color: var(--text-main); }
.success-state p { color: var(--text-secondary); margin: 0 0 1.5rem 0; line-height: 1.5; }
</style>



