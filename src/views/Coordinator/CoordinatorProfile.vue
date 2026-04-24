<template>
  <div class="coordinator-profile fade-in">
    <header class="page-header">
      <div class="header-content">
        <h1 class="page-title">Mi Perfil</h1>
        <p class="page-subtitle">Gestiona tu información personal y credenciales de acceso.</p>
      </div>
    </header>

    <div class="profile-grid">
      <!-- Columna Izquierda: Info Básica -->
      <div class="glass-panel profile-card">
        <div class="avatar-section">
          <div class="avatar-circle">
            <img v-if="user?.foto" :src="getUserAvatar(user?.foto)" alt="Avatar" class="avatar-img" />
            <span v-else>{{ getInitials(form.nombre) }}</span>
            <button class="btn-edit-photo" title="Cambiar foto">
              <i class="fas fa-camera"></i>
            </button>
          </div>
          <h2 class="profile-name">{{ form.nombre || 'Cargando...' }}</h2>
          <span class="profile-role">Coordinador</span>
        </div>

        <form @submit.prevent="submitProfile" class="profile-form">
          <div class="form-group">
            <label>Nombre Completo</label>
            <input type="text" v-model="form.nombre" class="coord-input" required />
          </div>
          <div class="form-group">
            <label>Correo Electrónico (No modificable)</label>
            <input type="email" v-model="form.email" class="coord-input disabled-input" disabled />
          </div>
          <button type="submit" class="btn-primary w-full" :disabled="savingProfile">
            <i class="fas fa-save" v-if="!savingProfile"></i>
            <i class="fas fa-spinner fa-spin" v-else></i>
            {{ savingProfile ? 'Guardando...' : 'Guardar Cambios' }}
          </button>
        </form>
      </div>

      <!-- Columna Derecha: Seguridad y Stats -->
      <div class="right-col">
        <div class="glass-panel security-card">
          <div class="panel-header">
            <h3><i class="fas fa-lock"></i> Seguridad</h3>
          </div>
          <form @submit.prevent="submitPassword" class="password-form">
            <div class="form-group">
              <label>Contraseña Actual</label>
              <input type="password" v-model="pwdForm.current" class="coord-input" required placeholder="••••••••" />
            </div>
            <div class="form-group">
              <label>Nueva Contraseña</label>
              <input type="password" v-model="pwdForm.new" class="coord-input" required placeholder="Mínimo 8 caracteres" />
            </div>
            <div class="form-group">
              <label>Confirmar Nueva Contraseña</label>
              <input type="password" v-model="pwdForm.confirm" class="coord-input" required placeholder="Repite la contraseña" />
            </div>
            <button type="submit" class="btn-secondary" :disabled="savingPwd">
              {{ savingPwd ? 'Actualizando...' : 'Actualizar Contraseña' }}
            </button>
          </form>
        </div>

        <div class="glass-panel history-card">
          <div class="panel-header">
            <h3><i class="fas fa-history"></i> Actividad Reciente</h3>
          </div>
          <ul class="history-list">
            <li>
              <i class="fas fa-check-circle text-green"></i>
              <span>Has publicado "Torneo de Robótica"</span>
              <small>Hace 2 días</small>
            </li>
            <li>
              <i class="fas fa-edit text-blue"></i>
              <span>Actualizaste tu foto de perfil</span>
              <small>Hace 1 semana</small>
            </li>
            <li>
              <i class="fas fa-sign-in-alt text-gray"></i>
              <span>Inicio de sesión en Windows</span>
              <small>Hoy, 09:00 AM</small>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { updatePerfil, changePassword } from '@/services/coordinator'

export default {
  name: 'CoordinatorProfile',
  data() {
    return {
      user: null,
      savingProfile: false,
      savingPwd: false,
      form: {
        nombre: '',
        email: ''
      },
      pwdForm: {
        current: '',
        new: '',
        confirm: ''
      }
    }
  },
  created() {
    try {
      const userStr = localStorage.getItem('user')
      if (userStr) {
        this.user = JSON.parse(userStr)
        this.form.nombre = this.user.nombre
        this.form.email = this.user.email
      }
    } catch (e) {
      console.error(e)
    }
  },
  methods: {
    getInitials(name) {
      if (!name) return 'CO'
      const parts = name.split(' ')
      if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      return name.substring(0, 2).toUpperCase()
    },
    getUserAvatar(foto) {
      if (!foto) return ''
      if (foto.startsWith('http://') || foto.startsWith('https://')) return foto
      const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
      return `${baseUrl}/storage/${foto}`
    },
    async submitProfile() {
      this.savingProfile = true
      try {
        await updatePerfil(this.form)
        // Simulate update local
        this.user.nombre = this.form.nombre
        localStorage.setItem('user', JSON.stringify(this.user))
        alert('Perfil actualizado con éxito.')
      } catch (e) {
        alert('Error al actualizar.')
      } finally {
        this.savingProfile = false
      }
    },
    async submitPassword() {
      if (this.pwdForm.new !== this.pwdForm.confirm) {
        alert('Las contraseñas no coinciden.')
        return
      }
      this.savingPwd = true
      try {
        await changePassword(this.pwdForm)
        alert('Contraseña actualizada.')
        this.pwdForm = { current: '', new: '', confirm: '' }
      } catch (e) {
        alert('Error al cambiar contraseña.')
      } finally {
        this.savingPwd = false
      }
    }
  }
}
</script>

