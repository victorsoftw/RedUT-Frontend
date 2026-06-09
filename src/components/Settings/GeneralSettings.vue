<!-- frontend/src/components/Settings/GeneralSettings.vue -->
<template>
  <div class="general-settings">
    <h2 class="section-title">Configuración General</h2>
    <p class="section-description">Personaliza tu experiencia en RedUT</p>

    <form @submit.prevent="handleSubmit" class="settings-form">

      <!-- Estado en línea (Modo oscuro QUITADO - se maneja desde el menú) -->
      <div class="setting-item">
        <div class="setting-info">
          <h3 class="setting-label">Mostrar estado en línea</h3>
          <p class="setting-description">Permite que otros usuarios vean cuando estás conectado</p>
        </div>
        <div class="setting-control">
          <label class="toggle-switch">
            <input type="checkbox" v-model="formData.show_online_status" />
            <span class="toggle-slider"></span>
          </label>
        </div>
      </div>

      <!-- Divider -->
      <div class="section-divider">
        <h3 class="section-subtitle">Opciones de cuenta</h3>
        <p class="section-note">Configuración de privacidad general</p>
      </div>

      <!-- Cuenta privada
      <div class="setting-item">
        <div class="setting-info">
          <h3 class="setting-label">Cuenta privada</h3>
          <p class="setting-description">Solo tus amigos mutuos pueden ver tus publicaciones y perfil completo. Al activarlo, el botón "Seguir" se convierte en "Solicitar seguimiento".</p>
        </div>
        <div class="setting-control">
          <label class="toggle-switch">
            <input type="checkbox" v-model="formData.private_account" />
            <span class="toggle-slider"></span>
          </label>
        </div>
      </div> -->

      <!-- Permitir solicitudes de mensaje 
      <div class="setting-item">
        <div class="setting-info">
          <h3 class="setting-label">Permitir solicitudes de mensaje</h3>
          <p class="setting-description">Permite que usuarios que no son tus amigos te envíen solicitudes de mensaje. La solicitud permite máximo 2 mensajes hasta que la aceptes.</p>
        </div>
        <div class="setting-control">
          <label class="toggle-switch">
            <input type="checkbox" v-model="formData.allow_message_requests" />
            <span class="toggle-slider"></span>
          </label>
        </div>
      </div> -->

      <!-- Permitir etiquetado 
      <div class="setting-item">
        <div class="setting-info">
          <h3 class="setting-label">Permitir etiquetado</h3>
          <p class="setting-description">Elige quién puede etiquetarte en publicaciones, comentarios y en el chat universitario.</p>
        </div>
        <div class="setting-control">
          <select class="select-input" v-model="formData.allow_tagging">
            <option value="todos">Todos</option>
            <option value="amigos">Solo amigos</option>
          </select>
        </div>
      </div> -->

      <!-- Zona de peligro (movida desde Cuenta) -->
      <div class="danger-zone">
        <h3 class="danger-title"><AlertOctagon class="inline-icon w-6 h-6" /> Zona de peligro</h3>
        
        <div class="danger-item">
          <div class="danger-info">
            <h4>Desactivar cuenta temporalmente</h4>
            <p>Tu cuenta será ocultada pero podrás reactivarla en cualquier momento. El admin podrá reactivarla cuando lo solicites por correo.</p>
          </div>
          <button type="button" class="btn-warning" @click="showDeactivateModal = true">
            Desactivar
          </button>
        </div>

        <div class="danger-divider"></div>

        <div class="danger-item">
          <div class="danger-info">
            <h4>Eliminar cuenta permanentemente</h4>
            <p>Tu cuenta pasará a estado desactivado. El admin o superadmin podrá reactivarla desde gestión de usuarios si lo solicitas con pruebas.</p>
          </div>
          <button type="button" class="btn-danger" @click="showDeleteModal = true">
            Eliminar cuenta
          </button>
        </div>
      </div>

      <!-- Mensajes de error/éxito -->
      <div v-if="error" class="error-msg">{{ error }}</div>
      <div v-if="success" class="success-msg">{{ success }}</div>

      <!-- Botones de acción -->
      <div class="form-actions">
        <button type="button" class="btn-cancel" @click="resetForm">Cancelar</button>
        <button type="submit" class="btn-primary" :disabled="loading">
          {{ loading ? 'Guardando...' : 'Guardar cambios' }}
        </button>
      </div>

    </form>

    <!-- Modal Desactivar -->
    <div v-if="showDeactivateModal" class="modal-overlay" @click.self="showDeactivateModal = false">
      <div class="modal-content">
        <h3 class="modal-title">¿Desactivar tu cuenta?</h3>
        <p class="modal-description">Tu perfil será ocultado. Para reactivarla, contacta al administrador por correo oficial.</p>
        
        <div class="form-group">
          <label for="deactivate-password">Confirma tu contraseña</label>
          <input
            id="deactivate-password"
            v-model="deactivatePassword"
            type="password"
            placeholder="Tu contraseña actual"
          />
        </div>

        <div class="modal-actions">
          <button class="btn-cancel" @click="showDeactivateModal = false">Cancelar</button>
          <button class="btn-warning" @click="handleDeactivate" :disabled="loadingAction || !deactivatePassword">
            {{ loadingAction ? 'Procesando...' : 'Confirmar desactivación' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Eliminar -->
    <div v-if="showDeleteModal" class="modal-overlay" @click.self="closeDeleteModal">
      <div class="modal-content">
        <h3 class="modal-title danger-title"><AlertTriangle class="inline-icon w-6 h-6" /> Eliminar cuenta</h3>
        
        <template v-if="deleteStep === 1">
          <p class="modal-description">Esta acción eliminará tu cuenta y será mucho más difícil de recuperar. Tu cuenta pasará a estado <strong>desactivado permanentemente</strong> y solo el superadmin podrá restaurarla con pruebas.</p>
          <div class="form-group">
            <label for="delete-password">Confirma tu contraseña para continuar</label>
            <input
              id="delete-password"
              v-model="deletePassword"
              type="password"
              placeholder="Tu contraseña actual"
            />
          </div>
          <div class="modal-actions">
            <button class="btn-cancel" @click="closeDeleteModal">Cancelar</button>
            <button class="btn-danger" @click="handleDeleteRequest" :disabled="loadingAction || !deletePassword">
              {{ loadingAction ? 'Enviando...' : 'Enviar código por correo' }}
            </button>
          </div>
        </template>

        <template v-else>
          <p class="modal-description">Hemos enviado un código de 6 dígitos a tu correo. Ingrésalo a continuación para confirmar la eliminación de tu cuenta.</p>
          <div class="form-group">
            <label for="delete-code">Código de verificación (2FA)</label>
            <input
              id="delete-code"
              v-model="deleteCode"
              type="text"
              placeholder="000000"
              maxlength="6"
            />
          </div>
          <div class="modal-actions">
            <button class="btn-cancel" @click="deleteStep = 1">Volver</button>
            <button class="btn-danger" @click="handleDelete" :disabled="loadingAction || deleteCode.length !== 6">
              {{ loadingAction ? 'Eliminando...' : 'Eliminar permanentemente' }}
            </button>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { updateSettings } from '../../services/settings'
import api from '../../services/api'
import { AlertOctagon, AlertTriangle } from 'lucide-vue-next'

const router = useRouter()

const props = defineProps({
  settings: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['updated'])

const formData = ref({
  show_online_status: true,
  private_account: false,
  allow_message_requests: true,
  allow_tagging: 'todos',
})

// Guardar estado inicial para cancelar
const initialData = ref({})

const loading = ref(false)
const error = ref(null)
const success = ref(null)
const showDeactivateModal = ref(false)
const showDeleteModal = ref(false)
const loadingAction = ref(false)

const deactivatePassword = ref('')

const deleteStep = ref(1)
const deletePassword = ref('')
const deleteCode = ref('')

watch(() => props.settings, (newSettings) => {
  if (newSettings) {
    const loaded = {
      show_online_status: newSettings.show_online_status ?? true,
      private_account: newSettings.private_account ?? false,
      allow_message_requests: newSettings.allow_message_requests ?? true,
      allow_tagging: newSettings.allow_tagging ?? 'todos',
    }
    formData.value = { ...loaded }
    initialData.value = { ...loaded }
  }
}, { immediate: true })

const resetForm = () => {
  formData.value = { ...initialData.value }
  error.value = null
  success.value = null
}

const handleSubmit = async () => {
  error.value = null
  success.value = null
  loading.value = true

  try {
    const response = await updateSettings(formData.value)
    success.value = 'Configuración general actualizada correctamente'
    initialData.value = { ...formData.value }
    emit('updated', response.data)
    setTimeout(() => { success.value = null }, 3000)
  } catch (err) {
    console.error('Error al actualizar configuración:', err)
    error.value = err.response?.data?.message || 'Error al guardar cambios'
  } finally {
    loading.value = false
  }
}

const handleDeactivate = async () => {
  if (!deactivatePassword.value) return
  loadingAction.value = true
  try {
    await api.post('/desactivar-cuenta', { password: deactivatePassword.value })
    alert('Cuenta desactivada. Esperamos verte pronto.')
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    router.push('/login')
  } catch (err) {
    alert(err.response?.data?.message || 'Error al desactivar la cuenta')
  } finally {
    loadingAction.value = false
    showDeactivateModal.value = false
    deactivatePassword.value = ''
  }
}

const handleDeleteRequest = async () => {
  if (!deletePassword.value) return
  loadingAction.value = true
  try {
    await api.post('/eliminar-cuenta/solicitar', { password: deletePassword.value })
    deleteStep.value = 2
    alert('Se ha enviado un código de seguridad a tu correo electrónico.')
  } catch (err) {
    alert(err.response?.data?.message || 'Error al solicitar la eliminación')
  } finally {
    loadingAction.value = false
  }
}

const handleDelete = async () => {
  if (deleteCode.value.length !== 6) return
  loadingAction.value = true
  try {
    await api.delete('/eliminar-cuenta', { data: { code: deleteCode.value } })
    alert('Tu cuenta ha sido eliminada permanentemente.')
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    router.push('/')
  } catch (err) {
    alert(err.response?.data?.message || 'El código es incorrecto o ha expirado')
  } finally {
    loadingAction.value = false
    closeDeleteModal()
  }
}

const closeDeleteModal = () => {
  showDeleteModal.value = false
  deleteStep.value = 1
  deletePassword.value = ''
  deleteCode.value = ''
}
</script>

<style scoped>
.general-settings {
  max-width: 700px;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0 0 0.5rem 0;
}

.section-description {
  font-size: 0.95rem;
  color: var(--text-secondary);
  margin: 0 0 2rem 0;
}

.settings-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

/* Setting Item */
.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem 1.5rem;
  background: var(--bg-layout);
  border-radius: 8px;
  gap: 2rem;
  transition: background 0.2s;
}

.setting-item:hover {
  background: var(--hover-bg);
}

.setting-info {
  flex: 1;
}

.setting-label {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-main);
  margin: 0 0 0.25rem 0;
}

.setting-description {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.4;
}

.setting-control {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

/* Section Divider */
.section-divider {
  padding: 1rem 0 0.5rem 0;
  border-top: 1px solid var(--border-color);
  margin-top: 0.5rem;
}

.section-subtitle {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0 0 0.25rem 0;
}

.section-note {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0;
}

/* Select */
.select-input {
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  font-size: 0.9rem;
  background: var(--bg-card);
  color: var(--text-main);
  cursor: pointer;
  min-width: 140px;
}

.select-input:focus {
  outline: none;
  border-color: var(--primary-color);
}

/* Toggle Switch */
.toggle-switch {
  position: relative;
  display: inline-block;
  width: 52px;
  height: 28px;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: var(--border-color);
  transition: 0.3s;
  border-radius: 28px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 20px;
  width: 20px;
  left: 4px;
  bottom: 4px;
  background-color: var(--bg-card);
  transition: 0.3s;
  border-radius: 50%;
  box-shadow: 0 2px 4px var(--shadow-color);
}

.toggle-switch input:checked + .toggle-slider {
  background-color: var(--primary-color);
}

.toggle-switch input:checked + .toggle-slider:before {
  transform: translateX(24px);
}

/* Danger Zone */
.danger-zone {
  background: #fff5f5;
  border: 1px solid #ffcccb;
  border-radius: 8px;
  padding: 1.5rem;
  margin-top: 0.5rem;
}

[data-theme="dark"] .danger-zone {
  background: rgba(196, 30, 58, 0.08);
  border-color: rgba(196, 30, 58, 0.3);
}

.danger-title {
  font-size: 1.05rem;
  font-weight: 700;
  color: #c41e3a;
  margin: 0 0 1.25rem 0;
}

.danger-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1.5rem;
}

.danger-info { flex: 1; }

.danger-info h4 {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-main);
  margin: 0 0 0.25rem 0;
}

