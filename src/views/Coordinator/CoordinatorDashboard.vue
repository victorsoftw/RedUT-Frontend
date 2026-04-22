<template>
  <div class="coordinator-dashboard fade-in">
    <header class="dashboard-header">
      <div>
        <h1 class="page-title">Bienvenido, {{ userName }}</h1>
        <p class="page-subtitle">Aquí está el resumen de impacto de tus publicaciones hoy.</p>
      </div>
    </header>

    <!-- Kpis / Resumen Numérico -->
    <section class="kpi-grid">
      <div class="kpi-card glass-panel" v-for="(kpi, index) in kpis" :key="index">
        <div class="kpi-icon" :style="{ backgroundColor: kpi.colorBg, color: kpi.color }">
          <i :class="kpi.icon"></i>
        </div>
        <div class="kpi-info">
          <h3>{{ kpi.value }}</h3>
          <p>{{ kpi.label }}</p>
        </div>
      </div>
    </section>

    <div class="dashboard-content">
      <!-- Sección Gráfica Simulada -->
      <div class="glass-panel chart-panel">
        <div class="panel-header">
          <h3>Actividad Reciente</h3>
          <button class="btn-icon"><i class="fas fa-ellipsis-v"></i></button>
        </div>
        <div class="chart-placeholder">
          <!-- Placeholder de gráfico de barras estético -->
          <div class="bar-container" v-for="i in 7" :key="i">
            <div class="bar-fill" :style="{ height: Math.random() * 80 + 20 + '%' }"></div>
            <span class="bar-label">Día {{ i }}</span>
          </div>
        </div>
      </div>

      <!-- Resumen de Eventos Populares -->
      <div class="glass-panel popular-panel">
        <div class="panel-header">
          <h3>Eventos Top</h3>
          <router-link to="/coordinador/eventos" class="link-action">Ver todos</router-link>
        </div>
        <ul class="popular-list">
          <li class="popular-item" v-for="i in 3" :key="i">
            <div class="popular-img-box">
              <i class="fas fa-calendar-star"></i>
            </div>
            <div class="popular-details">
              <h4>Conferencia Tecnológica {{ i }}</h4>
              <p>Publicado hace {{ i }} días</p>
            </div>
            <div class="popular-stats">
              <span class="stat-badge"><i class="fas fa-eye"></i> {{ 120 * i }}</span>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
import { getDashboardStats } from '@/services/coordinator'

export default {
  name: 'CoordinatorDashboard',
  data() {
    return {
      stats: null,
      userName: 'Coordinador',
      loading: true
    }
  },
  computed: {
    kpis() {
      if (!this.stats) return []
      return [
        { label: 'Total Eventos', value: this.stats.total_eventos, icon: 'fas fa-calendar-alt', color: '#10B981', colorBg: 'rgba(16, 185, 129, 0.15)' },
        { label: 'Total Noticias', value: this.stats.total_noticias, icon: 'fas fa-bullhorn', color: '#3B82F6', colorBg: 'rgba(59, 130, 246, 0.15)' },
        { label: 'Vistas Totales', value: this.stats.vistas_eventos + this.stats.vistas_noticias, icon: 'fas fa-eye', color: '#F59E0B', colorBg: 'rgba(245, 158, 11, 0.15)' },
        { label: 'Interacciones', value: this.stats.interacciones_eventos + this.stats.interacciones_noticias, icon: 'fas fa-heart', color: '#EF4444', colorBg: 'rgba(239, 68, 68, 0.15)' },
      ]
    }
  },
  async created() {
    try {
      const userStr = localStorage.getItem('user')
      if (userStr) {
        this.userName = JSON.parse(userStr).nombre.split(' ')[0]
      }
      this.stats = await getDashboardStats()
    } catch (e) {
      console.error(e)
    } finally {
      this.loading = false
    }
  }
}
</script>

<style scoped>
.coordinator-dashboard {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.fade-in {
  animation: fadeIn 0.4s ease-out forwards;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: #F9FAFB;
  margin: 0 0 0.25rem 0;
  letter-spacing: -0.5px;
}

.page-subtitle {
  color: #9CA3AF;
  font-size: 0.95rem;
  margin: 0;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.5rem;
}

.glass-panel {
  background: rgba(31, 41, 55, 0.7);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  padding: 1.5rem;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.glass-panel:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
}

.kpi-card {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}

.kpi-icon {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.kpi-info h3 {
  font-size: 1.75rem;
  font-weight: 800;
  color: #F9FAFB;
  margin: 0;
  line-height: 1;
}

.kpi-info p {
  font-size: 0.85rem;
  color: #9CA3AF;
  margin: 0.25rem 0 0 0;
  font-weight: 500;
}

.dashboard-content {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1.5rem;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.panel-header h3 {
  font-size: 1.15rem;
  font-weight: 600;
  color: #F9FAFB;
  margin: 0;
}

.link-action {
  color: #F59E0B;
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 600;
}

.link-action:hover {
  text-decoration: underline;
}

.btn-icon {
  background: none;
  border: none;
  color: #9CA3AF;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 50%;
  transition: background-color 0.2s;
}

.btn-icon:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

/* Gráfico Simulado CSS */
.chart-placeholder {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  height: 200px;
  padding-top: 1rem;
  border-bottom: 1px solid rgba(255,255,255,0.05);
}

.bar-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  height: 100%;
  gap: 0.5rem;
  flex: 1;
}

.bar-fill {
  width: 24px;
  background: linear-gradient(to top, #F59E0B, #FBBF24);
  border-radius: 4px 4px 0 0;
  transition: height 1s ease-out;
}

.bar-label {
  font-size: 0.7rem;
  color: #9CA3AF;
}

/* Lista Popular */
.popular-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.popular-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(255,255,255,0.05);
}

.popular-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.popular-img-box {
  width: 40px;
  height: 40px;
  background-color: rgba(59, 130, 246, 0.15);
  color: #3B82F6;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
}

.popular-details h4 {
  font-size: 0.9rem;
  color: #F9FAFB;
  margin: 0 0 0.2rem 0;
  font-weight: 600;
}

.popular-details p {
  font-size: 0.75rem;
  color: #9CA3AF;
  margin: 0;
}

.popular-stats {
  margin-left: auto;
}

.stat-badge {
  background: rgba(255,255,255,0.05);
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #F9FAFB;
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.stat-badge i {
  color: #F59E0B;
}

@media (max-width: 768px) {
  .dashboard-content {
    grid-template-columns: 1fr;
  }
}
</style>
