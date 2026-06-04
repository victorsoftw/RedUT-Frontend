<!-- frontend/src/views/admin/DashboardView.vue -->
<template>
  <div class="admin-dashboard">
    <div class="dashboard-header">
      <h1>Dashboard de Administración</h1>
      <p class="subtitle">Resumen general de la plataforma RedUT</p>
    </div>

    <!-- Filtro de período -->
    <div class="period-selector">
      <label>Período:</label>
      <select v-model="selectedPeriod" @change="loadStats">
        <option value="7">Últimos 7 días</option>
        <option value="30">Últimos 30 días</option>
        <option value="90">Últimos 90 días</option>
      </select>
    </div>

    <!-- Cards de estadísticas -->
    <div class="stats-grid" v-if="!loading && stats">
      <div class="stat-card">
        <div class="stat-icon users">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        </div>
        <div class="stat-content">
          <h3>{{ stats.total_users || 0 }}</h3>
          <p>Total de Usuarios</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon active">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div class="stat-content">
          <h3>{{ stats.active_users || 0 }}</h3>
          <p>Usuarios Activos</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon posts">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
          </svg>
        </div>
        <div class="stat-content">
          <h3>{{ stats.total_posts || 0 }}</h3>
          <p>Publicaciones</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon comments">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
          </svg>
        </div>
        <div class="stat-content">
          <h3>{{ stats.total_comments || 0 }}</h3>
          <p>Comentarios</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon reports">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <div class="stat-content">
          <h3>{{ stats.pending_reports || 0 }}</h3>
          <p>Reportes Pendientes</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon new">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
        </div>
        <div class="stat-content">
          <h3>{{ stats.new_users_today || 0 }}</h3>
          <p>Nuevos Hoy</p>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-else-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Cargando estadísticas...</p>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="error-state">
      <p>{{ error }}</p>
      <button @click="loadStats" class="btn-retry">Reintentar</button>
    </div>

    <!-- Gráficas y datos adicionales -->
    <div class="charts-section" v-if="!loading && charts">
      
      <!-- Crecimiento de usuarios -->
      <div class="chart-card" v-if="charts.user_growth && charts.user_growth.length">
        <h2>Crecimiento de Usuarios</h2>
        <div class="bar-chart">
          <div 
            v-for="(item, index) in charts.user_growth" 
            :key="index"
            class="bar"
            :style="{ height: getBarHeight(item.count, charts.user_growth) + '%' }"
            :title="`${item.date}: ${item.count} usuarios`"
          >
            <span class="bar-value">{{ item.count }}</span>
            <span class="bar-label">{{ formatDate(item.date) }}</span>
          </div>
        </div>
      </div>

      <!-- Usuarios por rol -->
      <div class="chart-card" v-if="charts.users_by_role && charts.users_by_role.length">
        <h2>Usuarios por Rol</h2>
        <div class="list-items">
          <div v-for="item in charts.users_by_role" :key="item.rol" class="list-item">
            <span class="item-label">{{ item.rol }}</span>
            <span class="item-value">{{ item.count }}</span>
          </div>
        </div>
      </div>

      <!-- Top carreras -->
      <div class="chart-card" v-if="topLists && topLists.top_careers">
        <h2>Carreras con más Estudiantes</h2>
        <div class="list-items">
          <div v-for="(item, index) in topLists.top_careers.slice(0, 5)" :key="index" class="list-item">
            <span class="item-label">{{ item.carrera }}</span>
            <span class="item-value">{{ item.count }}</span>
          </div>
        </div>
      </div>

      <!-- Usuarios por estado -->
      <div class="chart-card" v-if="charts.users_by_status">
        <h2>Usuarios por Estado</h2>
        <div class="status-list">
          <div v-for="(count, status) in charts.users_by_status" :key="status" class="status-item">
            <span class="status-badge" :class="status">{{ status }}</span>
            <span class="status-count">{{ count }} usuarios</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { adminDashboardService } from '@/services/admin/dashboard'

