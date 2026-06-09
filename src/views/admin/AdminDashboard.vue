<!-- frontend/src/views/admin/AdminDashboard.vue -->
<template>
  <div class="admin-dashboard">

    <!-- Header de página -->
    <div class="page-header">
      <div class="page-header-left">
        <h1 class="page-title"><BarChart class="inline-icon w-8 h-8" /> Dashboard</h1>
        <p class="page-subtitle">Panel de estadísticas generales de RedUT</p>
      </div>
      <div class="page-header-right">
        <select v-model="selectedDays" @change="loadStats" class="period-select">
          <option value="7">Últimos 7 días</option>
          <option value="30">Últimos 30 días</option>
          <option value="90">Últimos 90 días</option>
        </select>
        <button @click="exportPdf" class="btn-export" :disabled="exportLoading">
          <span v-if="exportLoading"><Hourglass class="inline-icon w-4 h-4" /> Generando...</span>
          <span v-else><FileText class="inline-icon w-4 h-4" /> Exportar PDF</span>
        </button>
      </div>
    </div>

    <!-- Estado: Loading -->
    <div v-if="loading" class="loading-overlay">
      <div class="spinner-lg"></div>
      <p>Cargando estadísticas...</p>
    </div>

    <!-- Estado: Error -->
    <div v-else-if="error" class="error-state">
      <AlertTriangle class="error-icon w-12 h-12 inline-icon" />
      <h3>Error al cargar estadísticas</h3>
      <p>{{ error }}</p>
      <button @click="loadStats" class="btn-retry">Intentar de nuevo</button>
    </div>

    <template v-else>
      <!-- ====================================== -->
      <!-- ROW 1: KPIs PRINCIPALES -->
      <!-- ====================================== -->
      <div class="kpi-grid">
        <div class="kpi-card kpi-users">
          <Users class="kpi-icon w-8 h-8 inline-icon" />
          <div class="kpi-content">
            <p class="kpi-label">Total Usuarios</p>
            <p class="kpi-value">{{ formatNumber(stats.total_users) }}</p>
            <p class="kpi-sub">{{ stats.active_users }} activos</p>
          </div>
          <div class="kpi-trend up">▲ {{ stats.new_users_this_week }} esta semana</div>
        </div>

        <div class="kpi-card kpi-posts">
          <FileText class="kpi-icon w-8 h-8 inline-icon" />
          <div class="kpi-content">
            <p class="kpi-label">Publicaciones</p>
            <p class="kpi-value">{{ formatNumber(stats.total_posts) }}</p>
            <p class="kpi-sub">Total registradas</p>
          </div>
        </div>

        <div class="kpi-card kpi-comments">
          <MessageCircle class="kpi-icon w-8 h-8 inline-icon" />
          <div class="kpi-content">
            <p class="kpi-label">Comentarios</p>
            <p class="kpi-value">{{ formatNumber(stats.total_comments) }}</p>
            <p class="kpi-sub">Total registrados</p>
          </div>
        </div>

        <div class="kpi-card kpi-reports" :class="{ 'kpi-alert': stats.pending_reports > 0 }">
          <Flag class="kpi-icon w-8 h-8 inline-icon" />
          <div class="kpi-content">
            <p class="kpi-label">Reportes Pendientes</p>
            <p class="kpi-value">{{ formatNumber(stats.pending_reports) }}</p>
            <p class="kpi-sub">Requieren atención</p>
          </div>
          <router-link v-if="stats.pending_reports > 0" to="/admin/reports" class="kpi-action-link">
            Ver reportes →
          </router-link>
        </div>

        <div class="kpi-card kpi-realtime">
          <Activity class="kpi-icon w-8 h-8 inline-icon" />
          <div class="kpi-content">
            <p class="kpi-label">En Línea Ahora</p>
            <p class="kpi-value">{{ realtime.online_users ?? '—' }}</p>
            <p class="kpi-sub">Usuarios activos (5 min)</p>
          </div>
          <button @click="loadRealtime" class="kpi-refresh-btn" title="Actualizar">↻</button>
        </div>

        <div class="kpi-card kpi-today">
          <Sun class="kpi-icon w-8 h-8 inline-icon" />
          <div class="kpi-content">
            <p class="kpi-label">Nuevos Hoy</p>
            <p class="kpi-value">{{ stats.new_users_today }}</p>
            <p class="kpi-sub">Registros del día</p>
          </div>
        </div>
      </div>

      <!-- ====================================== -->
      <!-- ROW 2: GRÁFICA DE CRECIMIENTO + TOPS -->
      <!-- ====================================== -->
      <div class="charts-grid">

        <!-- Gráfica de Crecimiento de Usuarios -->
        <div class="chart-card chart-wide">
          <h3 class="chart-title"><TrendingUp class="inline-icon w-5 h-5" /> Crecimiento de Usuarios (Últimos {{ selectedDays }} días)</h3>
          <div class="bar-chart" v-if="charts.user_growth?.length > 0">
            <div
              v-for="point in charts.user_growth"
              :key="point.date"
              class="bar-group"
              :title="`${point.date}: ${point.count} nuevos usuarios`"
            >
              <div
                class="bar"
                :style="{ height: getBarHeight(point.count, maxGrowthCount) + '%' }"
              ></div>
              <span class="bar-label">{{ formatDate(point.date) }}</span>
              <span class="bar-value">{{ point.count }}</span>
            </div>
          </div>
          <div v-else class="empty-chart">Sin datos para el período seleccionado.</div>
        </div>

        <!-- Distribución por Carrera -->
        <div class="chart-card">
          <h3 class="chart-title"><GraduationCap class="inline-icon w-5 h-5" /> Usuarios por Carrera (Top 5)</h3>
          <div class="donut-list" v-if="topCareers.length > 0">
            <div
              v-for="(career, i) in topCareers.slice(0, 5)"
              :key="i"
              class="donut-item"
            >
              <div class="donut-rank" :class="`rank-${i + 1}`">{{ i + 1 }}</div>
              <div class="donut-info">
                <p class="donut-label" :title="career.carrera">{{ career.carrera }}</p>
                <div class="donut-bar-wrap">
                  <div
                    class="donut-bar"
                    :style="{ width: getBarPct(career.count, topCareers[0]?.count) + '%' }"
                  ></div>
                </div>
              </div>
              <span class="donut-count">{{ career.count }}</span>
            </div>
          </div>
          <div v-else class="empty-chart">Sin datos de carreras.</div>
        </div>
      </div>

      <!-- ====================================== -->
      <!-- ROW 3: TOP LISTAS -->
      <!-- ====================================== -->
      <div class="tops-grid">

        <!-- Usuarios Más Activos -->
        <div class="top-card">
          <h3 class="top-title"><Trophy class="inline-icon w-5 h-5" /> Estudiantes Más Activos</h3>
          <div v-if="filteredActiveUsers.length > 0" class="top-list">
            <div v-for="(user, i) in filteredActiveUsers" :key="user.id" class="top-item">
              <span class="top-pos" :class="`pos-${i+1}`">{{ i + 1 }}</span>
              <div class="top-info">
                <p class="top-name">{{ user.nombre || user.username }}</p>
                <p class="top-meta">@{{ user.username }}</p>
              </div>
              <span class="top-badge">{{ user.posts_count || user.publicaciones_count || 0 }} posts</span>
            </div>
          </div>
          <p v-else class="empty-top">Sin datos disponibles.</p>
        </div>

        <!-- Usuarios Más Reportados -->
        <div class="top-card">
          <h3 class="top-title"><AlertTriangle class="inline-icon w-5 h-5" /> Más Reportados</h3>
          <div v-if="topReportedUsers.length > 0" class="top-list">
            <div v-for="(user, i) in topReportedUsers" :key="user.id" class="top-item">
              <span class="top-pos pos-warn">{{ i + 1 }}</span>
              <div class="top-info">
                <p class="top-name">{{ user.nombre || user.username }}</p>
                <p class="top-meta">@{{ user.username }}</p>
              </div>
              <router-link :to="`/admin/users`" class="top-badge badge-warn">
                {{ user.reportes_count || user.reports_count || user.reports_received_count || 0 }} reportes
              </router-link>
            </div>
          </div>
          <p v-else class="empty-top">Sin datos disponibles.</p>
        </div>

        <!-- Publicaciones Más Populares -->
        <div class="top-card">
          <h3 class="top-title"><Flame class="inline-icon w-5 h-5" /> Publicaciones Populares</h3>
          <div v-if="topPosts.length > 0" class="top-list">
            <div v-for="(post, i) in topPosts" :key="post.id" class="top-item">
              <span class="top-pos" :class="`pos-${i+1}`">{{ i + 1 }}</span>
              <div class="top-info">
                <p class="top-name">{{ truncate(post.texto, 50) }}</p>
                <p class="top-meta">ID #{{ post.id }}</p>
              </div>
              <span class="top-badge"><Heart class="inline-icon w-3 h-3 fill-current" /> {{ post.likes_count }}</span>
            </div>
          </div>
          <p v-else class="empty-top">Sin datos disponibles.</p>
        </div>
      </div>
    </template>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getDashboardStats, getRealTimeStats } from '@/services/admin'
