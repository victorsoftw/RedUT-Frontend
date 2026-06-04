<template>
  <div class="users-view">
    <div class="view-header">
      <h1>Gestión de Usuarios</h1>
      <p>Administra todos los usuarios de la plataforma</p>
    </div>

    <!-- Filtros y Búsqueda -->
    <div class="filters-section">
      <div class="search-box">
        <input
          v-model="filters.search"
          type="text"
          placeholder="Buscar por nombre, email, username..."
          @input="handleSearch"
        />
        <span class="search-icon">🔍</span>
      </div>

      <div class="filter-controls">
        <select v-model="filters.estado" @change="loadUsers">
          <option value="">Todos los estados</option>
          <option value="activo">Activo</option>
          <option value="inactivo">Inactivo</option>
          <option value="egresado">Egresado</option>
          <option value="baja">Baja</option>
        </select>

        <select v-model="filters.rol_id" @change="loadUsers">
          <option value="">Todos los roles</option>
          <option v-for="role in roles" :key="role.id" :value="role.id">
            {{ role.nombre }}
          </option>
        </select>

        <button @click="showFilters = !showFilters" class="btn-filter">
          {{ showFilters ? 'Ocultar' : 'Más' }} Filtros
        </button>

        <button @click="exportUsers" class="btn-export">
          📊 Exportar
        </button>
      </div>

      <!-- Filtros Avanzados -->
      <div v-if="showFilters" class="advanced-filters">
        <div class="filter-row">
          <div class="filter-group">
            <label>Fecha desde:</label>
            <input type="date" v-model="filters.date_from" @change="loadUsers" />
          </div>
          <div class="filter-group">
            <label>Fecha hasta:</label>
            <input type="date" v-model="filters.date_to" @change="loadUsers" />
          </div>
          <div class="filter-group">
            <label>Email verificado:</label>
            <select v-model="filters.email_verified" @change="loadUsers">
              <option value="">Todos</option>
              <option value="true">Verificado</option>
              <option value="false">No verificado</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Estadísticas de Filtros -->
    <div v-if="usersStats" class="filter-stats">
      <div class="stat-badge">
        <span class="stat-label">Total:</span>
        <span class="stat-value">{{ usersStats.total }}</span>
      </div>
      <div class="stat-badge">
        <span class="stat-label">Activos:</span>
        <span class="stat-value">{{ usersStats.active }}</span>
      </div>
      <div class="stat-badge">
        <span class="stat-label">Inactivos:</span>
        <span class="stat-value">{{ usersStats.inactive }}</span>
      </div>
      <div class="stat-badge">
        <span class="stat-label">Verificados:</span>
        <span class="stat-value">{{ usersStats.verified }}</span>
      </div>
    </div>

    <!-- Tabla de Usuarios -->
    <div class="table-container">
      <table class="users-table">
        <thead>
          <tr>
            <th>
              <button @click="sortUsers('nombre')" class="sort-btn">
                Usuario
                <span v-if="sortField === 'nombre'" class="sort-indicator">
                  {{ sortOrder === 'asc' ? '↑' : '↓' }}
                </span>
              </button>
            </th>
            <th>Email</th>
            <th>Rol</th>
            <th>Estado</th>
            <th>Carrera</th>
            <th>Registro</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in users.data" :key="user.id" class="user-row">
            <td class="user-info">
              <div class="user-avatar">
                <img v-if="user.foto" :src="user.foto" :alt="user.nombre" />
                <span v-else>{{ getUserInitials(user) }}</span>
              </div>
              <div class="user-details">
                <div class="user-name">{{ user.nombre }} {{ user.apellidos }}</div>
                <div class="user-username">@{{ user.username }}</div>
              </div>
            </td>
            <td>
              <div class="email-cell">
                {{ user.email }}
                <span v-if="user.email_verified_at" class="verified-badge" title="Email verificado">✓</span>
              </div>
            </td>
            <td>
              <span class="role-badge" :class="`role-${user.rol_id}`">
                {{ user.rol?.nombre }}
              </span>
            </td>
            <td>
              <span class="status-badge" :class="user.estado">
                {{ user.estado }}
              </span>
            </td>
            <td>{{ user.carrera?.nombre || 'N/A' }}</td>
            <td>{{ formatDate(user.created_at) }}</td>
            <td>
              <div class="action-buttons">
                <button @click="viewUser(user.id)" class="btn-action view" title="Ver">
                  👁️
                </button>
                <button @click="editUser(user.id)" class="btn-action edit" title="Editar">
                  ✏️
                </button>
                <button 
                  @click="toggleUserStatus(user)" 
                  class="btn-action status" 
                  :title="user.estado === 'activo' ? 'Desactivar' : 'Activar'"
                >
                  {{ user.estado === 'activo' ? '⏸️' : '▶️' }}
                </button>
                <button 
                  v-if="![1, 2].includes(user.rol_id)"
                  @click="confirmDelete(user)" 
                  class="btn-action delete" 
                  title="Eliminar"
                >
                  🗑️
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Loading State -->
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>Cargando usuarios...</p>
      </div>

      <!-- Empty State -->
      <div v-else-if="users.data && users.data.length === 0" class="empty-state">
        <div class="empty-icon">👥</div>
        <h3>No se encontraron usuarios</h3>
        <p>Intenta ajustar los filtros de búsqueda</p>
      </div>
    </div>

    <!-- Paginación -->
    <div v-if="users.data && users.data.length > 0" class="pagination">
      <button 
        :disabled="!users.prev_page_url" 
        @click="changePage(users.current_page - 1)"
        class="pagination-btn"
      >
        ← Anterior
      </button>
      
      <span class="pagination-info">
        Página {{ users.current_page }} de {{ users.last_page }}
      </span>
      
      <button 
        :disabled="!users.next_page_url" 
        @click="changePage(users.current_page + 1)"
        class="pagination-btn"
      >
        Siguiente →
      </button>
    </div>

    <!-- Modal de Confirmación -->
    <ModalConfirm
      v-if="showDeleteModal"
      :title="`Eliminar usuario`"
      :message="`¿Estás seguro de que quieres eliminar al usuario ${userToDelete?.nombre}?`"
      confirm-text="Eliminar"
      cancel-text="Cancelar"
      type="danger"
      @confirm="deleteUser"
      @cancel="showDeleteModal = false"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { adminUsersService } from '@/services/admin';
