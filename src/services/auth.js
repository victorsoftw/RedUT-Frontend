// frontend/src/services/auth.js
import api from './api'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

/**
 * Mapeo de prefijos de matrícula a información de carrera
 * EXPORTADO para uso en otros componentes
 */
export const CARRERAS_MAP = {
  'al01': { carrera_id: 9, direccion_academica_id: 2, nombre_tsu: 'Técnico superior universitario en administración', nombre_ing: 'Licenciatura en gestión del capital humano', direccion: 'DINE', tipo_superior: 'Licenciatura' },
  'al02': { carrera_id: 1, direccion_academica_id: 1, nombre_tsu: 'Técnico superior universitario en Agrobiotecnología', nombre_ing: 'Ingeniería en Agrobiotecnología', direccion: 'DICA', tipo_superior: 'Ingeniería' },
  'al03': { carrera_id: 11, direccion_academica_id: 2, nombre_tsu: 'Técnico superior universitario en mercadotecnia', nombre_ing: 'Licenciatura en innovación de negocios y mercadotecnia', direccion: 'DINE', tipo_superior: 'Licenciatura' },
  'al04': { carrera_id: 3, direccion_academica_id: 1, nombre_tsu: 'Técnico superior universitario en procesos alimentarios', nombre_ing: 'Ingeniería en procesos alimentarios', direccion: 'DICA', tipo_superior: 'Ingeniería' },
  'al05': { carrera_id: 17, direccion_academica_id: 3, nombre_tsu: 'Técnico superior universitario en desarrollo de software multiplataforma', nombre_ing: 'Ingeniería en Desarrollo y Gestión de Software', direccion: 'DITI', tipo_superior: 'Ingeniería' },
  'al06': { carrera_id: 5, direccion_academica_id: 1, nombre_tsu: 'Técnico superior universitario en acuicultura', nombre_ing: 'Ingeniería en acuicultura', direccion: 'DICA', tipo_superior: 'Ingeniería' },
  'al07': { carrera_id: 7, direccion_academica_id: 2, nombre_tsu: 'Técnico superior universitario en turismo', nombre_ing: 'Licenciatura en desarrollo turístico sustentable', direccion: 'DINE', tipo_superior: 'Licenciatura' },
  'al08': { carrera_id: 13, direccion_academica_id: 2, nombre_tsu: 'Técnico superior universitario en gastronomía', nombre_ing: 'Licenciatura en Gastronomía', direccion: 'DINE', tipo_superior: 'Licenciatura' },
  'al09': { carrera_id: 15, direccion_academica_id: 2, nombre_tsu: 'Técnico superior universitario en contaduría', nombre_ing: 'Licenciatura en Contaduría', direccion: 'DINE', tipo_superior: 'Licenciatura' },
}

// ============================================
// AUTENTICACIÓN BÁSICA
// ============================================

/**
 * Obtener CSRF Cookie antes de hacer login/register
 */
export const getCsrfCookie = async () => {
  const baseUrl = API_URL.replace(/\/api$/, '')
  await axios.get(`${baseUrl}/sanctum/csrf-cookie`, {
    withCredentials: true
  })
}

/**
 * Registrar nuevo usuario
 */
export const register = async (data) => {
  await getCsrfCookie()

  const response = await api.post('/register', {
    nombre: data.nombre,
    email: data.email,
    password: data.password,
    password_confirmation: data.password_confirmation,
    carrera_id: data.carrera_id,
    direccion_academica_id: data.direccion_academica_id,
    nivel_actual: 'TSU',
    anio_ingreso: data.anio_ingreso,
    fecha_ingreso: data.fecha_ingreso,
    fecha_graduacion_esperada: data.fecha_graduacion_esperada,
    duracion_plan_meses: data.duracion_plan_meses
  })

  return response
}

/**
 * Verificar email
 */
export const verifyEmail = async (token) => {
  const response = await api.post('/email/verify', { token })

  if (response.data.access_token) {
    localStorage.setItem('access_token', response.data.access_token)
    localStorage.setItem('user', JSON.stringify(response.data.user))
  }

  return response.data
}

/**
 * Login tradicional
 */
