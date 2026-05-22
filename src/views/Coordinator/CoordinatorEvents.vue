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
      <div class="list-item glass-panel" v-for="evento in filteredEventos" :key="evento.id" @click="openDetails(evento)">
        
        <div class="item-image">
          <img v-if="evento.imagen_portada" :src="getImageUrl(evento.imagen_portada)" alt="Portada" />
          <div v-else class="placeholder-icon"><i class="fas fa-calendar-alt"></i></div>
        </div>

        <div class="item-content">
          <div class="item-header">
            <h3 class="item-title">{{ evento.titulo }}</h3>
            <span class="badge" :class="evento.categoria">{{ evento.categoria }}</span>
          </div>
          <div class="item-meta">
            <span><i class="fas fa-clock"></i> {{ formatDateTime(evento.fecha_inicio || evento.fecha) }}</span>
            <span v-if="evento.lugar || evento.ubicacion"><i class="fas fa-map-marker-alt"></i> {{ evento.lugar || evento.ubicacion }}</span>
          </div>
          <p class="item-desc">{{ evento.descripcion }}</p>
        </div>

        <div class="item-actions">
          <button class="btn-icon text-red" title="Eliminar" @click.stop="handleDelete(evento.id)">
            <i class="fas fa-trash-alt"></i>
          </button>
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
              {{ saving ? 'Publicando...' : 'Publicar Evento' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Detalles -->
    <div class="modal-overlay" v-if="showDetailsModal" @click.self="closeDetails">
      <div class="modal-content glass-panel details-modal">
        <div class="modal-header">
          <h2>{{ selectedEvent?.titulo }}</h2>
          <button class="btn-close" @click="closeDetails"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
          <div class="details-meta-pills">
            <span class="badge" :class="selectedEvent?.categoria">{{ selectedEvent?.categoria }}</span>
            <span class="info-pill"><i class="fas fa-clock"></i> {{ formatDateTime(selectedEvent?.fecha_inicio || selectedEvent?.fecha) }}</span>
            <span class="info-pill" v-if="selectedEvent?.lugar || selectedEvent?.ubicacion"><i class="fas fa-map-marker-alt"></i> {{ selectedEvent?.lugar || selectedEvent?.ubicacion }}</span>
          </div>
          
          <p class="details-desc">{{ selectedEvent?.descripcion }}</p>

          <div v-if="selectedEvent?.imagen_portada" class="details-image">
            <img :src="getImageUrl(selectedEvent.imagen_portada)" alt="Imagen del evento" />
          </div>
        </div>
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
      showDetailsModal: false,
      selectedEvent: null,
      filterCategory: '',
      filterStatus: '',
      searchQuery: '',
      form: {
        titulo: '',
        fecha: '',
        categoria: 'académico',
        ubicacion: '',
        descripcion: '',
        imagenes: []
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
        this.eventos = res.data ? res.data : (Array.isArray(res) ? res : [])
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
    formatDateTime(dateStr) {
      if(!dateStr) return 'Por definir'
      return new Intl.DateTimeFormat('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(dateStr))
    },
    openCreateModal() {
      this.form = { titulo: '', fecha: '', categoria: 'académico', ubicacion: '', descripcion: '', imagenes: [] }
      this.showModal = true
    },
    closeModal() {
      this.showModal = false
    },
    openDetails(evento) {
      this.selectedEvent = evento;
      this.showDetailsModal = true;
    },
    closeDetails() {
      this.showDetailsModal = false;
      this.selectedEvent = null;
    },
    handleFileUpload(e) {
      const files = Array.from(e.target.files)
      if (this.form.imagenes.length + files.length > 20) {
        alert('Máximo 20 imágenes permitidas.')
        return
      }
      this.form.imagenes = [...this.form.imagenes, ...files]
    },
    async submitEvento() {
      this.saving = true
      try {
        const fd = new FormData()
        fd.append('titulo', this.form.titulo)
        fd.append('descripcion', this.form.descripcion)
        if (this.form.ubicacion) fd.append('lugar', this.form.ubicacion)
        fd.append('fecha_inicio', this.form.fecha)
        
        // Remove accent for backend validation
        let cat = this.form.categoria
        if (cat === 'académico') cat = 'academico'
        fd.append('categoria', cat)
        
        if (this.form.imagenes && this.form.imagenes.length) {
          this.form.imagenes.forEach(file => fd.append('imagenes[]', file))
        }
        
        await createEvento(fd)
        this.closeModal()
        await this.fetchEventos()
        
      } catch (e) {
        console.error(e)
        // Extract validation errors from backend
        let errorMsg = 'Error al crear evento';
        if (e.response && e.response.data && e.response.data.errors) {
            const errors = e.response.data.errors;
            const firstError = Object.values(errors)[0];
            if (firstError && firstError.length) errorMsg = firstError[0];
        } else if (e.response && e.response.data && e.response.data.message) {
            errorMsg = e.response.data.message;
        }
        alert(errorMsg)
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

.events-list { display: flex; flex-direction: column; gap: 1rem; }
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

.item-meta { display: flex; gap: 1rem; color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 0.5rem; }

.item-desc { 
  font-size: 0.95rem; 
  color: var(--text-secondary); 
  margin: 0; 
  display: -webkit-box;
  -webkit-line-clamp: 2;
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
.badge.académico, .badge.academico { background: var(--badge-academic-bg, rgba(16, 185, 129, 0.1)); color: var(--badge-academic-text, #10B981); }
.badge.cultural { background: var(--badge-cultural-bg, rgba(139, 92, 246, 0.1)); color: var(--badge-cultural-text, #8B5CF6); }
.badge.deportivo { background: var(--badge-sports-bg, rgba(59, 130, 246, 0.1)); color: var(--badge-sports-text, #3B82F6); }
.badge.social { background: var(--badge-social-bg, rgba(245, 158, 11, 0.1)); color: var(--badge-social-text, #F59E0B); }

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
.coord-select:focus, .coord-input:focus { outline: none; border-color: #F59E0B; }
.w-full { width: 100%; } .w-half { width: 48%; }
.textarea { resize: vertical; min-height: 80px; }

.file-upload-zone { display: flex; gap: 1rem; margin-top: 0.5rem; }
.file-btn { background: rgba(59, 130, 246, 0.1); color: #60A5FA; padding: 0.6rem 1rem; border-radius: 6px; border: 1px dashed rgba(59, 130, 246, 0.4); cursor: pointer; font-size: 0.85rem; display: flex; align-items: center; gap: 0.5rem; transition: all 0.2s; }

.files-preview { display: flex; flex-wrap: wrap; gap: 0.5rem; padding: 0.5rem; background: var(--bg-layout); border-radius: 6px; }
.file-tag { background: var(--hover-bg); color: var(--text-main); padding: 0.3rem 0.6rem; border-radius: 4px; font-size: 0.75rem; display: flex; align-items: center; gap: 0.4rem; }

.modal-footer { padding: 1.5rem; border-top: 1px solid var(--border-color); display: flex; justify-content: flex-end; gap: 1rem; position: sticky; bottom: 0; background: var(--bg-card); z-index: 10; }

/* Details Modal Styles */
.details-modal .modal-body { gap: 1.5rem; }
.details-meta-pills { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.info-pill { background: var(--bg-layout); color: var(--text-secondary); padding: 0.2rem 0.6rem; border-radius: 4px; font-size: 0.75rem; display: flex; align-items: center; gap: 0.3rem; }
.details-desc { color: var(--text-main); line-height: 1.6; white-space: pre-wrap; font-size: 1rem; margin: 0; }
.details-image img { width: 100%; border-radius: 8px; object-fit: contain; max-height: 400px; background: var(--bg-layout); }
</style>