import ModalConfirm from '@/components/admin/ModalConfirm.vue';

const router = useRouter();

// Estados reactivos
const users = ref({});
const usersStats = ref(null);
const loading = ref(false);
const showFilters = ref(false);
const showDeleteModal = ref(false);
const userToDelete = ref(null);
const roles = ref([]);

// Filtros y ordenamiento
const filters = reactive({
  search: '',
  estado: '',
  rol_id: '',
  date_from: '',
  date_to: '',
  email_verified: ''
});

const sortField = ref('created_at');
const sortOrder = ref('desc');

// Cargar usuarios
const loadUsers = async (page = 1) => {
  loading.value = true;
  try {
    const params = {
      page,
      per_page: 15,
      sort_field: sortField.value,
      sort_order: sortOrder.value,
      ...filters
    };

    // Eliminar filtros vacíos
    Object.keys(params).forEach(key => {
      if (params[key] === '' || params[key] === null) {
        delete params[key];
      }
    });

    const response = await adminUsersService.getUsers(params);
    users.value = response.data.data;
    usersStats.value = response.data.stats;
  } catch (error) {
    console.error('Error loading users:', error);
  } finally {
    loading.value = false;
  }
};

// Búsqueda con debounce
let searchTimeout;
const handleSearch = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    loadUsers();
  }, 500);
};

// Ordenamiento
const sortUsers = (field) => {
  if (sortField.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortField.value = field;
    sortOrder.value = 'asc';
  }
  loadUsers();
};

// Cambiar página
const changePage = (page) => {
  loadUsers(page);
};

// Acciones de usuario
const viewUser = (id) => {
  router.push(`/admin/users/${id}/edit`);
};

const editUser = (id) => {
  router.push(`/admin/users/${id}/edit`);
};

const toggleUserStatus = async (user) => {
  try {
    await adminUsersService.toggleStatus(user.id);
    await loadUsers(users.value.current_page);
  } catch (error) {
    console.error('Error toggling user status:', error);
  }
};

const confirmDelete = (user) => {
  userToDelete.value = user;
  showDeleteModal.value = true;
};

const deleteUser = async () => {
  if (!userToDelete.value) return;
  
  try {
    await adminUsersService.deleteUser(userToDelete.value.id);
    showDeleteModal.value = false;
    userToDelete.value = null;
    await loadUsers(users.value.current_page);
  } catch (error) {
    console.error('Error deleting user:', error);
  }
};