export default {
  name: 'AdminDashboardView',
  setup() {
    const stats = ref(null)
    const charts = ref(null)
    const topLists = ref(null)
    const loading = ref(true)
    const error = ref(null)
    const selectedPeriod = ref(30)

    const loadStats = async () => {
      loading.value = true
      error.value = null
      
      try {
        const response = await adminDashboardService.getDashboardStats(selectedPeriod.value)
        
        console.log('📊 Response completo:', response.data)
        
        // Tu backend devuelve: { success: true, data: { stats, charts, top_lists, ... } }
        if (response.data.success && response.data.data) {
          stats.value = response.data.data.stats
          charts.value = response.data.data.charts
          topLists.value = response.data.data.top_lists
          
          console.log('✅ Stats:', stats.value)
          console.log('✅ Charts:', charts.value)
          console.log('✅ TopLists:', topLists.value)
        } else {
          error.value = 'No se pudieron cargar las estadísticas'
        }
      } catch (err) {
        console.error('❌ Error cargando estadísticas:', err)
        error.value = err.response?.data?.message || 'Error al cargar estadísticas'
      } finally {
        loading.value = false
      }
    }

    const getBarHeight = (count, dataArray) => {
      if (!dataArray || dataArray.length === 0) return 0
      const max = Math.max(...dataArray.map(item => item.count))
      return max > 0 ? (count / max) * 100 : 0
    }

    const formatDate = (dateString) => {
      const date = new Date(dateString)
      return `${date.getDate()}/${date.getMonth() + 1}`
    }

    onMounted(() => {
      loadStats()
    })

    return {
      stats,
      charts,
      topLists,
      loading,
      error,
      selectedPeriod,
      loadStats,
      getBarHeight,
      formatDate
    }
  }
}
</script>

<style scoped>
.admin-dashboard {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.dashboard-header {
  margin-bottom: 2rem;
}

.dashboard-header h1 {
  color: #1e293b;
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.subtitle {
  color: #64748b;
  font-size: 1rem;
}

.period-selector {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2rem;
}

.period-selector label {
  font-weight: 600;
  color: #475569;
}

.period-selector select {
  padding: 0.5rem 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.875rem;
  cursor: pointer;
  background: white;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon svg {
  width: 30px;
  height: 30px;
  color: white;
}

.stat-icon.users { background: #3b82f6; }
.stat-icon.active { background: #10b981; }
.stat-icon.posts { background: #f59e0b; }
.stat-icon.comments { background: #8b5cf6; }
.stat-icon.reports { background: #ef4444; }
.stat-icon.new { background: #14b8a6; }

.stat-content {
  flex: 1;
}

.stat-content h3 {
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.25rem;
}

.stat-content p {
  color: #64748b;
  font-size: 0.875rem;
}

.loading, .error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem;
  gap: 1rem;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e2e8f0;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.btn-retry {
  padding: 0.5rem 1.5rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

.charts-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 1.5rem;
}

.chart-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.chart-card h2 {
  font-size: 1.125rem;
  color: #1e293b;
  margin-bottom: 1.5rem;
  font-weight: 600;
}

.bar-chart {
  display: flex;
  align-items: flex-end;
  gap: 0.5rem;
  height: 200px;
  padding: 1rem 0;
}

.bar {
  flex: 1;
  background: linear-gradient(to top, #3b82f6, #60a5fa);
  border-radius: 4px 4px 0 0;
  position: relative;
  min-height: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  cursor: pointer;
  transition: all 0.2s;
}

.bar:hover {
  opacity: 0.8;
}

.bar-value {
  color: white;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.25rem;
}

.bar-label {
  position: absolute;
  bottom: -25px;
  font-size: 0.7rem;
  color: #64748b;
  white-space: nowrap;
}

.list-items {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.list-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: #f8fafc;
  border-radius: 8px;
}

.item-label {
  color: #475569;
  font-size: 0.875rem;
}

.item-value {
  color: #1e293b;
  font-weight: 700;
  font-size: 1rem;
}

.status-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.status-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: #f8fafc;
  border-radius: 8px;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: capitalize;
}

.status-badge.activo {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.inactivo {
  background: #fee2e2;
  color: #991b1b;
}

.status-badge.egresado {
  background: #e0e7ff;
  color: #3730a3;
}

.status-count {
  color: #475569;
  font-weight: 600;
}
</style>


