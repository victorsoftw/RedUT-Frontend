<template>
  <div class="modal-overlay" @click.self="$emit('cancel')">
    <div class="modal-wrapper">
      <div class="modal-header">
        <h3 :class="['modal-title', type]">{{ title }}</h3>
      </div>
      <div class="modal-body">
        <p>{{ message }}</p>
      </div>
      <div class="modal-footer">
        <button class="btn-cancel" @click="$emit('cancel')">{{ cancelText }}</button>
        <button :class="['btn-confirm', type]" @click="$emit('confirm')">{{ confirmText }}</button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, default: 'Confirmar acción' },
  message: { type: String, default: '¿Estás seguro de continuar?' },
  confirmText: { type: String, default: 'Confirmar' },
  cancelText: { type: String, default: 'Cancelar' },
  type: { type: String, default: 'primary' } // 'primary', 'danger', 'warning'
})

defineEmits(['confirm', 'cancel'])
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-wrapper {
  background-color: white;
  border-radius: 8px;
  width: 90%;
  max-width: 400px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.modal-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
}
.modal-title.danger { color: #dc2626; }
.modal-title.warning { color: #d97706; }
.modal-title.primary { color: #03837b; }

.modal-body {
  margin: 1rem 0 1.5rem;
  color: #374151;
  font-size: 1rem;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

button {
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  font-size: 0.875rem;
}

.btn-cancel {
  background-color: #f3f4f6;
  color: #374151;
}
.btn-cancel:hover { background-color: #e5e7eb; }

.btn-confirm.danger { background-color: #dc2626; color: white; }
.btn-confirm.danger:hover { background-color: #b91c1c; }

.btn-confirm.primary { background-color: #03837b; color: white; }
.btn-confirm.primary:hover { background-color: #033d3c; }

.btn-confirm.warning { background-color: #f59e0b; color: white; }
.btn-confirm.warning:hover { background-color: #d97706; }
</style>



