<template>
  <div class="coordinator-events fade-in">
    <header class="page-header">
      <div class="header-content">
        <h1 class="page-title">Eventos Universitarios</h1>
        <p class="page-subtitle">Gestiona y publica los próximos eventos de la UT.</p>
      </div>
      <button class="btn-primary" @click="openCreateModal">
        <i class="fas fa-plus"></i> Nuevo Evento
      </button>
    </header>

    <!-- Filtros -->
    <div class="filters-bar glass-panel">
      <div class="filter-group">
        <i class="fas fa-filter"></i>
        <select v-model="filterCategory" class="coord-select">
          <option value="">Todas las categorías</option>
          <option value="académico">Académico</option>
          <option value="cultural">Cultural</option>
          <option value="deportivo">Deportivo</option>
          <option value="social">Social</option>
        </select>
        <select v-model="filterStatus" class="coord-select">
          <option value="">Todos los estados</option>
          <option value="activo">Activo</option>
          <option value="pasado">Pasado</option>
        </select>
      </div>
      <div class="search-group">
        <i class="fas fa-search"></i>
        <input type="text" v-model="searchQuery" placeholder="Buscar evento..." class="coord-input" />
      </div>
    </div>

    <!-- Lista de Eventos -->
    <div v-if="loading" class="loading-state">
      <i class="fas fa-spinner fa-spin"></i> Cargando eventos...
    </div>

    <div class="events-list" v-else-if="filteredEventos.length > 0">
      <div class="list-item glass-panel" v-for="evento in filteredEventos" :key="evento.id">

        <!-- Cabecera clickeable para expandir -->
        <div class="item-header" @click="toggleExpand(evento.id)">
          <!-- Thumbnail a la izquierda (solo si colapsado y tiene imagen) -->
          <img
            v-if="(evento.imagen_portada || (evento.images && evento.images.length > 0)) && expandedId !== evento.id"
            :src="getImageUrl(evento.imagen_portada || evento.images[0]?.imagen_url)"
            class="item-thumb"
            alt="portada"
          />
          <div class="item-body">
            <div class="item-title-row">
              <h3 class="item-title">{{ evento.titulo }}</h3>
              <div class="header-right">
                <span class="badge" :class="evento.categoria">{{ evento.categoria }}</span>
                <button class="btn-icon text-red" title="Eliminar" @click.stop="handleDelete(evento.id)">
                  <i class="fas fa-trash-alt"></i>
                </button>
              </div>
            </div>
            <div class="item-author" v-if="evento.author">
              <img :src="getAuthorAvatar(evento.author)" @error="$event.target.src='/avatar-default.svg'" class="author-avatar-small" alt="author" />
              <div class="author-details">
                <span class="author-name">{{ evento.author.nombre }} {{ evento.author.apellidos }}</span>
                <span class="author-email">{{ evento.author.email || evento.author.correo }}</span>
              </div>
            </div>
            <div class="item-meta">
              <span><i class="fas fa-clock"></i> {{ formatDateTime(evento.fecha_inicio || evento.fecha) }}</span>
              <span v-if="evento.lugar || evento.ubicacion"><i class="fas fa-map-marker-alt"></i> {{ evento.lugar || evento.ubicacion }}</span>
              <span class="views-count" title="Vistas Totales"><i class="fas fa-eye"></i> {{ evento.vistas || 0 }}</span>
              <span v-if="evento.images && evento.images.length > 1" class="meta-pill"><i class="fas fa-images"></i> {{ evento.images.length }} fotos</span>
              <span v-if="evento.attachments && evento.attachments.length > 0" class="meta-pill pdf-pill"><i class="fas fa-file-pdf"></i> PDF adjunto</span>
            </div>
            <p class="item-desc">{{ evento.descripcion }}</p>
          </div>
        </div>

        <!-- Contenido expandido inline (sin repetir texto) -->
        <div v-if="expandedId === evento.id" class="expanded-content">

          <!-- Galería de imágenes ABAJO del texto -->
          <div v-if="evento.images && evento.images.length > 0" class="gallery-section">
            <h4 class="section-title"><i class="fas fa-images"></i> Fotos ({{ evento.images.length }})</h4>
            <div class="gallery-grid">
              <img
                v-for="img in evento.images"
                :key="img.id"
                :src="getImageUrl(img.imagen_url)"
                class="gallery-img"
                @click.stop="openLightbox(getImageUrl(img.imagen_url))"
                alt="Foto del evento"
              />
            </div>
          </div>
          <!-- Portada fallback si no hay galería pero sí imagen_portada -->
          <div v-else-if="evento.imagen_portada" class="details-image">
            <img :src="getImageUrl(evento.imagen_portada)" alt="Imagen del evento" @click.stop="openLightbox(getImageUrl(evento.imagen_portada))" />
          </div>

            <!-- Adjunto PDF -->
            <div v-if="evento.attachments && evento.attachments.length > 0" class="pdf-section">
              <h4 class="section-title"><i class="fas fa-paperclip"></i> Archivos adjuntos</h4>
              <a
                v-for="att in evento.attachments"
                :key="att.id"
                :href="getFileUrl(att.archivo_url)"
                target="_blank"
                class="pdf-link"
                @click.stop
              >
                <i class="fas fa-file-pdf"></i>
                <span>{{ att.nombre_archivo }}</span>
                <small>{{ att.tamano_mb }} MB</small>
                <i class="fas fa-external-link-alt pdf-open-icon"></i>
              </a>
            </div>

            <EventInteractions :item="evento" :can-react="false" />
          </div>
      </div>
    </div>

    <div v-else class="empty-state glass-panel" style="text-align: center; padding: 3rem;">
      <i class="fas fa-calendar-times" style="font-size: 3rem; color: #4B5563; margin-bottom: 1rem;"></i>
      <h3>No hay eventos</h3>
      <p style="color: #9CA3AF;">Aún no se han registrado eventos que coincidan con la búsqueda.</p>
    </div>

    <!-- Modal Crear Evento -->
    <div class="modal-overlay" v-if="showModal" @click.self="closeModal">
      <div class="modal-content glass-panel">
        <div class="modal-header">
          <h2>Crear Nuevo Evento</h2>
          <button class="btn-close" @click="closeModal"><i class="fas fa-times"></i></button>
        </div>
        <form @submit.prevent="submitEvento" class="modal-body">

          <div class="form-group">
            <label>Título del Evento</label>
            <input type="text" v-model="form.titulo" required class="coord-input w-full" placeholder="Ej. Torneo de Robótica" />
          </div>

          <div class="form-row">
            <div class="form-group w-half">
              <label>Fecha y Hora de Inicio</label>
              <input type="datetime-local" v-model="form.fecha" required class="coord-input w-full" />
            </div>
            <div class="form-group w-half">
              <label>Categoría</label>
              <select v-model="form.categoria" required class="coord-select w-full">
                <option value="académico">Académico</option>
                <option value="cultural">Cultural</option>
                <option value="deportivo">Deportivo</option>
                <option value="social">Social</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label>Ubicación</label>
            <input type="text" v-model="form.ubicacion" class="coord-input w-full" placeholder="Ej. Auditorio Principal" />
          </div>

          <div class="form-group">
            <label>Descripción Completa</label>
            <textarea v-model="form.descripcion" required class="coord-input w-full textarea" rows="4" placeholder="Detalles del evento..."></textarea>
          </div>

          <!-- Upload de imágenes -->
          <div class="upload-section">
            <label class="upload-label">Imágenes (máx. 20) <span class="upload-hint">— La primera será la portada</span></label>
            <div class="file-upload-zone">
              <label class="file-btn">
                <i class="fas fa-images"></i> Añadir Fotos
                <input type="file" multiple accept="image/*" @change="handleFileUpload" hidden />
              </label>
            </div>
            <div class="files-preview" v-if="form.imagenes.length > 0">
              <span class="file-tag" v-for="(img, idx) in form.imagenes" :key="idx">
                <i class="fas fa-image"></i>
                {{ idx === 0 ? '⭐ ' : '' }}{{ img.name }}
                <button type="button" class="remove-file" @click="removeImage(idx)">×</button>
              </span>
            </div>
          </div>

          <!-- Upload de PDF -->
          <div class="upload-section">
            <label class="upload-label">Adjuntar PDF <span class="upload-hint">— Opcional, máx. 20MB</span></label>
            <div class="file-upload-zone">
              <label class="file-btn pdf-btn">
                <i class="fas fa-file-pdf"></i> Seleccionar PDF
                <input type="file" accept="application/pdf" @change="handlePdfUpload" hidden />
              </label>
            </div>
            <div class="files-preview" v-if="form.adjunto">
              <span class="file-tag pdf-tag">
                <i class="fas fa-file-pdf"></i> {{ form.adjunto.name }}
                <button type="button" class="remove-file" @click="form.adjunto = null">×</button>
              </span>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn-secondary" @click="closeModal">Cancelar</button>
            <button type="submit" class="btn-primary" :disabled="saving">
              <i class="fas fa-paper-plane" v-if="!saving"></i>
              <i class="fas fa-spinner fa-spin" v-else></i>
              {{ saving ? 'Publicando...' : 'Publicar Evento' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Lightbox -->
    <div class="lightbox-overlay" v-if="lightboxSrc" @click="lightboxSrc = null">
      <img :src="lightboxSrc" class="lightbox-img" @click.stop />
      <button class="lightbox-close" @click="lightboxSrc = null"><i class="fas fa-times"></i></button>
    </div>
  </div>
</template>

<script>
import { getMisEventos, createEvento, deleteEvento } from '@/services/coordinator'
import EventInteractions from '@/components/Events/EventInteractions.vue'

export default {
  name: 'CoordinatorEvents',
  components: {
    EventInteractions
  },
  data() {
    return {
      eventos: [],
      loading: true,
      saving: false,
      showModal: false,
      expandedId: null,
      lightboxSrc: null,
      viewedThisSession: new Set(),
      filterCategory: '',
      filterStatus: '',
      searchQuery: '',
      form: {
        titulo: '',
        fecha: '',
        categoria: 'académico',
        ubicacion: '',
        descripcion: '',
        imagenes: [],
        adjunto: null
      }
    }
  },
  computed: {
    filteredEventos() {
      return this.eventos.filter(e => {
        const matchCat = this.filterCategory ? e.categoria === this.filterCategory : true;
        const matchStat = this.filterStatus ? e.estado === this.filterStatus : true;
        const matchSearch = this.searchQuery ? e.titulo.toLowerCase().includes(this.searchQuery.toLowerCase()) : true;
        return matchCat && matchStat && matchSearch;
      });
    }
  },
  async created() {
    await this.fetchEventos()
  },
  methods: {
    async fetchEventos() {
      this.loading = true
      try {
        const res = await getMisEventos()
        let items = res.data ? res.data : (Array.isArray(res) ? res : [])
        this.eventos = items.map(e => ({
          ...e,
          type: 'event',
          author: e.created_by
        }))
      } catch (e) {
        console.error(e)
      } finally {
        this.loading = false
      }
    },
    getImageUrl(path) {
      if (!path) return '';
      if (path.startsWith('http')) return path;
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
      return apiUrl.replace('/api', '') + '/media/file?path=' + encodeURIComponent(path);
    },
    getAuthorAvatar(author) {
      if (!author || !author.foto) return '/avatar-default.svg';
      if (author.foto.startsWith('http')) return author.foto;
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
      return apiUrl.replace('/api', '') + '/media/file?path=' + encodeURIComponent(author.foto);
    },
    getFileUrl(path) {
      if (!path) return '';
      if (path.startsWith('http')) return path;
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
      return apiUrl.replace('/api', '') + '/media/file?path=' + encodeURIComponent(path);
    },
    formatDateTime(dateStr) {
      if(!dateStr) return 'Por definir'
      return new Intl.DateTimeFormat('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(dateStr))
    },
    toggleExpand(id) {
      if (this.expandedId === id) {
        this.expandedId = null;
      } else {
        this.expandedId = id;
        this.lightboxSrc = null;
        if (!this.viewedThisSession.has(id)) {
          this.viewedThisSession.add(id);
          import('@/services/events').then(m => m.incrementView && m.incrementView(id, 'event')).catch(() => {});
        }
      }
    },
    openCreateModal() {
      this.form = { titulo: '', fecha: '', categoria: 'académico', ubicacion: '', descripcion: '', imagenes: [], adjunto: null }
      this.showModal = true
    },
    closeModal() {
      this.showModal = false
    },
    openLightbox(src) {
      this.lightboxSrc = src;
    },
    handleFileUpload(e) {
      const files = Array.from(e.target.files)
      if (this.form.imagenes.length + files.length > 20) {
        alert('Máximo 20 imágenes permitidas.')
        return
      }
      this.form.imagenes = [...this.form.imagenes, ...files]
      e.target.value = ''
    },
    handlePdfUpload(e) {
      const file = e.target.files[0]
      if (file) {
        this.form.adjunto = file
      }
      e.target.value = ''
    },
    removeImage(idx) {
      this.form.imagenes.splice(idx, 1)
    },
    async submitEvento() {
      this.saving = true
      try {
        const fd = new FormData()
        fd.append('titulo', this.form.titulo)
        fd.append('descripcion', this.form.descripcion)
        if (this.form.ubicacion) fd.append('lugar', this.form.ubicacion)
        fd.append('fecha_inicio', this.form.fecha)

        let cat = this.form.categoria
        if (cat === 'académico') cat = 'academico'
        fd.append('categoria', cat)

        if (this.form.imagenes && this.form.imagenes.length) {
          this.form.imagenes.forEach(file => fd.append('imagenes[]', file))
        }

        if (this.form.adjunto) {
          fd.append('adjunto', this.form.adjunto)
        }

        await createEvento(fd)
        this.closeModal()
        await this.fetchEventos()

      } catch (e) {
        console.error(e)
        let errorMsg = 'Error al crear evento';
        if (e.response?.data?.error) errorMsg = e.response.data.error;
        else if (e.response?.data?.errors) {
          const first = Object.values(e.response.data.errors)[0];
          if (first?.length) errorMsg = first[0];
        } else if (e.response?.data?.message) errorMsg = e.response.data.message;
        alert(errorMsg)
      } finally {
        this.saving = false
      }
    },
    async handleDelete(id) {
      if (confirm('¿Estás seguro de eliminar este evento?')) {
        try {
          await deleteEvento(id)
          if (this.expandedId === id) this.expandedId = null;
          await this.fetchEventos()
        } catch (e) {
          console.error(e)
        }
      }
    }
  }
}
</script>

<style scoped>
.coordinator-events {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.fade-in { animation: fadeIn 0.4s ease-out forwards; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

.page-header { display: flex; justify-content: space-between; align-items: center; }
.page-title { font-size: 1.75rem; font-weight: 700; color: var(--text-main); margin: 0; }
.page-subtitle { color: var(--text-secondary); margin: 0.25rem 0 0 0; font-size: 0.9rem; }

.btn-primary { background-color: #F59E0B; color: #111827; border: none; padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; transition: all 0.2s ease; }
.btn-primary:hover { background-color: #FBBF24; transform: translateY(-1px); }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-secondary { background: var(--bg-layout); color: var(--text-main); border: 1px solid var(--border-color); padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 600; cursor: pointer; }

.glass-panel { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05); }

.filters-bar { display: flex; justify-content: space-between; padding: 1rem 1.5rem; flex-wrap: wrap; gap: 1rem; }
.filter-group, .search-group { display: flex; align-items: center; gap: 0.75rem; color: var(--text-secondary); }
.coord-select, .coord-input { background: var(--bg-layout); border: 1px solid var(--border-color); color: var(--text-main); padding: 0.5rem 1rem; border-radius: 6px; font-family: inherit; font-size: 0.9rem; }
.coord-select:focus, .coord-input:focus { outline: none; border-color: #F59E0B; }

.loading-state { text-align: center; padding: 2rem; color: var(--text-secondary); display: flex; align-items: center; gap: 0.5rem; justify-content: center; }

.events-list { display: flex; flex-direction: column; gap: 1rem; }

/* List item - card style */
.list-item {
  overflow: hidden;
  transition: box-shadow 0.2s;
}
.list-item:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.1); }

.item-header {
  padding: 1.25rem 1.5rem;
  cursor: pointer;
  display: flex;
  flex-direction: row;
  gap: 1rem;
  align-items: flex-start;
}

.item-thumb {
  width: 72px;
  height: 72px;
  object-fit: cover;
  border-radius: 8px;
  flex-shrink: 0;
  background: var(--bg-layout);
}

.item-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.item-title-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

.item-title { font-size: 1.2rem; color: var(--text-main); margin: 0; font-weight: 600; flex: 1; }

.item-author { display: flex; align-items: center; gap: 0.5rem; margin-top: 0.25rem; }
.author-avatar-small { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; }
.author-details { display: flex; flex-direction: column; }
.author-name { font-size: 0.85rem; font-weight: 600; color: var(--text-main); }
.author-email { font-size: 0.75rem; color: var(--text-secondary); }

.item-meta { display: flex; gap: 0.75rem; color: var(--text-secondary); font-size: 0.85rem; flex-wrap: wrap; margin-top: 0.25rem; }
.views-count { display: flex; align-items: center; gap: 0.3rem; }

.meta-pill { background: rgba(96, 165, 250, 0.1); color: #60A5FA; padding: 0.1rem 0.5rem; border-radius: 4px; font-size: 0.75rem; display: flex; align-items: center; gap: 0.3rem; }
.pdf-pill { background: rgba(239, 68, 68, 0.1); color: #F87171; }

.item-desc { font-size: 0.95rem; color: var(--text-secondary); margin: 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; line-height: 1.5; }

/* btn-expand-inline removed – click on header expands */

/* Expanded content */
.expanded-content {
  border-top: 1px solid var(--border-color);
  padding: 1.25rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  animation: expandDown 0.2s ease-out;
}
@keyframes expandDown { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }

.full-desc { color: var(--text-main); line-height: 1.7; white-space: pre-wrap; font-size: 1rem; margin: 0; word-break: break-word; }

.badge { padding: 0.2rem 0.6rem; border-radius: 4px; font-weight: 600; text-transform: uppercase; font-size: 0.75rem; }
.badge.académico, .badge.academico { background: rgba(16, 185, 129, 0.1); color: #10B981; }
.badge.cultural { background: rgba(139, 92, 246, 0.1); color: #8B5CF6; }
.badge.deportivo { background: rgba(59, 130, 246, 0.1); color: #3B82F6; }
.badge.social { background: rgba(245, 158, 11, 0.1); color: #F59E0B; }

.btn-icon { background: var(--bg-layout); border: none; width: 36px; height: 36px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
.text-red { color: #F87171; }
.btn-icon:hover { background: var(--hover-bg, rgba(0,0,0,0.05)); }

/* Modal */
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100vh; background: rgba(0,0,0,0.7); backdrop-filter: blur(4px); display: flex; z-index: 9999; padding: 2rem 1rem; overflow-y: auto; }
.modal-content { width: 100%; max-width: 640px; max-height: 90vh; margin: auto; overflow-y: auto; display: flex; flex-direction: column; background: var(--bg-card); border-radius: 12px; }
.modal-header { padding: 1.5rem; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; background: var(--bg-card); z-index: 10; }
.modal-header h2 { margin: 0; color: var(--text-main); font-size: 1.25rem; }
.btn-close { background: none; border: none; color: var(--text-secondary); font-size: 1.25rem; cursor: pointer; }
.modal-body { padding: 1.5rem; display: flex; flex-direction: column; gap: 1.25rem; }

.form-row { display: flex; gap: 1rem; align-items: flex-end; }
.form-group label { display: block; margin-bottom: 0.4rem; color: var(--text-main); font-size: 0.85rem; font-weight: 500; }
.coord-select, .coord-input { background: var(--bg-layout); border: 1px solid var(--border-color); color: var(--text-main); padding: 0.6rem 1rem; border-radius: 6px; font-family: inherit; font-size: 0.9rem; width: 100%; box-sizing: border-box;}
.coord-select:focus, .coord-input:focus { outline: none; border-color: #F59E0B; }
.w-full { width: 100%; } .w-half { width: 48%; }
.textarea { resize: vertical; min-height: 80px; }

/* Upload sections */
.upload-section { display: flex; flex-direction: column; gap: 0.5rem; }
.upload-label { font-size: 0.85rem; font-weight: 500; color: var(--text-main); }
.upload-hint { color: var(--text-secondary); font-weight: 400; font-size: 0.8rem; }
.file-upload-zone { display: flex; gap: 1rem; }
.file-btn { background: rgba(59, 130, 246, 0.1); color: #60A5FA; padding: 0.6rem 1rem; border-radius: 6px; border: 1px dashed rgba(59, 130, 246, 0.4); cursor: pointer; font-size: 0.85rem; display: flex; align-items: center; gap: 0.5rem; transition: all 0.2s; }
.file-btn:hover { background: rgba(59, 130, 246, 0.2); }
.pdf-btn { background: rgba(239, 68, 68, 0.1); color: #F87171; border-color: rgba(239, 68, 68, 0.4); }
.pdf-btn:hover { background: rgba(239, 68, 68, 0.2); }
.files-preview { display: flex; flex-wrap: wrap; gap: 0.5rem; padding: 0.5rem; background: var(--bg-layout); border-radius: 6px; }
.file-tag { background: rgba(59, 130, 246, 0.1); color: var(--text-main); padding: 0.3rem 0.6rem; border-radius: 4px; font-size: 0.75rem; display: flex; align-items: center; gap: 0.4rem; }
.pdf-tag { background: rgba(239, 68, 68, 0.1); color: #F87171; }
.remove-file { background: none; border: none; cursor: pointer; color: #9CA3AF; font-size: 1rem; line-height: 1; padding: 0 0 0 0.3rem; }
.remove-file:hover { color: #F87171; }
.modal-footer { padding: 1.5rem; border-top: 1px solid var(--border-color); display: flex; justify-content: flex-end; gap: 1rem; position: sticky; bottom: 0; background: var(--bg-card); z-index: 10; }

/* Gallery */
.section-title { margin: 0; font-size: 0.9rem; font-weight: 600; color: var(--text-secondary); display: flex; align-items: center; gap: 0.5rem; }
.gallery-section { display: flex; flex-direction: column; gap: 0.75rem; }
.gallery-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 0.5rem; }
.gallery-img { width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 6px; cursor: pointer; transition: transform 0.15s, opacity 0.15s; }
.gallery-img:hover { transform: scale(1.03); opacity: 0.9; }
.details-image img { width: 100%; border-radius: 8px; object-fit: contain; max-height: 400px; background: var(--bg-layout); }

/* PDF attachment */
.pdf-section { display: flex; flex-direction: column; gap: 0.75rem; }
.pdf-link { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.2); border-radius: 8px; text-decoration: none; color: var(--text-main); transition: background 0.2s; }
.pdf-link:hover { background: rgba(239, 68, 68, 0.15); }
.pdf-link .fa-file-pdf { color: #F87171; font-size: 1.4rem; flex-shrink: 0; }
.pdf-link span { flex: 1; font-weight: 500; font-size: 0.95rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pdf-link small { color: var(--text-secondary); font-size: 0.75rem; flex-shrink: 0; }
.pdf-open-icon { color: var(--text-secondary); font-size: 0.75rem; flex-shrink: 0; }

/* Lightbox */
.lightbox-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.9); display: flex; align-items: center; justify-content: center; z-index: 99999; }
.lightbox-img { max-width: 90vw; max-height: 90vh; object-fit: contain; border-radius: 8px; }
.lightbox-close { position: absolute; top: 1.5rem; right: 1.5rem; background: rgba(255,255,255,0.15); border: none; color: white; width: 40px; height: 40px; border-radius: 50%; font-size: 1.1rem; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.lightbox-close:hover { background: rgba(255,255,255,0.3); }
</style>