import { BarChart, Hourglass, FileText, AlertTriangle, Users, MessageCircle, Flag, Activity, Sun, TrendingUp, GraduationCap, Trophy, Flame, Heart } from 'lucide-vue-next'

const loading = ref(true)
const error = ref(null)
const exportLoading = ref(false)
const selectedDays = ref(30)

const stats = ref({})
const charts = ref({})
const topCareers = ref([])
const topActiveUsers = ref([])
const topReportedUsers = ref([])
const topPosts = ref([])
const realtime = ref({})

const filteredActiveUsers = computed(() => {
  // Intentar filtrar en el frontend si viene el rol, sino dejar como está.
  // Es mejor que el backend lo filtre.
  return topActiveUsers.value.filter(u => {
    if (u.rol || u.role) {
      return u.rol === 'estudiante' || u.role === 'student' || u.rol === 'user';
    }
    // Si no hay propiedad rol, omitimos a los que se ven claramente como admin en username (heurística)
    if (u.username && (u.username.includes('admin') || u.username.includes('coord'))) return false;
    return true;
  });
})

const maxGrowthCount = computed(() => {
  if (!charts.value.user_growth?.length) return 1
  return Math.max(...charts.value.user_growth.map(p => p.count), 1)
})

const loadStats = async () => {
  loading.value = true
  error.value = null
  try {
    const res = await getDashboardStats(selectedDays.value)
    if (res.success) {
      stats.value = res.data.stats
      charts.value = res.data.charts
      topCareers.value = res.data.top_lists?.top_careers || []
      topActiveUsers.value = res.data.top_lists?.top_active_users || []
      topReportedUsers.value = res.data.top_lists?.top_reported_users || []
      topPosts.value = res.data.top_lists?.top_popular_posts || []
    } else {
      error.value = res.message || 'Error desconocido'
    }
  } catch (e) {
    error.value = e.response?.data?.message || 'Error de conexión con el servidor'
  } finally {
    loading.value = false
  }
}

