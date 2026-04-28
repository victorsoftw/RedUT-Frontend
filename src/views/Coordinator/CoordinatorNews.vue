<template>
  <div class="coordinator-news fade-in">
    <header class="page-header">
      <div class="header-content">
        <h1 class="page-title">Noticias y Anuncios</h1>
        <p class="page-subtitle">Comunica información vital y de última hora a la comunidad estudiantil.</p>
      </div>
      <button class="btn-primary" @click="openCreateModal">
        <i class="fas fa-plus"></i> Nueva Publicación
      </button>
    </header>

    <!-- Lista de Noticias -->
    <div v-if="loading" class="loading-state">
      <i class="fas fa-spinner fa-spin"></i> Cargando noticias...
    </div>
    
    <div class="news-list" v-else-if="noticias.length > 0">
      <div class="news-card glass-panel" v-for="noticia in noticias" :key="noticia.id" :class="{'is-urgent': noticia.urgente}">
        <div class="news-meta">
          <span class="badge" :class="noticia.tipo">{{ noticia.tipo }}</span>
          <span class="badge-urgent" v-if="noticia.urgente"><i class="fas fa-exclamation-triangle"></i> URGENTE</span>
        </div>
        <div class="news-content">
          <h3 class="news-title">{{ noticia.titulo }}</h3>
          <p class="news-desc">{{ noticia.descripcion }}</p>
        </div>
        <div class="news-footer">
          <div class="actions">
            <button class="btn-icon text-blue" title="Editar"><i class="fas fa-edit"></i></button>
            <button class="btn-icon text-red" title="Eliminar" @click="handleDelete(noticia.id)"><i class="fas fa-trash-alt"></i></button>
          </div>
        </div>
      </div>
    </div>
    
    <div v-else class="empty-state glass-panel" style="text-align: center; padding: 3rem;">
      <i class="fas fa-bullhorn" style="font-size: 3rem; color: var(--text-secondary); margin-bottom: 1rem;"></i>
      <h3>No hay anuncios ni noticias</h3>
      <p style="color: var(--text-secondary);">Aún no has publicado nada. Crea tu primera publicación ahora.</p>
    </div>

    <!-- Modal Crear Noticia -->
    <div class="modal-overlay" v-if="showModal" @click.self="closeModal">
      <div class="modal-content glass-panel">
        <div class="modal-header">
          <h2>Crear Noticia / Anuncio</h2>
          <button class="btn-close" @click="closeModal"><i class="fas fa-times"></i></button>
        </div>
        <form @submit.prevent="submitNoticia" class="modal-body">
          
          <div class="form-group">
            <label>Título principal</label>
            <input type="text" v-model="form.titulo" required class="coord-input w-full" placeholder="Ej. Suspensión de Clases" />
          </div>

          <div class="form-row">
            <div class="form-group w-half">
              <label>Tipo de Publicación</label>
              <select v-model="form.tipo" required class="coord-select w-full">
                <option value="noticia">Noticia (Informativo)</option>
                <option value="anuncio">Anuncio (Aviso oficial)</option>
              </select>
            </div>
            <div class="form-group w-half toggle-container">
              <label>Prioridad Urgente</label>
              <label class="switch">
                <input type="checkbox" v-model="form.urgente">
                <span class="slider round"></span>
              </label>
            </div>
          </div>

          <div class="form-group">
            <label>Contenido Completo</label>
            <textarea v-model="form.descripcion" required class="coord-input w-full textarea" rows="5" placeholder="Redacta la noticia..."></textarea>
          </div>

          <div class="file-upload-zone">
            <label class="file-btn">
              <i class="fas fa-images"></i> Subir Imágenes
              <input type="file" multiple accept="image/*" @change="handleFileUpload" hidden />
            </label>
            <label class="file-btn pdf-btn">
              <i class="fas fa-file-pdf"></i> Adjuntar PDF
              <input type="file" accept=".pdf" @change="handlePdfUpload" hidden />
            </label>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn-secondary" @click="closeModal">Cancelar</button>
            <button type="submit" class="btn-primary" :disabled="saving">
              <i class="fas fa-paper-plane" v-if="!saving"></i>
              <i class="fas fa-spinner fa-spin" v-else></i> 
              {{ saving ? 'Enviando...' : 'Publicar Ahora' }}
            </button>
          </div>
        </form>
      </div>
    </div>

  </div>
</template>

<script>
import { getMisNoticias, createNoticia, deleteNoticia } from '@/services/coordinator'

export default {
  name: 'CoordinatorNews',
  data() {
    return {
      noticias: [],
      loading: true,
      saving: false,
      showModal: false,
      form: {
        titulo: '',
        tipo: 'noticia',
        urgente: false,
        descripcion: '',
        imagenes: [],
        pdf: null
      }
    }
  },
  async created() {
    await this.fetchNoticias()
  },
  methods: {
    async fetchNoticias() {
      this.loading = true
      try {
        this.noticias = await getMisNoticias()
      } catch (e) {
        console.error(e)
      } finally {
        this.loading = false
      }
    },
    openCreateModal() {
      this.form = { titulo: '', tipo: 'noticia', urgente: false, descripcion: '', imagenes: [], pdf: null }
      this.showModal = true
    },
    closeModal() {
      this.showModal = false
    },
    handleFileUpload(e) {
      this.form.imagenes = Array.from(e.target.files)
    },
    handlePdfUpload(e) {
      if (e.target.files.length > 0) this.form.pdf = e.target.files[0]
    },
    async submitNoticia() {
      this.saving = true
      try {
        const fd = new FormData()
        Object.keys(this.form).forEach(key => {
          if (key === 'imagenes') {
            this.form.imagenes.forEach(file => fd.append('imagenes[]', file))
          } else if (key === 'pdf') {
            if (this.form.pdf) fd.append('pdf', this.form.pdf)
          } else {
            fd.append(key, this.form[key])
          }
        })
        
        await createNoticia(fd)
        this.closeModal()
        await this.fetchNoticias()
        
      } catch (e) {
        console.error(e)
        alert('Error al crear noticia')
      } finally {
        this.saving = false
      }
    },
    async handleDelete(id) {
      if (confirm('¿Eliminar esta publicación?')) {
        try {
          await deleteNoticia(id)
          await this.fetchNoticias()
        } catch (e) {
          console.error(e)
        }
      }
    }
  }
}
</script>

