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
    
    <div class="events-grid" v-else-if="filteredEventos.length > 0">
      <div class="event-card glass-panel" v-for="evento in filteredEventos" :key="evento.id">
        <div class="event-image-placeholder">
          <i class="fas fa-image"></i>
        </div>
        <div class="event-content">
          <div class="event-meta">
            <span class="badge" :class="evento.categoria">{{ evento.categoria }}</span>
            <span class="date"><i class="far fa-calendar-alt"></i> {{ evento.fecha }}</span>
          </div>
          <h3 class="event-title">{{ evento.titulo }}</h3>
          <p class="event-desc">{{ evento.descripcion }}</p>
          <div class="event-footer">
            <span class="location"><i class="fas fa-map-marker-alt"></i> {{ evento.ubicacion }}</span>
            <div class="actions">
              <button class="btn-icon text-blue" title="Editar"><i class="fas fa-edit"></i></button>
              <button class="btn-icon text-red" title="Eliminar" @click="handleDelete(evento.id)"><i class="fas fa-trash-alt"></i></button>
            </div>
          </div>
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
              <label>Fecha y Hora</label>
              <input type="datetime-local" v-model="form.fecha" class="coord-input w-full" />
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

          <div class="file-upload-zone">
            <label class="file-btn">
              <i class="fas fa-images"></i> Añadir Imágenes (Max 20)
              <input type="file" multiple accept="image/*" @change="handleFileUpload" hidden />
            </label>
            <label class="file-btn pdf-btn">
              <i class="fas fa-file-pdf"></i> Adjuntar PDF
              <input type="file" accept=".pdf" @change="handlePdfUpload" hidden />
            </label>
          </div>
          
          <div class="files-preview" v-if="form.imagenes.length > 0 || form.pdf">
            <span class="file-tag" v-for="(img, idx) in form.imagenes" :key="idx">
              <i class="fas fa-image"></i> {{ img.name }}
            </span>
            <span class="file-tag pdf-tag" v-if="form.pdf">
              <i class="fas fa-file-pdf"></i> {{ form.pdf.name }}
            </span>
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

  </div>
</template>

<script>
import { getMisEventos, createEvento, deleteEvento } from '@/services/coordinator'