const loadRealtime = async () => {
  try {
    const res = await getRealTimeStats()
    if (res.success) realtime.value = res.data
  } catch {}
}

const exportPdf = async () => {
  exportLoading.value = true
  try {
    // Usamos window.print como fallback elegante
    window.print()
  } finally {
    exportLoading.value = false
  }
}

// Helpers
const formatNumber = (n) => (n ?? 0).toLocaleString('es-MX')
const getBarHeight = (val, max) => Math.max(5, Math.round((val / max) * 100))
const getBarPct = (val, max) => Math.max(5, Math.round(((val || 0) / (max || 1)) * 100))
const truncate = (text, len) => text && text.length > len ? text.slice(0, len) + '…' : (text || '—')
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return `${d.getDate()}/${d.getMonth() + 1}`
}
const formatRelativeTime = (dateStr) => {
  if (!dateStr) return ''
  const diff = Date.now() - new Date(dateStr).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'hace un momento'
  if (m < 60) return `hace ${m}m`
  const h = Math.floor(m / 60)
  if (h < 24) return `hace ${h}h`
  return `hace ${Math.floor(h / 24)}d`
}

onMounted(() => {
  loadStats()
  loadRealtime()
})
</script>

<style scoped>
.admin-dashboard {
  padding: 1.5rem;
  min-height: 100vh;
}