const exportUsers = () => {
  // Implementar exportación a CSV/Excel
  alert('Funcionalidad de exportación próximamente');
};

// Utilidades
const getUserInitials = (user) => {
  return user.nombre
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase();
};

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('es-MX');
};

// Cargar datos iniciales
onMounted(() => {
  loadUsers();
  // En una implementación real, cargarías los roles desde una API
  roles.value = [
    { id: 1, nombre: 'Super Admin' },
    { id: 2, nombre: 'Admin' },
    { id: 3, nombre: 'Moderador' },
    { id: 4, nombre: 'Estudiante' }
  ];
});
</script>

<style scoped>
.users-view {
  max-width: 1400px;
  margin: 0 auto;
}

.view-header {
  margin-bottom: 2rem;
}

.view-header h1 {
  font-size: 2rem;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 0.5rem;
}

.view-header p {
  color: #64748b;
  font-size: 1.1rem;
}

.filters-section {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
  margin-bottom: 1.5rem;
}

.search-box {
  position: relative;
  margin-bottom: 1rem;
}

.search-box input {
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 1rem;
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: #6b7280;
}

.filter-controls {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
}

.filter-controls select,
.filter-controls button {
  padding: 0.5rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: white;
  cursor: pointer;
}

.btn-filter,
.btn-export {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  font-weight: 500;
}

.advanced-filters {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e2e8f0;
}

.filter-row {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-group label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
}

.filter-group input,
.filter-group select {
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 0.875rem;
}

.filter-stats {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.stat-badge {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  font-size: 0.875rem;
}

.stat-label {
  color: #64748b;
}

.stat-value {
  font-weight: 600;
  color: #0f172a;
}

.table-container {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
  overflow: hidden;
}

.users-table {
  width: 100%;
  border-collapse: collapse;
}

.users-table th {
  background: #f8fafc;
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: #374151;
  border-bottom: 1px solid #e2e8f0;
}

.users-table td {
  padding: 1rem;
  border-bottom: 1px solid #f1f5f9;
}

.user-row:hover {
  background: #f8fafc;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #03837b;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 0.875rem;
  overflow: hidden;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-details {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-weight: 500;
  color: #0f172a;
}

.user-username {
  font-size: 0.875rem;
  color: #64748b;
}

.email-cell {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.verified-badge {
  color: #10b981;
  font-weight: 600;
}

.role-badge,
.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: capitalize;
}

.role-1 { background: #fef3c7; color: #92400e; }
.role-2 { background: #dbeafe; color: #1e40af; }
.role-3 { background: #f3e8ff; color: #6b21a8; }
.role-4 { background: #dcfce7; color: #166534; }

.status-badge.activo { background: #dcfce7; color: #166534; }
.status-badge.inactivo { background: #fef3c7; color: #92400e; }
.status-badge.egresado { background: #dbeafe; color: #1e40af; }
.status-badge.baja { background: #fecaca; color: #dc2626; }

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.btn-action {
  padding: 0.5rem;
  border: none;
  border-radius: 6px;
  background: none;
  cursor: pointer;
  transition: background-color 0.3s;
  font-size: 1rem;
}

.btn-action:hover {
  background: #f1f5f9;
}

.btn-action.delete:hover {
  background: #fef2f2;
}

.sort-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-weight: 600;
  color: #374151;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.sort-indicator {
  font-size: 0.875rem;
}

.loading-state,
.empty-state {
  padding: 3rem;
  text-align: center;
  color: #64748b;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f1f5f9;
  border-top: 3px solid #03837b;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.empty-state h3 {
  color: #374151;
  margin-bottom: 0.5rem;
}

.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 2rem;
  padding: 1rem;
  background: white;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.pagination-btn {
  padding: 0.5rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: white;
  cursor: pointer;
  transition: all 0.3s;
}

.pagination-btn:hover:not(:disabled) {
  background: #f8fafc;
  border-color: #03837b;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-info {
  font-weight: 500;
  color: #374151;
}

@media (max-width: 768px) {
  .filters-section {
    padding: 1rem;
  }
  
  .filter-controls {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-row {
    flex-direction: column;
  }
  
  .users-table {
    font-size: 0.875rem;
  }
  
  .users-table th,
  .users-table td {
    padding: 0.5rem;
  }
  
  .action-buttons {
    flex-direction: column;
  }
}
</style>