<style scoped>
.coordinator-profile { display: flex; flex-direction: column; gap: 1.5rem; }
.fade-in { animation: fadeIn 0.4s ease-out forwards; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

.page-header { display: flex; justify-content: space-between; align-items: center; }
.page-title { font-size: 1.75rem; font-weight: 700; color: var(--text-main); margin: 0; }
.page-subtitle { color: var(--text-secondary); margin: 0.25rem 0 0 0; font-size: 0.9rem; }

.glass-panel { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05); }

.profile-grid { display: grid; grid-template-columns: 1fr 1.5fr; gap: 1.5rem; }

.profile-card { padding: 2rem; display: flex; flex-direction: column; align-items: center; }
.avatar-section { display: flex; flex-direction: column; align-items: center; margin-bottom: 2rem; position: relative; }
.avatar-circle { width: 120px; height: 120px; border-radius: 50%; background: linear-gradient(135deg, #F59E0B, #d97706); display: flex; align-items: center; justify-content: center; font-size: 2.5rem; font-weight: bold; color: white; position: relative; border: 4px solid #1F2937; }
.avatar-img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
.btn-edit-photo { position: absolute; bottom: 0; right: 0; background: #3B82F6; color: white; border: none; width: 36px; height: 36px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; border: 3px solid #1F2937; transition: all 0.2s; }
.btn-edit-photo:hover { background: #2563EB; transform: scale(1.05); }

.profile-name { font-size: 1.4rem; color: var(--text-main); margin: 1rem 0 0.2rem 0; font-weight: 700; }
.profile-role { color: #F59E0B; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 1px; font-weight: 600; }

.profile-form { width: 100%; display: flex; flex-direction: column; gap: 1.25rem; }
.form-group label { display: block; margin-bottom: 0.5rem; color: var(--text-main); font-size: 0.85rem; font-weight: 500; }
.coord-input { width: 100%; background: var(--bg-layout); border: 1px solid var(--border-color); color: var(--text-main); padding: 0.75rem 1rem; border-radius: 6px; font-family: inherit; font-size: 0.95rem; box-sizing: border-box; }
.coord-input:focus { outline: none; border-color: #F59E0B; }
.disabled-input { opacity: 0.6; cursor: not-allowed; }

.btn-primary { background-color: #F59E0B; color: #111827; border: none; padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; transition: all 0.2s; }
.btn-primary:hover { background-color: #FBBF24; }
.w-full { width: 100%; }

.right-col { display: flex; flex-direction: column; gap: 1.5rem; }
.security-card, .history-card { padding: 1.5rem; }
.panel-header { margin-bottom: 1.5rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; }
.panel-header h3 { margin: 0; color: var(--text-main); font-size: 1.1rem; display: flex; align-items: center; gap: 0.5rem; }
.panel-header h3 i { color: var(--text-secondary); }

.password-form { display: flex; flex-direction: column; gap: 1rem; }
.btn-secondary { background: #f0f2f5; color: #050505; border: 1px solid #e4e6eb; padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 600; cursor: pointer; align-self: flex-start; transition: all 0.2s; }
.btn-secondary:hover { background: #e4e6eb; border-color: #bcc0c4; }

.history-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 1.25rem; }
.history-list li { display: flex; align-items: center; gap: 1rem; color: var(--text-main); font-size: 0.9rem; }
.history-list li i { font-size: 1.2rem; }
.history-list li small { margin-left: auto; color: #65676b; font-size: 0.75rem; }
.text-green { color: #10B981; } .text-blue { color: #3B82F6; } .text-gray { color: #9CA3AF; }

@media (max-width: 768px) {
  .profile-grid { grid-template-columns: 1fr; }
}
</style>
