<template>
  <div class="admin-stats">
    <div class="page-header">
      <div><h1 class="page-title"><TrendingUp :size="22" class="title-icon" /> Estadísticas Avanzadas</h1><p class="page-subtitle">RF-339 a RF-347 — Crecimiento, retención, horarios pico y proyecciones</p></div>
      <button @click="load" class="btn-refresh" :disabled="loading">{{ loading ? 'Cargando...' : '↻ Actualizar' }}</button>
    </div>

    <div v-if="loading" class="loading-state"><div class="spinner"></div><p>Calculando métricas avanzadas...</p></div>
    <div v-else-if="error" class="loading-state"><p><AlertTriangle :size="15" style="vertical-align:middle;margin-right:0.35rem" />{{ error }}</p><button @click="load" class="btn-retry">Reintentar</button></div>

    <template v-else>
      <!-- KPIs principales -->
      <div class="kpi-row">
        <div class="kpi-card" v-for="(item, i) in kpis" :key="i">
          <div class="kpi-icon"><component :is="item.icon" :size="28" /></div>
          <div>
            <p class="kpi-val">{{ item.value }}</p>
            <p class="kpi-lbl">{{ item.label }}</p>
          </div>
        </div>
      </div>

      <!-- Fila 2 -->
      <div class="charts-row">
        <!-- Crecimiento de usuarios -->
        <div class="chart-card">
          <h3><Users :size="16" style="vertical-align:middle;margin-right:0.35rem;color:var(--primary-color)" />Crecimiento de Usuarios</h3>
          <div v-if="stats.user_growth?.length" class="bar-chart">
            <div v-for="item in stats.user_growth" :key="item.month" class="bar-item">
              <div class="bar-fill" :style="{ height: barHeight(item.count, maxGrowth) + '%' }"></div>
              <span class="bar-label">{{ item.month }}</span>
            </div>
          </div>
          <p v-else class="text-muted text-center">Sin datos de crecimiento.</p>
        </div>

        <!-- Carreras más activas -->
        <div class="chart-card">
          <h3><Building2 :size="16" style="vertical-align:middle;margin-right:0.35rem;color:var(--primary-color)" />Carreras Más Activas</h3>
          <div v-if="stats.most_active_careers?.length" class="hbar-list">
            <div v-for="c in stats.most_active_careers" :key="c.carrera" class="hbar-item">
              <span class="hbar-label">{{ c.carrera }}</span>
              <div class="hbar-bg"><div class="hbar-fill" :style="{ width: barPct(c.posts, maxCareer) + '%' }"></div></div>
              <span class="hbar-val">{{ c.posts }}</span>
            </div>
          </div>
          <p v-else class="text-muted text-center">Sin datos.</p>
        </div>
      </div>

      <!-- Fila 3 -->
      <div class="charts-row">
        <!-- Horarios pico -->
        <div class="chart-card">
          <h3><Clock :size="16" style="vertical-align:middle;margin-right:0.35rem;color:var(--primary-color)" />Horarios Pico de Actividad</h3>
          <div v-if="stats.peak_hours?.length" class="hour-grid">
            <div v-for="h in stats.peak_hours" :key="h.hour" class="hour-block" :style="{ opacity: 0.2 + (h.count / maxHour * 0.8) }" :title="`Hora ${h.hour}: ${h.count} acciones`">
              <span class="hour-num">{{ h.hour }}h</span>
            </div>
          </div>
          <p v-else class="text-muted text-center">Sin datos de horarios.</p>
        </div>

        <!-- Días más activos -->
        <div class="chart-card">
          <h3><CalendarDays :size="16" style="vertical-align:middle;margin-right:0.35rem;color:var(--primary-color)" />Días Más Activos</h3>
          <div v-if="stats.most_active_days?.length" class="hbar-list">
            <div v-for="d in stats.most_active_days" :key="d.day" class="hbar-item">
              <span class="hbar-label">{{ d.day }}</span>
              <div class="hbar-bg"><div class="hbar-fill" :style="{ width: barPct(d.count, maxDay) + '%', background: '#9b59b6' }"></div></div>
              <span class="hbar-val">{{ d.count }}</span>
            </div>
          </div>
          <p v-else class="text-muted text-center">Sin datos.</p>
        </div>
      </div>

      <!-- Proyección -->
      <div class="chart-card mt-4" v-if="stats.growth_projection">
        <h3><Rocket :size="16" style="vertical-align:middle;margin-right:0.35rem;color:var(--primary-color)" />Proyección de Crecimiento (próximos 3 meses)</h3>
        <div class="projection-grid">
          <div class="proj-item" v-for="(p, k) in stats.growth_projection" :key="k">
            <p class="proj-val">{{ p }}</p>
            <p class="proj-lbl">{{ k }}</p>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { TrendingUp, GraduationCap, BarChart2, Zap, AlertTriangle, Users, Building2, Clock, CalendarDays, Rocket } from 'lucide-vue-next'
import { getAdvancedStats } from '@/services/admin'

const stats = ref({})
const loading = ref(true)
const error = ref(null)

const load = async () => {
  loading.value = true; error.value = null
  try {
    const res = await getAdvancedStats()
    stats.value = res.data || res
  } catch (e) {
    error.value = e.response?.data?.message || 'Error al cargar estadísticas avanzadas'
  } finally { loading.value = false }
}

