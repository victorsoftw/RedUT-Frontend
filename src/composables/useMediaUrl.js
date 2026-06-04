/**
 * useMediaUrl composable
 * 
 * Provides a single source of truth for building media URLs.
 * The backend now serves files via /media/file?path=<relative_path>
 * to bypass the PHP built-in server's static file routing bugs.
 *
 * Usage:
 *   import { useMediaUrl } from '@/composables/useMediaUrl'
 *   const { mediaUrl, avatarUrl } = useMediaUrl()
 *   <img :src="mediaUrl(user.foto)" />
 */
export function useMediaUrl() {
  const apiBase = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'

  /**
   * Build a full media URL from a value that may be:
   * - null / undefined / empty string => returns null
   * - already a full URL (http/https) => returns as-is (Google photos, external)
   * - a relative storage path (e.g. "fotos_perfil/abc.jpg") => builds /media/file?path=
   */
  const mediaUrl = (path) => {
    if (!path) return null
    if (path.startsWith('http://') || path.startsWith('https://')) return path
    return `${apiBase}/media/file?path=${path}`
  }

  /**
   * Return the correct avatar based on gender when no photo is set.
   * gender: 'masculino' | 'femenino' | anything else => default
   */
  const avatarUrl = (foto, gender) => {
    if (foto) return mediaUrl(foto)
    if (gender === 'masculino') return '/avatar-male.svg'
    if (gender === 'femenino') return '/avatar-female.svg'
    return '/avatar-default.svg'
  }

  return { mediaUrl, avatarUrl }
}
