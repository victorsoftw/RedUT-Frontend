<template>
  <!--
    Bienvenida + novedades. Aparece una vez por versión al entrar a RedUT.
    Para anunciar una actualización nueva: cambia VERSION y edita la lista de novedades.
  -->
  <transition name="novedades-fade">
    <div v-if="visible" class="novedades-overlay" @click.self="cerrar">
      <div class="novedades-modal" role="dialog" aria-modal="true" aria-labelledby="novedades-titulo">
        <button class="novedades-close" aria-label="Cerrar" @click="cerrar">
          <X :size="20" />
        </button>

        <div class="novedades-header">
          <span class="novedades-emoji">🎓</span>
          <h2 id="novedades-titulo">¡Bienvenido a RedUT!</h2>
          <p>La red social de las Universidades Tecnológicas de México, hecha por estudiantes y para estudiantes.</p>
        </div>

        <h3 class="novedades-subtitulo">Novedades</h3>
        <ul class="novedades-lista">
          <li v-for="n in novedades" :key="n.titulo">
            <span class="novedades-icono">{{ n.icono }}</span>
            <div>
              <strong>{{ n.titulo }}</strong>
              <p>{{ n.texto }}</p>
            </div>
          </li>
        </ul>

        <button v-if="invitado" class="novedades-btn" @click="registrarse">Crear mi cuenta</button>
        <button v-else class="novedades-btn" @click="cerrar">¡Vamos!</button>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { X } from 'lucide-vue-next'

// invitado = se muestra antes de iniciar sesión (página de inicio, login, registro):
// el botón invita a crear la cuenta en lugar de "¡Vamos!"
const props = defineProps({
  invitado: { type: Boolean, default: false }
})
const emit = defineEmits(['registrarse'])

// Cambia este valor cuando haya nuevas novedades para que vuelva a aparecer
const VERSION = '2026-11-portada'
const STORAGE_KEY = 'redut_novedades_vistas'

const novedades = [
  { icono: '🖼️', titulo: 'Foto de portada', texto: 'Ponle una foto de fondo a tu perfil con el botón «Agregar portada». Sugerencia del buzón: ¡gracias!' },
  { icono: '🎬', titulo: 'Videos cortos', texto: 'Ahora puedes publicar videos de hasta 15 segundos en el feed.' },
  { icono: '🏫', titulo: 'Llegamos a la UT de Nayarit', texto: 'RedUT ya no es solo de la UT de la Costa. Muy pronto se sumarán más UT.' },
  { icono: '🧭', titulo: 'Nuevos filtros', texto: 'En el feed y en las sugerencias elige entre Todo, Mi Universidad y Mi Carrera.' },
  { icono: '💬', titulo: 'Chat General', texto: 'Platica con estudiantes de todas las universidades, además del chat de tu universidad.' },
]

const visible = ref(false)

const cerrar = () => {
  visible.value = false
  try { localStorage.setItem(STORAGE_KEY, VERSION) } catch (e) { /* sin almacenamiento: se cierra igual */ }
}

const registrarse = () => {
  cerrar()
  emit('registrarse')
}

const onKey = (e) => { if (e.key === 'Escape' && visible.value) cerrar() }

onMounted(() => {
  let vista = null
  try { vista = localStorage.getItem(STORAGE_KEY) } catch (e) { /* ignorar */ }
  if (vista !== VERSION) {
    // Pequeña pausa para que primero cargue la página
    setTimeout(() => { visible.value = true }, 600)
  }
  window.addEventListener('keydown', onKey)
})

onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<style scoped>
.novedades-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 10000; /* encima del aviso de cookies */
}

.novedades-modal {
  position: relative;
  width: 100%;
  max-width: 440px;
  max-height: calc(100vh - 32px);
  overflow-y: auto;
  background: var(--bg-card);
  color: var(--text-main);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  padding: 28px 24px 22px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
}

.novedades-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: none;
  background: var(--hover-bg);
  color: var(--text-main);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.novedades-close:hover { background: var(--border-color); }

.novedades-header { text-align: center; margin-bottom: 18px; }
.novedades-emoji { font-size: 2.4rem; }
.novedades-header h2 { margin: 6px 0 6px; font-size: 1.4rem; }
.novedades-header p { margin: 0; color: var(--text-secondary); font-size: 0.92rem; line-height: 1.45; }

.novedades-subtitulo {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--primary-color, #03837b);
  margin: 0 0 10px;
}

.novedades-lista { list-style: none; padding: 0; margin: 0 0 20px; display: flex; flex-direction: column; gap: 12px; }
.novedades-lista li { display: flex; gap: 12px; align-items: flex-start; }
.novedades-icono {
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: var(--hover-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
}
.novedades-lista strong { font-size: 0.95rem; }
.novedades-lista p { margin: 2px 0 0; color: var(--text-secondary); font-size: 0.86rem; line-height: 1.4; }

.novedades-btn {
  width: 100%;
  padding: 12px;
  border: none;
  border-radius: 24px;
  background: #03837b;
  color: #fff;
  font-weight: 700;
  font-size: 1rem;
  cursor: pointer;
}
.novedades-btn:hover { background: #026b65; }

.novedades-fade-enter-active, .novedades-fade-leave-active { transition: opacity 0.2s; }
.novedades-fade-enter-from, .novedades-fade-leave-to { opacity: 0; }
</style>