const kpis = computed(() => [
  { icon: TrendingUp, label: 'Tasa de Retención', value: (stats.value.retention_rate ?? '—') + (stats.value.retention_rate != null ? '%' : '') },
  { icon: GraduationCap, label: 'Tasa de Graduación Estimada', value: (stats.value.graduation_rate ?? '—') + (stats.value.graduation_rate != null ? '%' : '') },
  { icon: BarChart2, label: 'Nuevos Usuarios (mes)', value: stats.value.new_users_this_month ?? '—' },
  { icon: Zap, label: 'Actividad Total', value: stats.value.total_activity ?? '—' },
])

const maxGrowth = computed(() => Math.max(...(stats.value.user_growth?.map(x => x.count) || [1])))
const maxCareer = computed(() => Math.max(...(stats.value.most_active_careers?.map(x => x.posts) || [1])))
const maxHour = computed(() => Math.max(...(stats.value.peak_hours?.map(x => x.count) || [1])))
const maxDay = computed(() => Math.max(...(stats.value.most_active_days?.map(x => x.count) || [1])))

const barHeight = (val, max) => max > 0 ? Math.round((val / max) * 100) : 10
const barPct = (val, max) => max > 0 ? Math.round((val / max) * 100) : 5

onMounted(load)
</script>

<style scoped>
.admin-stats{padding:1.5rem}
.title-icon{display:inline-block;vertical-align:middle;margin-right:0.4rem;color:var(--primary-color)}
.page-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem}
.page-title{font-size:1.8rem;font-weight:800;color:var(--text-main);margin:0}
.page-subtitle{color:var(--text-secondary);margin:0.25rem 0 0;font-size:0.9rem}
.btn-refresh{padding:0.6rem 1.25rem;background:var(--bg-card);border:1px solid var(--border-color);color:var(--text-main);border-radius:8px;font-weight:600;cursor:pointer}
.btn-refresh:hover:not(:disabled){background:var(--primary-color);color:white;border-color:var(--primary-color)}
.btn-refresh:disabled{opacity:0.6;cursor:not-allowed}
.loading-state{text-align:center;padding:4rem;color:var(--text-secondary)}
.spinner{width:40px;height:40px;border:3px solid var(--border-color);border-top-color:var(--primary-color);border-radius:50%;animation:spin .8s linear infinite;margin:0 auto 1rem}
@keyframes spin{to{transform:rotate(360deg)}}
.btn-retry{margin-top:1rem;padding:0.5rem 1.25rem;background:var(--primary-color);color:white;border:none;border-radius:8px;cursor:pointer}
.kpi-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:1rem;margin-bottom:1.5rem}
.kpi-card{background:var(--bg-card);border:1px solid var(--border-color);border-radius:14px;padding:1.25rem;display:flex;align-items:center;gap:1rem;box-shadow:0 2px 8px rgba(0,0,0,.06)}
.kpi-icon{display:flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:12px;background:rgba(var(--primary-rgb,59,130,246),0.1);color:var(--primary-color);flex-shrink:0}
.kpi-val{font-size:1.7rem;font-weight:800;color:var(--text-main);margin:0}
.kpi-lbl{font-size:0.78rem;color:var(--text-secondary);margin:0;font-weight:600;text-transform:uppercase}
.charts-row{display:grid;grid-template-columns:1fr 1fr;gap:1.5rem;margin-bottom:1.5rem}
.chart-card{background:var(--bg-card);border:1px solid var(--border-color);border-radius:14px;padding:1.5rem;box-shadow:0 2px 8px rgba(0,0,0,.06)}
.chart-card h3{margin:0 0 1.25rem;color:var(--text-main);font-size:1rem}
.mt-4{margin-top:1.5rem}
.text-muted{color:var(--text-secondary);font-size:0.9rem}
.text-center{text-align:center}
/* Bar chart vertical */
.bar-chart{display:flex;align-items:flex-end;gap:0.5rem;height:120px;padding-bottom:1.5rem;border-bottom:2px solid var(--border-color)}
.bar-item{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}
.bar-fill{width:100%;max-width:32px;background:var(--primary-color);border-radius:4px 4px 0 0;transition:height .5s;min-height:4px}
.bar-label{font-size:0.68rem;color:var(--text-secondary);margin-top:0.4rem;text-align:center}
/* Barras horizontales */
.hbar-list{display:flex;flex-direction:column;gap:0.75rem}
.hbar-item{display:flex;align-items:center;gap:0.75rem;font-size:0.85rem}
.hbar-label{width:110px;color:var(--text-secondary);font-weight:600;flex-shrink:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hbar-bg{flex:1;height:10px;background:var(--bg-layout);border-radius:5px;overflow:hidden}
.hbar-fill{height:100%;background:var(--primary-color);border-radius:5px;transition:width .5s}
.hbar-val{width:40px;text-align:right;font-weight:bold;color:var(--text-main);font-size:0.82rem}
/* Horarios pico */
.hour-grid{display:grid;grid-template-columns:repeat(8,1fr);gap:0.5rem}
.hour-block{background:var(--primary-color);border-radius:6px;padding:0.4rem;text-align:center;transition:opacity .3s;cursor:default}
.hour-num{font-size:0.7rem;font-weight:700;color:white}
/* Proyección */
.projection-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:1rem;margin-top:0.75rem}
.proj-item{background:var(--bg-layout);border-radius:10px;padding:1rem;text-align:center}
.proj-val{font-size:1.4rem;font-weight:800;color:var(--primary-color);margin:0}
.proj-lbl{font-size:0.75rem;color:var(--text-secondary);margin:0.2rem 0 0;text-transform:capitalize}
@media(max-width:768px){.charts-row{grid-template-columns:1fr}.kpi-row{grid-template-columns:1fr 1fr}}
</style>



