// Reproduce los videos del feed como en TikTok/Facebook:
// se reproducen solos (en silencio) cuando se ven en pantalla y se pausan al salir.
// Solo un video suena/reproduce a la vez.
import { ref, onMounted, onBeforeUnmount } from 'vue'

let current = null           // video que se está reproduciendo
let mutedGlobal = true       // si el usuario activa el sonido, los siguientes videos también suenan

export function useAutoplayVideo() {
  const videoRef = ref(null)
  const playing = ref(false)
  const muted = ref(mutedGlobal)
  let observer = null
  let userPaused = false     // si el usuario lo pausó, no volver a reproducirlo solo

  const play = async () => {
    const v = videoRef.value
    if (!v) return
    if (current && current !== v) current.pause()
    current = v
    v.muted = muted.value
    try {
      await v.play()
    } catch (e) {
      // El navegador bloqueó el audio: reproducir en silencio
      v.muted = true
      muted.value = true
      try { await v.play() } catch (e2) { /* sin autoplay */ }
    }
  }

  const pause = () => videoRef.value?.pause()

  const togglePlay = () => {
    const v = videoRef.value
    if (!v) return
    if (v.paused) { userPaused = false; play() } else { userPaused = true; pause() }
  }

  const toggleMute = () => {
    const v = videoRef.value
    if (!v) return
    muted.value = !muted.value
    mutedGlobal = muted.value
    v.muted = muted.value
    if (!muted.value && v.paused) play()
  }

  onMounted(() => {
    const v = videoRef.value
    if (!v) return
    v.addEventListener('play', () => { playing.value = true })
    v.addEventListener('pause', () => { playing.value = false })

    if (!('IntersectionObserver' in window)) return
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          muted.value = mutedGlobal
          if (!userPaused) play()
        } else if (!v.paused) {
          v.pause()
        }
      }
    }, { threshold: [0, 0.6] })
    observer.observe(v)
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    if (current === videoRef.value) current = null
  })

  return { videoRef, playing, muted, togglePlay, toggleMute }
}
