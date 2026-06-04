<!-- frontend/src/components/Profile/HobbiesModal.vue - CORREGIDO -->
<template>
  <div class="modal-overlay" @click="$emit('close')">
    <div class="modal-container" @click.stop>
      
      <div class="modal-header">
        <h3>Administrar Hobbies</h3>
        <button class="close-btn" @click="$emit('close')">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </div>

      <div class="modal-body">
        
        <!-- Mis hobbies actuales -->
        <div class="section">
          <h4 class="section-title">Mis Hobbies ({{ userHobbies.length }})</h4>
          
          <div v-if="userHobbies.length > 0" class="hobbies-grid">
            <div 
              v-for="hobby in userHobbies" 
              :key="hobby.id"
              class="hobby-item selected"
            >
              <span class="hobby-name">{{ hobby.nombre }}</span>
              <button 
                class="remove-btn"
                @click="handleRemoveHobby(hobby.id)"
                :disabled="removing === hobby.id"
              >
                {{ removing === hobby.id ? '...' : '✕' }}
              </button>
            </div>
          </div>
          
          <p v-else class="empty-text">No has agregado hobbies aún</p>
        </div>

        <!-- Hobbies disponibles -->
        <div class="section">
          <h4 class="section-title">Agregar Hobbies</h4>
          
          <div v-if="loading" class="loading-state">
            <div class="spinner-small"></div>
            <span>Cargando hobbies...</span>
          </div>

          <div v-else-if="availableHobbies.length > 0" class="hobbies-grid">
            <button
              v-for="hobby in availableHobbies"
              :key="hobby.id"
              class="hobby-item available"
              @click="handleAddHobby(hobby.id)"
              :disabled="adding === hobby.id"
            >
              <span class="hobby-name">{{ hobby.nombre }}</span>
              <span class="add-icon">{{ adding === hobby.id ? '...' : '+' }}</span>
            </button>
          </div>

          <p v-else class="empty-text">Ya has agregado todos los hobbies disponibles</p>
        </div>

        <!-- Error message -->
        <p v-if="error" class="error-msg">{{ error }}</p>

      </div>

      <div class="modal-footer">
        <button class="btn-primary" @click="handleClose">
          Cerrar
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getAvailableHobbies, addHobby, removeHobby } from '../../services/profile'

// Props y emits (sin import - son macros)
const props = defineProps({
  userHobbies: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['close', 'updated'])

const allHobbies = ref([])
const loading = ref(false)
const adding = ref(null)
const removing = ref(null)
const error = ref(null)

// Computed: Hobbies disponibles (no agregados aún)
const availableHobbies = computed(() => {
  const userHobbyIds = props.userHobbies.map(h => h.id)
  return allHobbies.value.filter(h => !userHobbyIds.includes(h.id))
})

// Cargar todos los hobbies disponibles
onMounted(async () => {
  loading.value = true
  try {
    // Usar la función del servicio
    allHobbies.value = await getAvailableHobbies()
  } catch (err) {
    console.error('Error al cargar hobbies:', err)
    error.value = 'No se pudieron cargar los hobbies'
  } finally {
    loading.value = false
  }
})

const handleAddHobby = async (hobbyId) => {
  error.value = null
  adding.value = hobbyId

  try {
    await addHobby(hobbyId)
    emit('updated')
  } catch (err) {
    console.error('Error al agregar hobby:', err)
    error.value = err.response?.data?.message || 'Error al agregar hobby'
  } finally {
    adding.value = null
  }
}

const handleRemoveHobby = async (hobbyId) => {
  error.value = null
  removing.value = hobbyId

  try {
    await removeHobby(hobbyId)
    emit('updated')
  } catch (err) {
    console.error('Error al eliminar hobby:', err)
    error.value = err.response?.data?.message || 'Error al eliminar hobby'
  } finally {
    removing.value = null
  }
}

const handleClose = () => {
  emit('close')
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 1rem;
}

.modal-container {
  background: var(--bg-card);
  border-radius: 12px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 12px 48px var(--shadow-color);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid var(--border-color);
  position: sticky;
  top: 0;
  background: var(--bg-card);
  z-index: 1;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.25rem;
  color: var(--text-main);
}

.close-btn {
  background: var(--bg-layout);
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s;
}

.close-btn:hover {
  background: var(--hover-bg);
}

.close-btn svg {
  width: 20px;
  height: 20px;
  color: var(--text-main);
}

.modal-body {
  padding: 1.5rem;
}

/* Sections */
.section {
  margin-bottom: 2rem;
}

.section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-main);
  margin: 0 0 1rem 0;
}

/* Hobbies grid */
.hobbies-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 0.75rem;
}

.hobby-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-size: 0.9rem;
  transition: all 0.2s;
  cursor: pointer;
}

.hobby-item.selected {
  background: var(--hover-bg);
  color: var(--primary-color);
  border: 1px solid var(--primary-color);
}

.hobby-item.available {
  background: var(--bg-layout);
  color: var(--text-main);
  border: 1px solid var(--border-color);
}

.hobby-item.available:hover:not(:disabled) {
  background: var(--border-color);
  border-color: var(--primary-color);
  transform: translateY(-2px);
}

.hobby-item:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.hobby-name {
  flex: 1;
  font-weight: 600;
}

.add-icon {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--primary-color);
}

.remove-btn {
  background: transparent;
  border: none;
  color: var(--primary-color);
  font-size: 1.2rem;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background 0.2s;
}

.remove-btn:hover:not(:disabled) {
  background: rgba(0, 180, 157, 0.1);
}

.remove-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Loading */
.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 2rem;
  color: var(--text-secondary);
}

.spinner-small {
  border: 3px solid var(--border-color);
  border-top: 3px solid var(--primary-color);
  border-radius: 50%;
  width: 24px;
  height: 24px;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-text {
  color: var(--text-secondary);
  font-size: 0.9rem;
  text-align: center;
  padding: 1.5rem;
  background: var(--bg-layout);
  border-radius: 8px;
  margin: 0;
}

.error-msg {
  color: var(--danger-color);
  font-size: 0.9rem;
  text-align: center;
  margin-top: 1rem;
  padding: 0.75rem;
  background: var(--hover-bg);
  border-radius: 6px;
  border: 1px solid var(--danger-color);
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  padding: 1rem 1.5rem;
  border-top: 1px solid var(--border-color);
  position: sticky;
  bottom: 0;
  background: var(--bg-card);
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

.btn-primary:hover {
  background: var(--hover-bg);
}

/* Scrollbar */
.modal-container::-webkit-scrollbar {
  width: 8px;
}

.modal-container::-webkit-scrollbar-track {
  background: var(--bg-layout);
}

.modal-container::-webkit-scrollbar-thumb {
  background: #bcc0c4;
  border-radius: 4px;
}

.modal-container::-webkit-scrollbar-thumb:hover {
  background: #8a8d91;
}

@media (max-width: 640px) {
  .hobbies-grid {
    grid-template-columns: 1fr;
  }
}
</style>