export const login = async (credentials) => {
  await getCsrfCookie()

  const response = await api.post('/login', {
    email: credentials.email,
    password: credentials.password
  })

  const data = response.data

  // Si requiere código de admin, no guardar token todavía
  if (data.requires_admin_code) {
    return { data }
  }

  // Guardar token y usuario en localStorage
  if (data.access_token) {
    localStorage.setItem('access_token', data.access_token)

    // ASEGURAR QUE LA FOTO SE GUARDA
    const userData = {
      ...data.user,
      foto: data.user.foto || null
    }
    localStorage.setItem('user', JSON.stringify(userData))
  }

  return { data }
}

/**
 * Verificar código de administrador
 */
export const verifyAdminCode = async (payload) => {
  const response = await api.post('/login-admin/verify-code', {
    email: payload.email,
    code: payload.code
  })

  const data = response.data

  // Guardar token y usuario
  if (data.access_token) {
    localStorage.setItem('access_token', data.access_token)
    localStorage.setItem('user', JSON.stringify(data.user))
  }

  return { data }
}

/**
 * Obtener usuario autenticado actual
 * USADO POR EL ROUTER PARA VERIFICAR AUTENTICACIÓN
 */
export const getUser = async () => {
  const response = await api.get('/user')

  // Actualizar usuario en localStorage
  if (response.data) {
    const userData = {
      ...response.data,
      foto: response.data.foto || null
    }
    localStorage.setItem('user', JSON.stringify(userData))
  }

  return response.data
}

/**
 * Cerrar sesión
 */
export const logout = async () => {
  try {
    await api.post('/logout')
  } catch (error) {
    console.error('Error al cerrar sesión:', error)
  } finally {
    // Limpiar localStorage siempre
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
  }
}

// ============================================
// GOOGLE OAUTH
// ============================================

/**
 * Obtener URL de autenticación de Google
 */
export const getGoogleAuthUrl = () => {
  return `${API_URL}/auth/google`
}

/**
 * Iniciar proceso de autenticación con Google
 */
export const loginWithGoogle = () => {
  window.location.href = getGoogleAuthUrl()
}

/**
 * Obtener usuario actual (Google OAuth)
 */
export const getCurrentUser = async () => {
  const response = await api.get('/google/user')

  // ACTUALIZAR USUARIO EN LOCALSTORAGE (incluyendo foto)
  if (response.data.user) {
    const userData = {
      ...response.data.user,
      foto: response.data.user.foto || null
    }
    localStorage.setItem('user', JSON.stringify(userData))
  }

  return response.data
}

/**
 * Detectar universidad, carrera y graduación desde el correo institucional.
 * Lo calcula el backend, que conoce el formato de cada universidad (UTC, UTNay, …).
 * Responde 422 con { message } si el correo no es válido.
 */
export const detectarCorreo = async (email, extra = {}) => {
  const response = await api.post('/register/detectar', { email, ...extra })
  return response.data
}

// ============================================
// VALIDACIÓN DE EMAIL Y MATRÍCULA
// ============================================

/**
 * Validar formato de email institucional
 * Formato: al00-000-0000@utdelacosta.edu.mx
 */
export const validateInstitutionalEmail = (email) => {
  const regex = /^al\d{2}-\d{3}-\d{4}@utdelacosta\.edu\.mx$/i
  return regex.test(email)
}

/**
 * Parsear matrícula desde email
 * Extrae: prefijo, año, y otros datos
 * Formato: al05-023-0323@utdelacosta.edu.mx
 *          ^^^^-^^^-^^^^
 *            │   │    └─── Últimos 2 dígitos = año (23 = 2023)
 *            │   └──────── Número secuencial
 *            └──────────── Prefijo (carrera)
 */
export const parseMatricula = (email) => {
  if (!validateInstitutionalEmail(email)) {
    return null
  }

  const userPart = email.split('@')[0] // al05-023-0323
  const parts = userPart.split('-') // ['al05', '023', '0323']

  if (parts.length !== 3) {
    return null
  }

  const prefijo = parts[0] // al05
  const ultimosCuatroDigitos = parts[2] // 0323

  // Extraer año de los últimos 2 dígitos: 0323 → 23 → 2023
  const anio_corto = ultimosCuatroDigitos.slice(2) // 0323 → 23
  const anio_completo = 2000 + parseInt(anio_corto) // 2023

  return {
    prefijo,
    anio_corto,
    anio_completo,
    matricula_completa: userPart
  }
}