/* === HEADER === */
.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 2rem;
  gap: 1rem;
  flex-wrap: wrap;
}
.page-title {
  font-size: 1.8rem;
  font-weight: 800;
  color: var(--text-main);
  margin: 0;
}
.page-subtitle {
  color: var(--text-secondary);
  margin: 0.25rem 0 0 0;
  font-size: 0.95rem;
}
.page-header-right {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  flex-wrap: wrap;
}
.period-select {
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-card);
  color: var(--text-main);
  font-size: 0.9rem;
  cursor: pointer;
}
.btn-export {
  padding: 0.5rem 1.25rem;
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
}
.btn-export:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-export:hover:not(:disabled) { opacity: 0.85; }

/* === LOADING / ERROR === */
.loading-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 5rem 2rem;
  color: var(--text-secondary);
}
.spinner-lg {
  width: 50px; height: 50px;
  border: 4px solid var(--border-color);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.error-state {
  text-align: center;
  padding: 4rem 2rem;
  color: var(--text-secondary);
}
.error-icon { font-size: 3rem; display: block; margin-bottom: 1rem; }
.error-state h3 { color: var(--text-main); margin-bottom: 0.5rem; }
.btn-retry {
  margin-top: 1rem;
  padding: 0.5rem 1.5rem;
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

/* === KPI GRID === */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}
.kpi-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  position: relative;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}
.kpi-card:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,0.1); }
.kpi-card.kpi-alert { border-color: #e74c3c; box-shadow: 0 0 0 2px rgba(231,76,60,0.15); }

.kpi-icon { display: flex; align-items: center; justify-content: center; margin-bottom: 0.5rem; }
.kpi-label { font-size: 0.8rem; color: var(--text-secondary); font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; margin: 0; }
.kpi-value { font-size: 2rem; font-weight: 800; color: var(--text-main); margin: 0; line-height: 1; }
.kpi-sub { font-size: 0.8rem; color: var(--text-secondary); margin: 0; }
.kpi-trend { font-size: 0.75rem; font-weight: 600; }
.kpi-trend.up { color: #27ae60; }
.kpi-action-link { font-size: 0.8rem; color: var(--primary-color); font-weight: 600; text-decoration: none; }
.kpi-action-link:hover { text-decoration: underline; }
.kpi-refresh-btn {
  position: absolute;
  top: 0.75rem; right: 0.75rem;
  background: none; border: none;
  font-size: 1.1rem; cursor: pointer;
  color: var(--text-secondary);
  transition: transform 0.3s;
}
.kpi-refresh-btn:hover { transform: rotate(180deg); color: var(--primary-color); }

/* Color accents per KPI */
.kpi-users .kpi-value { color: #3498db; }
.kpi-posts .kpi-value { color: var(--primary-color); }
.kpi-comments .kpi-value { color: #9b59b6; }
.kpi-reports .kpi-value { color: #e74c3c; }
.kpi-realtime .kpi-value { color: #27ae60; }
.kpi-today .kpi-value { color: #f39c12; }

/* === CHARTS GRID === */
.charts-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1rem;
  margin-bottom: 1.5rem;
}
.chart-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}
.chart-title {
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0 0 1.25rem 0;
}
.empty-chart {
  color: var(--text-secondary);
  font-size: 0.9rem;
  text-align: center;
  padding: 2rem 0;
}

/* Bar Chart */
.bar-chart {
  display: flex;
  align-items: flex-end;
  gap: 0.5rem;
  height: 160px;
  overflow-x: auto;
  padding-bottom: 0.5rem;
}
.bar-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 36px;
  gap: 0.25rem;
  height: 100%;
  justify-content: flex-end;
  cursor: pointer;
}
.bar {
  width: 28px;
  background: var(--primary-color);
  border-radius: 4px 4px 0 0;
  transition: background 0.2s;
  min-height: 4px;
  opacity: 0.85;
}
.bar-group:hover .bar { opacity: 1; background: #027068; }
.bar-label { font-size: 0.65rem; color: var(--text-secondary); white-space: nowrap; }
.bar-value { font-size: 0.7rem; color: var(--text-main); font-weight: 600; }

/* Donut List (carreras) */
.donut-list { display: flex; flex-direction: column; gap: 0.75rem; }
.donut-item { display: flex; align-items: center; gap: 0.75rem; }
.donut-rank {
  width: 24px; height: 24px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.75rem; font-weight: 700;
  flex-shrink: 0;
  background: var(--bg-layout);
  color: var(--text-secondary);
}
.donut-rank.rank-1 { background: #f39c12; color: white; }
.donut-rank.rank-2 { background: #95a5a6; color: white; }
.donut-rank.rank-3 { background: #cd7f32; color: white; }
.donut-info { flex: 1; min-width: 0; }
.donut-label { font-size: 0.82rem; color: var(--text-main); margin: 0 0 0.2rem 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.donut-bar-wrap { height: 6px; background: var(--border-color); border-radius: 3px; }
.donut-bar { height: 6px; background: var(--primary-color); border-radius: 3px; transition: width 0.5s ease; }
.donut-count { font-size: 0.85rem; font-weight: 700; color: var(--text-main); flex-shrink: 0; }

/* === TOPS GRID === */
.tops-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}
.top-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  padding: 1.25rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}
.top-card.top-wide {
  grid-column: 1 / -1;
}
.top-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0 0 1rem 0;
}
.top-list { display: flex; flex-direction: column; gap: 0.6rem; }
.top-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0.75rem;
  border-radius: 8px;
  background: var(--bg-layout);
}
.top-pos {
  width: 24px; height: 24px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.75rem; font-weight: 700;
  background: var(--border-color);
  color: var(--text-secondary);
  flex-shrink: 0;
}
.pos-1 { background: #f39c12; color: white; }
.pos-2 { background: #95a5a6; color: white; }
.pos-3 { background: #cd7f32; color: white; }
.pos-warn { background: #e74c3c; color: white; }
.top-info { flex: 1; min-width: 0; }
.top-name { font-size: 0.88rem; font-weight: 600; color: var(--text-main); margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.top-meta { font-size: 0.75rem; color: var(--text-secondary); margin: 0; }
.top-badge {
  font-size: 0.78rem; font-weight: 600;
  padding: 0.2rem 0.6rem;
  background: var(--primary-color);
  color: white;
  border-radius: 12px;
  white-space: nowrap;
  text-decoration: none;
}
.badge-warn { background: #e74c3c; }
.empty-top { color: var(--text-secondary); font-size: 0.85rem; text-align: center; padding: 1rem 0; }

/* Activity */
.activity-list { display: flex; flex-direction: column; gap: 0.5rem; }
.activity-item { display: flex; align-items: flex-start; gap: 0.75rem; padding: 0.5rem 0; border-bottom: 1px solid var(--border-color); }
.activity-item:last-child { border-bottom: none; }
.activity-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--primary-color); flex-shrink: 0; margin-top: 5px; }
.activity-text { font-size: 0.88rem; color: var(--text-main); margin: 0; }
.activity-time { font-size: 0.75rem; color: var(--text-secondary); margin: 0; }
.see-all-link { display: block; margin-top: 1rem; text-align: right; font-size: 0.85rem; color: var(--primary-color); text-decoration: none; font-weight: 600; }
.see-all-link:hover { text-decoration: underline; }

/* === RESPONSIVE === */
@media (max-width: 1100px) {
  .charts-grid { grid-template-columns: 1fr; }
  .tops-grid { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 768px) {
  .admin-dashboard { padding: 1rem; }
  .kpi-grid { grid-template-columns: repeat(2, 1fr); }
  .tops-grid { grid-template-columns: 1fr; }
  .top-card.top-wide { grid-column: auto; }
  .page-header { flex-direction: column; align-items: flex-start; }
}
@media (max-width: 480px) {
  .kpi-grid { grid-template-columns: 1fr; }
}

/* === PRINT === */
@media print {
  .btn-export, .kpi-refresh-btn, .see-all-link { display: none; }
  .admin-dashboard { background: white; color: #000; }
}

.w-4 { width: 1rem; }
.h-4 { height: 1rem; }
.w-5 { width: 1.25rem; }
.h-5 { height: 1.25rem; }
.w-6 { width: 1.5rem; }
.h-6 { height: 1.5rem; }
.w-8 { width: 2rem; }
.h-8 { height: 2rem; }
.w-12 { width: 3rem; }
.h-12 { height: 3rem; }
.inline-icon { display: inline-block; vertical-align: middle; margin-top: -2px; margin-right: 4px; }
.fill-current { fill: currentColor; }
</style>



