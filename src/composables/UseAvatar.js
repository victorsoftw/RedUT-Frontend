// src/composables/UseAvatar.js
import { computed } from 'vue'

export function useAvatar(user) {
  const getDefaultAvatar = (genero) => {
    if (genero === 'masculino') return '/avatar-male.svg'
    if (genero === 'femenino') return '/avatar-female.svg'
    return '/avatar-default.svg'
  }

  const avatar = computed(() => {
    // Si tiene foto, usarla
    if (user?.value?.foto || user?.foto) {
      const fotoUrl = user?.value?.foto || user?.foto
      
      // Si es una URL completa, usarla directamente
      if (fotoUrl.startsWith('http')) {
        return fotoUrl
      }
      
      // Si es una ruta relativa, agregar el dominio del backend
      if (fotoUrl.startsWith('/storage/')) {
        return `${import.meta.env.VITE_API_URL}${fotoUrl}`
      }
      
      return fotoUrl
    }
    
    // Si no tiene foto, usar SVG por defecto
    const genero = user?.value?.genero || user?.genero
    return getDefaultAvatar(genero)
  })

  return {
    avatar,
    getDefaultAvatar
  }
}