<!-- frontend/src/components/Settings/ReportSettings.vue -->
<template>
  <div class="settings-section">
    <h2>Mis Reportes Envíados</h2>
    <p class="section-desc">Aquí puedes consultar el estado de las quejas y reportes que has enviado a los administradores de RedUT.</p>
    
    <div v-if="loading" class="state-container">
      <div class="spinner"></div>
      <p>Cargando reportes...</p>
    </div>

    <div v-else-if="reports.length === 0" class="state-container empty">
      <div class="empty-icon">🛡️</div>
      <p>No tienes reportes activos o históricos.</p>
    </div>

    <div v-else class="reports-list">
      <div v-for="report in reports" :key="report.id" class="report-card">
        <div class="report-header">
          <span class="report-id">Reporte #{{ report.id }}</span>
          <span :class="['status-badge', report.status]">{{ formatStatus(report.status) }}</span>
        </div>
        
        <div class="report-body">
          <p class="report-reason"><strong>Razón:</strong> {{ report.reason }}</p>
          <p class="report-target"><strong>Reportaste:</strong> {{ report.target_type }} (ID: {{ report.target_id }})</p>
          <p v-if="report.description" class="report-desc">"{{ report.description }}"</p>
        </div>

        <div class="report-footer">
          <span class="report-date">{{ formatDate(report.created_at) }}</span>
          <span v-if="report.resolved_at" class="resolution-date">Resuelto el {{ formatDate(report.resolved_at) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/services/api' // Simulando fetch

const loading = ref(true)
const reports = ref([])

onMounted(async () => {
  try {
    const response = await api.get('/reports/my') // Usando endpoint proporcionado en rutas.md
    reports.value = response.data || []
  } catch (error) {
    console.error('Error al traer reportes', error)
  } finally {
    loading.value = false
  }
})

const formatStatus = (status) => {
  const map = {
    'pending': '⏳ Pendiente',
    'investigating': '🔍 En revisión',
    'resolved': '✅ Resuelto',
    'rejected': '❌ Desestimado'
  }
  return map[status] || status
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric', month: 'short', year: 'numeric'
  }).format(new Date(dateString))
}
</script>

<style scoped>
.settings-section {
  max-width: 800px;
}

h2 {
  font-size: 1.5rem;
  color: #050505;
  margin-bottom: 0.5rem;
}

.section-desc {
  color: #65676b;
  margin-bottom: 2rem;
}

.state-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  background: white;
  border: 1px solid #e4e6eb;
  border-radius: 12px;
  color: #65676b;
}

.spinner {
  width: 30px;
  height: 30px;
  border: 3px solid #f0f2f5;
  border-top-color: #03837b;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.6;
}

.reports-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.report-card {
  border: 1px solid #e4e6eb;
  border-radius: 8px;
  padding: 1.25rem;
  background: white;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}

.report-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  border-bottom: 1px solid #f0f2f5;
  padding-bottom: 0.75rem;
}

.report-id {
  font-weight: 700;
  color: #050505;
}

.status-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
}

.status-badge.pending { background: #fff3e0; color: #e65100; }
.status-badge.investigating { background: #e3f2fd; color: #1565c0; }
.status-badge.resolved { background: #e8f5e9; color: #2e7d32; }
.status-badge.rejected { background: #ffebee; color: #c62828; }

.report-body {
  margin-bottom: 1rem;
}

.report-reason, .report-target {
  margin: 0 0 0.5rem 0;
  color: #050505;
}

.report-desc {
  background: #f8f9fa;
  padding: 0.75rem;
  border-radius: 6px;
  border-left: 3px solid #03837b;
  color: #65676b;
  font-style: italic;
  font-size: 0.95rem;
  margin: 1rem 0 0 0;
}

.report-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
  color: #65676b;
}

.resolution-date {
  color: #03837b;
  font-weight: 600;
}
</style>