.danger-info p {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0;
}

.danger-divider {
  height: 1px;
  background: var(--border-color);
  margin: 1.25rem 0;
}

/* Messages */
.error-msg, .success-msg {
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-size: 0.9rem;
}

.error-msg {
  background: #fee;
  color: #c41e3a;
  border: 1px solid #c41e3a;
}

.success-msg {
  background: #e7f3f1;
  color: #03837b;
  border: 1px solid #03837b;
}

/* Actions */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border-color);
}

.btn-primary {
  padding: 0.75rem 2rem;
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.95rem;
}

.btn-primary:hover:not(:disabled) {
  opacity: 0.9;
  transform: translateY(-1px);
}

.btn-primary:disabled {
  background: var(--border-color);
  cursor: not-allowed;
}

.btn-cancel {
  padding: 0.75rem 1.5rem;
  background: transparent;
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.95rem;
}

.btn-cancel:hover {
  background: var(--hover-bg);
  color: var(--text-main);
}

.btn-warning {
  padding: 0.6rem 1.25rem;
  background: #ffc107;
  color: #000;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.9rem;
  white-space: nowrap;
}

.btn-warning:hover:not(:disabled) { background: #ffb300; }
.btn-warning:disabled { opacity: 0.6; cursor: not-allowed; }

.btn-danger {
  padding: 0.6rem 1.25rem;
  background: #c41e3a;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.9rem;
  white-space: nowrap;
}

.btn-danger:hover:not(:disabled) { background: #a01729; }
.btn-danger:disabled { opacity: 0.6; cursor: not-allowed; }

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 1rem;
}

.modal-content {
  background: var(--bg-card);
  border-radius: 12px;
  padding: 2rem;
  max-width: 460px;
  width: 100%;
  box-shadow: 0 10px 40px rgba(0,0,0,0.3);
}

.modal-title {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0 0 1rem 0;
}

.modal-title.danger-title { color: #c41e3a; }

.modal-description {
  color: var(--text-secondary);
  font-size: 0.9rem;
  margin: 0 0 1.5rem 0;
  line-height: 1.5;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.form-group label {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-main);
}

.form-group input {
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  font-size: 0.95rem;
  background: var(--bg-card);
  color: var(--text-main);
}

.form-group input:focus {
  outline: none;
  border-color: var(--primary-color);
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

/* Responsive */
@media (max-width: 640px) {
  .setting-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .setting-control {
    width: 100%;
    justify-content: flex-end;
  }

  .danger-item {
    flex-direction: column;
    align-items: stretch;
  }

  .btn-warning, .btn-danger {
    width: 100%;
    text-align: center;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .btn-primary, .btn-cancel {
    width: 100%;
    text-align: center;
  }
}

.w-6 { width: 1.5rem; }
.h-6 { height: 1.5rem; }
.inline-icon { display: inline-block; vertical-align: middle; margin-top: -3px; margin-right: 4px; }
</style>


