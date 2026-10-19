<template>
  <Transition name="banner">
    <div v-if="visible" class="cookie-banner" role="dialog" aria-label="Aviso de cookies">
      <div class="cookie-inner">
        <div class="cookie-text">
          <span class="cookie-icon">🍪</span>
          <p>
            Usamos cookies esenciales para el funcionamiento de RedUT y cookies analíticas
            para mejorar tu experiencia. Consulta nuestra
            <RouterLink to="/cookies" class="cookie-link">Política de Cookies</RouterLink>.
          </p>
        </div>
        <div class="cookie-actions">
          <button class="btn-reject" @click="reject">Solo esenciales</button>
          <button class="btn-accept" @click="accept">Aceptar todas</button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'

const STORAGE_KEY = 'redut_cookie_consent'
const visible = ref(false)

onMounted(() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) visible.value = true
  } catch {
    // localStorage bloqueado (modo privado, etc.) — no mostrar banner
  }
})

function accept() {
  save('all')
}

function reject() {
  save('essential')
}

function save(choice) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ choice, date: new Date().toISOString() }))
  } catch { /* ignorar */ }
  visible.value = false
}
</script>

<style scoped>
.cookie-banner {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 9999;
  background: #013a36;
  border-top: 2px solid #80cbc4;
  padding: 1rem 1.5rem;
}

.cookie-inner {
  max-width: 1000px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.cookie-text {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  flex: 1;
  min-width: 260px;
}

.cookie-icon {
  font-size: 1.4rem;
  flex-shrink: 0;
  margin-top: 2px;
}

.cookie-text p {
  color: #e0f2ef;
  font-size: 0.92rem;
  line-height: 1.6;
  margin: 0;
}

.cookie-link {
  color: #80cbc4;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.cookie-actions {
  display: flex;
  gap: 0.75rem;
  flex-shrink: 0;
}

.btn-reject {
  background: transparent;
  color: #80cbc4;
  border: 1.5px solid #80cbc4;
  border-radius: 7px;
  padding: 0.5rem 1.1rem;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
  white-space: nowrap;
}

.btn-reject:hover {
  background: #80cbc4;
  color: #013a36;
}

.btn-accept {
  background: #80cbc4;
  color: #013a36;
  border: none;
  border-radius: 7px;
  padding: 0.5rem 1.3rem;
  font-size: 0.88rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s;
  white-space: nowrap;
}

.btn-accept:hover {
  background: #4db6ac;
}

/* Animación de entrada/salida */
.banner-enter-active,
.banner-leave-active {
  transition: transform 0.35s ease, opacity 0.35s ease;
}
.banner-enter-from,
.banner-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

/* Móvil */
@media (max-width: 600px) {
  .cookie-inner {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }
  .cookie-actions {
    justify-content: flex-end;
  }
}
</style>
