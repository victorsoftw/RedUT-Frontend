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
      <div class="list-item glass-panel" v-for="noticia in noticias" :key="noticia.id" @click="openDetails(noticia)">
        
        <div class="item-image">
          <img v-if="noticia.imagen_portada" :src="getImageUrl(noticia.imagen_portada)" alt="Portada" />
          <div v-else class="placeholder-icon"><i class="fas fa-newspaper"></i></div>
        </div>

        <div class="item-content">
          <div class="item-header">
            <h3 class="item-title">{{ noticia.titulo }}</h3>
            <span class="badge" :class="noticia.tipo">{{ noticia.tipo }}</span>
          </div>
          <p class="item-desc">{{ noticia.contenido || noticia.descripcion }}</p>
        </div>

        <div class="item-actions">
          <button class="btn-icon text-red" title="Eliminar" @click.stop="handleDelete(noticia.id)">
            <i class="fas fa-trash-alt">🗑️</i>
          </button>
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
            <div class="form-group w-full">
              <label>Tipo de Publicación</label>
              <select v-model="form.tipo" required class="coord-select w-full">
                <option value="noticia">Noticia (Informativo)</option>
                <option value="anuncio">Anuncio (Aviso oficial)</option>
              </select>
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
          </div>

          <div class="files-preview" v-if="form.imagenes.length > 0">
            <span class="file-tag" v-for="(img, idx) in form.imagenes" :key="idx">
              <i class="fas fa-image"></i> {{ img.name }}
            </span>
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

    <!-- Modal Detalles -->
    <div class="modal-overlay" v-if="showDetailsModal" @click.self="closeDetails">
      <div class="modal-content glass-panel details-modal">
        <div class="modal-header">
          <h2>{{ selectedNews?.titulo }}</h2>
          <button class="btn-close" @click="closeDetails"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
          <div class="details-meta">
            <span class="badge" :class="selectedNews?.tipo">{{ selectedNews?.tipo }}</span>
          </div>
          
          <p class="details-desc">{{ selectedNews?.contenido || selectedNews?.descripcion }}</p>

          <div v-if="selectedNews?.imagen_portada" class="details-image">
            <img :src="getImageUrl(selectedNews.imagen_portada)" alt="Imagen de la noticia" />
          </div>
        </div>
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
      showDetailsModal: false,
      selectedNews: null,
      form: {
        titulo: '',
        tipo: 'noticia',
        descripcion: '',
        imagenes: []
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
        const res = await getMisNoticias()
        this.noticias = res.data ? res.data : (Array.isArray(res) ? res : [])
      } catch (e) {
        console.error(e)
      } finally {
        this.loading = false
      }
    },
    getImageUrl(path) {
      if (!path) return '';
      if (path.startsWith('http')) return path;
      return import.meta.env.VITE_API_URL.replace('/api', '') + '/storage/' + path;
    },
    openCreateModal() {
      this.form = { titulo: '', tipo: 'noticia', descripcion: '', imagenes: [] }
      this.showModal = true
    },
    closeModal() {
      this.showModal = false
    },
    openDetails(noticia) {
      this.selectedNews = noticia;
      this.showDetailsModal = true;
    },
    closeDetails() {
      this.showDetailsModal = false;
      this.selectedNews = null;
    },
    handleFileUpload(e) {
      this.form.imagenes = Array.from(e.target.files)
    },
    async submitNoticia() {
      this.saving = true
      try {
        const fd = new FormData()
        fd.append('titulo', this.form.titulo)
        fd.append('tipo', this.form.tipo)
        fd.append('contenido', this.form.descripcion)
        
        if (this.form.imagenes && this.form.imagenes.length) {
          this.form.imagenes.forEach(file => fd.append('imagenes[]', file))
        }
        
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
.list-item { 
  display: flex; 
  gap: 1.5rem; 
  padding: 1rem; 
  cursor: pointer; 
  transition: transform 0.2s, box-shadow 0.2s; 
  background: var(--bg-card);
  align-items: flex-start;
}
.list-item:hover { transform: translateX(4px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }

.item-image {
  width: 120px;
  height: 120px;
  flex-shrink: 0;
  border-radius: 8px;
  overflow: hidden;
  background: var(--bg-layout);
  display: flex;
  align-items: center;
  justify-content: center;
}
.item-image img { width: 100%; height: 100%; object-fit: cover; }
.placeholder-icon { font-size: 3rem; color: var(--text-secondary); opacity: 0.5; }

.item-content { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.item-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem; }
.item-title { font-size: 1.25rem; color: var(--text-main); margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.item-desc { 
  font-size: 0.95rem; 
  color: var(--text-secondary); 
  margin: 0; 
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.5;
}

.item-actions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.badge { padding: 0.2rem 0.6rem; border-radius: 4px; font-weight: 600; text-transform: uppercase; font-size: 0.75rem; }
.badge.noticia { background: var(--badge-sports-bg, rgba(59, 130, 246, 0.1)); color: var(--badge-sports-text, #3B82F6); }
.badge.anuncio { background: var(--badge-social-bg, rgba(245, 158, 11, 0.1)); color: var(--badge-social-text, #F59E0B); }

.btn-icon { background: var(--bg-layout); border: none; width: 36px; height: 36px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
.text-red { color: #F87171; }
.btn-icon:hover { background: var(--hover-bg, rgba(0,0,0,0.05)); }

/* Modal Styles */
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100vh; background: rgba(0,0,0,0.7); backdrop-filter: blur(4px); display: flex; z-index: 9999; padding: 2rem 1rem; overflow-y: auto; }
.modal-content { width: 100%; max-width: 600px; max-height: 90vh; margin: auto; overflow-y: auto; display: flex; flex-direction: column; background: var(--bg-card); border-radius: 12px; }
.modal-header { padding: 1.5rem; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; background: var(--bg-card); z-index: 10; }
.modal-header h2 { margin: 0; color: var(--text-main); font-size: 1.25rem; }
.btn-close { background: none; border: none; color: var(--text-secondary); font-size: 1.25rem; cursor: pointer; }
.modal-body { padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem; }

/* Form Styles */
.form-row { display: flex; gap: 1rem; align-items: flex-end; }
.form-group label { display: block; margin-bottom: 0.4rem; color: var(--text-main); font-size: 0.85rem; font-weight: 500; }
.coord-select, .coord-input { background: var(--bg-layout); border: 1px solid var(--border-color); color: var(--text-main); padding: 0.6rem 1rem; border-radius: 6px; font-family: inherit; font-size: 0.9rem; width: 100%; box-sizing: border-box;}
.coord-select:focus, .coord-input:focus { outline: none; border-color: #3B82F6; }
.w-full { width: 100%; }
.textarea { resize: vertical; min-height: 100px; }

.file-upload-zone { display: flex; gap: 1rem; margin-top: 0.5rem; }
.file-btn { background: rgba(59, 130, 246, 0.1); color: #60A5FA; padding: 0.6rem 1rem; border-radius: 6px; border: 1px dashed rgba(59, 130, 246, 0.4); cursor: pointer; font-size: 0.85rem; display: flex; align-items: center; gap: 0.5rem; transition: all 0.2s; }

.files-preview { display: flex; flex-wrap: wrap; gap: 0.5rem; padding: 0.5rem; background: var(--bg-layout); border-radius: 6px; }
.file-tag { background: var(--hover-bg); color: var(--text-main); padding: 0.3rem 0.6rem; border-radius: 4px; font-size: 0.75rem; display: flex; align-items: center; gap: 0.4rem; }

.modal-footer { padding: 1.5rem; border-top: 1px solid var(--border-color); display: flex; justify-content: flex-end; gap: 1rem; position: sticky; bottom: 0; background: var(--bg-card); z-index: 10; }

/* Details Modal Styles */
.details-modal .modal-body { gap: 1.5rem; }
.details-meta { display: flex; gap: 0.5rem; }
.details-desc { color: var(--text-main); line-height: 1.6; white-space: pre-wrap; font-size: 1rem; margin: 0; }
.details-image img { width: 100%; border-radius: 8px; object-fit: contain; max-height: 400px; background: var(--bg-layout); }
</style>
