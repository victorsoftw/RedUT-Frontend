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
          <component :is="kpi.icon" class="w-6 h-6" />
        </div>
        <div class="kpi-info">
          <h3>{{ kpi.value }}</h3>
          <p>{{ kpi.label }}</p>
        </div>
      </div>
    </section>

    <div class="dashboard-content">
      <!-- Actividad Reciente -->
      <div class="glass-panel activity-panel">
        <div class="panel-header">
          <h3>Actividad Reciente</h3>
        </div>
        <div class="activity-list" v-if="stats && stats.actividad_reciente && stats.actividad_reciente.length">
          <div class="activity-item" v-for="(item, index) in stats.actividad_reciente" :key="index">
            <div class="activity-icon" :class="item.tipo === 'evento' ? 'evento-icon' : 'noticia-icon'">
              <Calendar v-if="item.tipo === 'evento'" class="w-5 h-5" />
              <Megaphone v-else class="w-5 h-5" />
            </div>
            <div class="activity-details">
              <h4>{{ item.titulo || item.title }}</h4>
            </div>
          </div>
        </div>
        <div class="empty-msg-box" v-else>
          <p class="empty-msg">No hay actividad reciente registrada.</p>
        </div>
      </div>

      <!-- Resumen de Eventos Populares -->
      <div class="glass-panel popular-panel">
        <div class="panel-header">
          <h3>Eventos Top</h3>
          <router-link to="/coordinador/eventos" class="link-action">Ver todos</router-link>
        </div>
        <div class="popular-list" v-if="stats && stats.eventos_top && stats.eventos_top.length">
          <div class="popular-item" v-for="(evento, index) in stats.eventos_top.slice(0, 5)" :key="index">
            <div class="popular-img-box">
              <Trophy class="w-5 h-5" />
            </div>
            <div class="popular-details">
              <h4>{{ evento.titulo || evento.title }}</h4>
            </div>
          </div>
        </div>
        <div class="empty-msg-box" v-else>
          <p class="empty-msg">Aún no hay eventos populares.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getDashboardStats } from '@/services/coordinator'
import { Calendar, Megaphone, Eye, Trophy } from 'lucide-vue-next'

export default {
  name: 'CoordinatorDashboard',
  components: {
    Calendar,
    Megaphone,
    Eye,
    Trophy
  },
  data() {
    return {
      stats: null,
      userName: 'Coordinador',
      loading: true
    }
  },
  computed: {
    kpis() {
      if (!this.stats) {
        return [
          { label: 'Total Eventos', value: 0, icon: 'Calendar', color: '#10B981', colorBg: 'rgba(16, 185, 129, 0.15)' },
          { label: 'Total Noticias/Anuncios', value: 0, icon: 'Megaphone', color: '#3B82F6', colorBg: 'rgba(59, 130, 246, 0.15)' },
          { label: 'Vistas en Eventos', value: 0, icon: 'Eye', color: '#F59E0B', colorBg: 'rgba(245, 158, 11, 0.15)' },
          { label: 'Vistas en Noticias/Anuncios', value: 0, icon: 'Eye', color: '#8B5CF6', colorBg: 'rgba(139, 92, 246, 0.15)' },
        ]
      }
      return [
        { label: 'Total Eventos', value: this.stats.total_eventos || 0, icon: 'Calendar', color: '#10B981', colorBg: 'rgba(16, 185, 129, 0.15)' },
        { label: 'Total Noticias/Anuncios', value: this.stats.total_noticias || 0, icon: 'Megaphone', color: '#3B82F6', colorBg: 'rgba(59, 130, 246, 0.15)' },
        { label: 'Vistas en Eventos', value: this.stats.vistas_eventos || 0, icon: 'Eye', color: '#F59E0B', colorBg: 'rgba(245, 158, 11, 0.15)' },
        { label: 'Vistas en Noticias/Anuncios', value: this.stats.vistas_noticias || 0, icon: 'Eye', color: '#8B5CF6', colorBg: 'rgba(139, 92, 246, 0.15)' },
      ]
    }
  },
  async created() {
    try {
      const userStr = localStorage.getItem('user')
      if (userStr) {
        this.userName = JSON.parse(userStr).nombre?.split(' ')[0] || 'Coordinador'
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
  color: var(--text-main);
  margin: 0 0 0.25rem 0;
  letter-spacing: -0.5px;
}

.page-subtitle {
  color: var(--text-secondary);
  font-size: 0.95rem;
  margin: 0;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.5rem;
}

.glass-panel {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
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
}

.kpi-info h3 {
  font-size: 1.75rem;
  font-weight: 800;
  color: var(--text-main);
  margin: 0;
  line-height: 1;
}

.kpi-info p {
  font-size: 0.85rem;
  color: var(--text-secondary);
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
  color: var(--text-main);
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

/* Actividad Reciente */
.activity-panel {
  display: flex;
  flex-direction: column;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.activity-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--border-color);
}

.activity-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.activity-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.evento-icon {
  background-color: rgba(16, 185, 129, 0.15);
  color: #10B981;
}

.noticia-icon {
  background-color: rgba(59, 130, 246, 0.15);
  color: #3B82F6;
}

.activity-details h4 {
  font-size: 0.95rem;
  color: var(--text-main);
  margin: 0;
  font-weight: 500;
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
  border-bottom: 1px solid var(--border-color);
}

.popular-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.popular-img-box {
  width: 40px;
  height: 40px;
  background-color: rgba(245, 158, 11, 0.15);
  color: #F59E0B;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.popular-details h4 {
  font-size: 0.9rem;
  color: var(--text-main);
  margin: 0;
  font-weight: 600;
}

.empty-msg-box {
  padding: 1.5rem 0;
  display: flex;
  justify-content: center;
  align-items: center;
}

.empty-msg {
  color: var(--text-secondary);
  font-size: 0.9rem;
  margin: 0;
}

@media (max-width: 768px) {
  .dashboard-content {
    grid-template-columns: 1fr;
  }
}
</style>