<style scoped>
.coordinator-news { display: flex; flex-direction: column; gap: 1.5rem; }
.fade-in { animation: fadeIn 0.4s ease-out forwards; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

.page-header { display: flex; justify-content: space-between; align-items: center; }
.page-title { font-size: 1.75rem; font-weight: 700; color: var(--text-main); margin: 0; }
.page-subtitle { color: var(--text-secondary); margin: 0.25rem 0 0 0; font-size: 0.9rem; }

.btn-primary { background-color: #3B82F6; color: #fff; border: none; padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; transition: all 0.2s ease; }
.btn-primary:hover { background-color: #2563EB; transform: translateY(-1px); }
.btn-secondary { background: var(--bg-layout); color: var(--text-main); border: 1px solid var(--border-color); padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 600; cursor: pointer; }

.glass-panel { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05); }

.news-list { display: flex; flex-direction: column; gap: 1rem; }
.news-card { padding: 1.5rem; display: flex; flex-direction: column; gap: 0.75rem; transition: transform 0.2s ease; }
.news-card:hover { transform: translateX(4px); }
.news-card.is-urgent { border-left: 4px solid #EF4444; }

.news-meta { display: flex; gap: 0.75rem; align-items: center; }
.badge { padding: 0.2rem 0.6rem; border-radius: 4px; font-weight: 600; text-transform: uppercase; font-size: 0.7rem; }
.badge.noticia { background: var(--badge-sports-bg); color: var(--badge-sports-text); }
.badge.anuncio { background: var(--badge-social-bg); color: var(--badge-social-text); }
.badge-urgent { background: #EF4444; color: white; padding: 0.2rem 0.6rem; border-radius: 4px; font-weight: bold; font-size: 0.7rem; display: flex; align-items: center; gap: 0.3rem; }

.news-title { font-size: 1.25rem; color: var(--text-main); margin: 0; }
.news-desc { font-size: 0.9rem; color: var(--text-secondary); margin: 0; line-height: 1.5; }

.news-footer { display: flex; justify-content: flex-end; border-top: 1px solid var(--border-color); padding-top: 1rem; margin-top: 0.5rem; }
.actions { display: flex; gap: 0.5rem; }
.btn-icon { background: var(--bg-layout); border: none; width: 32px; height: 32px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
.text-blue { color: #60A5FA; } .text-red { color: #F87171; }
.btn-icon:hover { background: var(--hover-bg); }

/* Modal Styles */
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100vh; background: rgba(0,0,0,0.7); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 100; }
.modal-content { width: 100%; max-width: 600px; padding: 0; display: flex; flex-direction: column; }
.modal-header { padding: 1.5rem; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; }
.modal-header h2 { margin: 0; color: var(--text-main); font-size: 1.25rem; }
.btn-close { background: none; border: none; color: var(--text-secondary); font-size: 1.25rem; cursor: pointer; }
.modal-body { padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem; }
.form-row { display: flex; gap: 1rem; align-items: flex-end; }
.form-group label { display: block; margin-bottom: 0.4rem; color: var(--text-main); font-size: 0.85rem; font-weight: 500; }
.coord-select, .coord-input { background: var(--bg-layout); border: 1px solid var(--border-color); color: var(--text-main); padding: 0.6rem 1rem; border-radius: 6px; font-family: inherit; font-size: 0.9rem; width: 100%; box-sizing: border-box;}
.coord-select:focus, .coord-input:focus { outline: none; border-color: #3B82F6; }
.w-full { width: 100%; } .w-half { width: 48%; }
.textarea { resize: vertical; min-height: 100px; }

.file-upload-zone { display: flex; gap: 1rem; margin-top: 0.5rem; }
.file-btn { background: rgba(59, 130, 246, 0.1); color: #60A5FA; padding: 0.6rem 1rem; border-radius: 6px; border: 1px dashed rgba(59, 130, 246, 0.4); cursor: pointer; font-size: 0.85rem; display: flex; align-items: center; gap: 0.5rem; transition: all 0.2s; }
.pdf-btn { background: rgba(239, 68, 68, 0.1); color: #F87171; border-color: rgba(239, 68, 68, 0.4); }

.modal-footer { padding: 1.5rem; border-top: 1px solid var(--border-color); display: flex; justify-content: flex-end; gap: 1rem; }

/* Switch Toggle */
.toggle-container { display: flex; flex-direction: column; align-items: center; }
.switch { position: relative; display: inline-block; width: 50px; height: 26px; margin-top: 0.5rem; }
.switch input { opacity: 0; width: 0; height: 0; }
.slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #374151; transition: .4s; border-radius: 34px; }
.slider:before { position: absolute; content: ""; height: 18px; width: 18px; left: 4px; bottom: 4px; background-color: white; transition: .4s; border-radius: 50%; }
input:checked + .slider { background-color: #EF4444; }
input:checked + .slider:before { transform: translateX(24px); }
</style>