export default {
  name: 'CoordinatorEvents',
  data() {
    return {
      eventos: [],
      loading: true,
      saving: false,
      showModal: false,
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
        pdf: null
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
        this.eventos = await getMisEventos()
      } catch (e) {
        console.error(e)
      } finally {
        this.loading = false
      }
    },
    openCreateModal() {
      this.form = { titulo: '', fecha: '', categoria: 'académico', ubicacion: '', descripcion: '', imagenes: [], pdf: null }
      this.showModal = true
    },
    closeModal() {
      this.showModal = false
    },
    handleFileUpload(e) {
      const files = Array.from(e.target.files)
      if (this.form.imagenes.length + files.length > 20) {
        alert('Máximo 20 imágenes permitidas.')
        return
      }
      this.form.imagenes = [...this.form.imagenes, ...files]
    },
    handlePdfUpload(e) {
      if (e.target.files.length > 0) {
        this.form.pdf = e.target.files[0]
      }
    },
    async submitEvento() {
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
        
        await createEvento(fd)
        this.closeModal()
        await this.fetchEventos()
        
      } catch (e) {
        console.error(e)
        alert('Error al crear evento')
      } finally {
        this.saving = false
      }
    },
    async handleDelete(id) {
      if (confirm('¿Estás seguro de eliminar este evento?')) {
        try {
          await deleteEvento(id)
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

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0;
}

.page-subtitle { color: var(--text-secondary); margin: 0.25rem 0 0 0; font-size: 0.9rem; }

.btn-primary {
  background-color: #F59E0B;
  color: #111827;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s ease;
}

.btn-primary:hover { background-color: #FBBF24; transform: translateY(-1px); }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }

.btn-secondary {
  background: transparent;
  color: #F9FAFB;
  border: 1px solid #374151;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

.glass-panel {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.filters-bar {
  display: flex;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.filter-group, .search-group {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--text-secondary);
}

.coord-select, .coord-input {
  background: var(--bg-layout);
  border: 1px solid var(--border-color);
  color: var(--text-main);
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-family: inherit;
  font-size: 0.9rem;
}

.coord-select:focus, .coord-input:focus {
  outline: none;
  border-color: #F59E0B;
}

.w-full { width: 100%; }
.w-half { width: 48%; }
.textarea { resize: vertical; min-height: 80px; }

.events-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.event-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: transform 0.2s ease;
}

.event-card:hover { transform: translateY(-3px); }

.event-image-placeholder {
  height: 140px;
  background: var(--hover-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.5rem;
  color: var(--text-secondary);
}

.event-content { padding: 1.25rem; display: flex; flex-direction: column; flex: 1; }

.event-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
  font-size: 0.8rem;
}

.badge {
  padding: 0.2rem 0.6rem;
  border-radius: 4px;
  font-weight: 600;
  text-transform: uppercase;
  font-size: 0.7rem;
}

.badge.académico { background: var(--badge-academic-bg); color: var(--badge-academic-text); }
.badge.cultural { background: var(--badge-cultural-bg); color: var(--badge-cultural-text); }
.badge.deportivo { background: var(--badge-sports-bg); color: var(--badge-sports-text); }
.badge.social { background: var(--badge-social-bg); color: var(--badge-social-text); }

.date { color: var(--text-secondary); }

.event-title {
  font-size: 1.1rem;
  color: var(--text-main);
  margin: 0 0 0.5rem 0;
  line-height: 1.3;
}

.event-desc {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0 0 1rem 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.event-footer {
  margin-top: auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid var(--border-color);
  padding-top: 1rem;
}

.location { font-size: 0.8rem; color: var(--text-secondary); }

.actions { display: flex; gap: 0.5rem; }
.btn-icon {
  background: var(--bg-layout);
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.text-blue { color: #60A5FA; }
.text-red { color: #F87171; }
.btn-icon:hover { background: rgba(255,255,255,0.1); }

/* Modal Styles */
.modal-overlay {
  position: fixed; top: 0; left: 0; width: 100%; height: 100vh;
  background: rgba(0,0,0,0.7); backdrop-filter: blur(4px);
  display: flex; align-items: center; justify-content: center; z-index: 100;
}

.modal-content {
  width: 100%; max-width: 600px;
  max-height: 90vh; overflow-y: auto;
  padding: 0; display: flex; flex-direction: column;
}

.modal-header {
  padding: 1.5rem; border-bottom: 1px solid var(--border-color);
  display: flex; justify-content: space-between; align-items: center;
}

.modal-header h2 { margin: 0; color: var(--text-main); font-size: 1.25rem; }
.btn-close { background: none; border: none; color: var(--text-secondary); font-size: 1.25rem; cursor: pointer; }

.modal-body { padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem; }
.form-row { display: flex; gap: 1rem; justify-content: space-between; }
.form-group label { display: block; margin-bottom: 0.4rem; color: var(--text-main); font-size: 0.85rem; font-weight: 500; }

.file-upload-zone { display: flex; gap: 1rem; margin-top: 0.5rem; }
.file-btn {
  background: rgba(59, 130, 246, 0.1); color: #60A5FA;
  padding: 0.6rem 1rem; border-radius: 6px; border: 1px dashed rgba(59, 130, 246, 0.4);
  cursor: pointer; font-size: 0.85rem; display: flex; align-items: center; gap: 0.5rem;
  transition: all 0.2s;
}
.file-btn:hover { background: rgba(59, 130, 246, 0.2); }
.pdf-btn { background: rgba(239, 68, 68, 0.1); color: #F87171; border-color: rgba(239, 68, 68, 0.4); }
.pdf-btn:hover { background: rgba(239, 68, 68, 0.2); }

.files-preview { display: flex; flex-wrap: wrap; gap: 0.5rem; padding: 0.5rem; background: var(--bg-layout); border-radius: 6px; }
.file-tag { background: var(--hover-bg); color: var(--text-main); padding: 0.3rem 0.6rem; border-radius: 4px; font-size: 0.75rem; display: flex; align-items: center; gap: 0.4rem; }
.pdf-tag { background: rgba(239, 68, 68, 0.1); color: #EF4444; }

.modal-footer {
  padding: 1.5rem; border-top: 1px solid var(--border-color);
  display: flex; justify-content: flex-end; gap: 1rem;
}
</style>