/**
 * Obtener información de carrera por prefijo
 */
export const getCarreraInfo = (prefijo) => {
  return CARRERAS_MAP[prefijo] || null
}

/**
 * Calcular vigencia del estudiante
 * Determina si aún puede registrarse o ya egresó
 */
export const calcularVigencia = (anioIngreso, prefijo = null) => {
  // Los estudiantes siempre entran el 1 de septiembre
  const fechaIngresoStr = `${anioIngreso}-09-01`
  const fechaIngresoObj = new Date(`${anioIngreso}-09-01T00:00:00`)

  // Determinar plan de estudios según el año de ingreso
  const planEstudios = anioIngreso >= 2024 ? 'nuevo' : 'antiguo'
  const mesesLimite = planEstudios === 'nuevo' ? 40 : 44

  // Fecha estimada de egreso
  const fechaEgresoObj = new Date(fechaIngresoObj)
  fechaEgresoObj.setMonth(fechaEgresoObj.getMonth() + mesesLimite)
  const fechaEgresoStr = fechaEgresoObj.toISOString().split('T')[0]

  const fechaActual = new Date()
  const esEgresado = fechaActual > fechaEgresoObj

  // Calcular meses transcurridos
  let mesesDesdeIngreso = (fechaActual.getFullYear() - fechaIngresoObj.getFullYear()) * 12
  mesesDesdeIngreso -= fechaIngresoObj.getMonth()
  mesesDesdeIngreso += fechaActual.getMonth()

  const tipoSuperior = prefijo && CARRERAS_MAP[prefijo] ? CARRERAS_MAP[prefijo].tipo_superior : 'Ingeniería / Licenciatura'
  const nivelActual = mesesDesdeIngreso > 24 ? tipoSuperior : 'TSU'

  return {
    planEstudios,
    mesesLimite,
    fechaIngreso: fechaIngresoStr,
    fechaEgreso: fechaEgresoStr,
    esEgresado,
    nivelActual
  }
}

// ============================================
// GESTIÓN DE CONTRASEÑA
// ============================================

/**
 * Reenviar email de verificación (estudiantes)
 */
export const resendVerificationEmail = async (email) => {
  const response = await api.post('/email/verification-notification-estudiante', { email })
  return response.data
}

/**
 * Reenviar código de verificación (admin)
 */
export const resendAdminVerificationCode = async () => {
  const response = await api.post('/email/verification-notification-admin')
  return response.data
}

/**
 * Olvidé mi contraseña
 */
export const forgotPassword = async (email) => {
  const response = await api.post('/forgot-password', { email })
  return response.data
}

/**
 * Restablecer contraseña
 */
export const resetPassword = async (data) => {
  const response = await api.post('/reset-password', {
    email: data.email,
    token: data.token,
    password: data.password,
    password_confirmation: data.password_confirmation
  })
  return response.data
}

/**
 * Cambiar contraseña
 */
export const changePassword = async (data) => {
  const response = await api.post('/change-password', {
    current_password: data.current_password,
    new_password: data.new_password,
    new_password_confirmation: data.new_password_confirmation
  })
  return response.data
}

// ============================================
// EXPORTS
// ============================================

export default {
  // Auth básica
  register,
  login,
  logout,
  verifyEmail,
  verifyAdminCode,
  getUser, // AGREGADO PARA EL ROUTER

  // Google OAuth
  getGoogleAuthUrl,
  loginWithGoogle,
  getCurrentUser,

  // Validación
  validateInstitutionalEmail,
  parseMatricula,
  getCarreraInfo,
  calcularVigencia,

  // Password
  resendVerificationEmail,
  resendAdminVerificationCode,
  forgotPassword,
  resetPassword,
  changePassword,

  // Utils
  getCsrfCookie
}