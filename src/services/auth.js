// frontend/src/services/auth.js
import api from './api'

// ==================== AUTENTICACIÓN ====================

// Registro tradicional
export function register(payload) {
  return api.post('/register', payload)
}

// Login tradicional
export function login(payload) {
  return api.post('/login', payload)
}

// Logout
export function logout() {
  return api.post('/logout')
}

// Verificar código de admin
export function verifyAdminCode(payload) {
  return api.post('/login-admin/verify-code', payload)
}

// ==================== GOOGLE OAUTH ====================

// Google OAuth - obtener URL de redirección
export function getGoogleAuthUrl() {
  return 'http://https://3e7b50622fa4.ngrok-free.app/api/auth/google'
}

// ==================== RECUPERACIÓN DE CONTRASEÑA ====================

// Olvidé mi contraseña
export function forgotPassword(payload) {
  return api.post('/forgot-password', payload)
}

// Resetear contraseña
export function resetPassword(payload) {
  return api.post('/reset-password', payload)
}

// ==================== VALIDACIÓN DE EMAIL ====================

// Validar email institucional (formato)
export function validateInstitutionalEmail(email) {
  const regex = /^al\d{2}-\d{3}-\d{4}@utdelacosta\.edu\.mx$/
  return regex.test(email)
}

// Extraer datos completos de matrícula
export function parseMatricula(email) {
  if (!validateInstitutionalEmail(email)) {
    return null
  }
  
  // Extraer: al05-023-0323@utdelacosta.edu.mx
  const match = email.match(/^(al\d{2})-(\d{3})-(\d{4})@/)
  if (!match) return null
  
  const prefijo = match[1]              // al05
  const numeroInscripcion = match[2]    // 023
  const bloqueAnio = match[3]           // 0323
  const anioIngreso = parseInt(bloqueAnio.substring(2, 4)) // 23
  const anioCompleto = 2000 + anioIngreso // 2023
  
  return {
    prefijo: prefijo,                    // al05
    carrera_codigo: prefijo.substring(2), // 05
    numero_inscripcion: numeroInscripcion, // 023
    anio_ingreso: anioIngreso,           // 23
    anio_completo: anioCompleto,         // 2023
    matricula_completa: `${prefijo.substring(2)}-${numeroInscripcion}-${bloqueAnio}`, // 05-023-0323
    username: `${prefijo}-${numeroInscripcion}-${bloqueAnio}` // al05-023-0323
  }
}

// Mapeo de carreras (según seeders)
export const CARRERAS_MAP = {
  'al01': {
    nombre: 'Administración',
    direccion: 'Dirección de Negocios'
  },
  'al02': {
    nombre: 'Agrobiotecnología',
    direccion: 'Dirección en Ciencias Agropecuarias'
  },
  'al03': {
    nombre: 'Mercadotecnia',
    direccion: 'Dirección de Negocios'
  },
  'al04': {
    nombre: 'Procesos Alimentarios',
    direccion: 'Dirección en Ciencias Agropecuarias'
  },
  'al05': {
    nombre: 'Tecnologías de la Información',
    direccion: 'Dirección de Tecnologías de la Información'
  },
  'al06': {
    nombre: 'Acuicultura',
    direccion: 'Dirección en Ciencias Agropecuarias'
  },
  'al07': {
    nombre: 'Turismo',
    direccion: 'Dirección de Negocios'
  },
  'al08': {
    nombre: 'Gastronomía',
    direccion: 'Dirección de Negocios'
  },
  'al09': {
    nombre: 'Contaduría',
    direccion: 'Dirección de Negocios'
  }
}

// Obtener información de carrera por prefijo
export function getCarreraInfo(prefijo) {
  return CARRERAS_MAP[prefijo] || null
}

// Calcular si es egresado (simulación frontend - backend tiene la verdad)
export function calcularVigencia(anioCompleto) {
  const fechaIngreso = new Date(anioCompleto, 8, 1) // 1 de septiembre
  const ahora = new Date()
  
  const meses = (ahora.getFullYear() - fechaIngreso.getFullYear()) * 12 + 
                (ahora.getMonth() - fechaIngreso.getMonth())
  
  const limite = anioCompleto >= 2024 ? 40 : 44
  const esEgresado = meses >= limite
  
  const fechaEgreso = new Date(fechaIngreso)
  fechaEgreso.setMonth(fechaEgreso.getMonth() + limite)
  
  return {
    esVigente: !esEgresado,
    esEgresado: esEgresado,
    fechaIngreso: fechaIngreso,
    fechaEgreso: fechaEgreso,
    planEstudios: anioCompleto >= 2024 ? 'nuevo' : 'antiguo',
    duracionMeses: limite
  }
}