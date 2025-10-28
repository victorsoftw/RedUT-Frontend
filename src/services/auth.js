// src/services/auth.js
import api from './api';

// Registro
export function register(payload) {
  // payload debe incluir: nombre, username, email, password, password_confirmation, direccion_academica_id, carrera_id
  return api.post('/register', payload);
}

// Login (usuario)
export function login(payload) {
  // payload: { email, password }
  return api.post('/login', payload);
}

// Login admin: solicitará código (si tu backend lo devuelve)
export function loginAdmin(payload) {
  // payload: { email, password }
  return api.post('/login', payload);
}

// Verificar codigo admin -> obtiene token
export function verifyAdminCode(payload) {
  // payload: { email, code }  (ruta /admin/verify-code o /login-admin/verify-code según tu ruta)
  return api.post('/admin/verify-code', payload);
}

// Logout (usa token en header)
export function logout() {
  return api.post('/logout');
}

// Reenviar email verificación (protegido, necesita token)
export function resendVerification() {
  return api.post('/email/verification-notification');
}

// Verificar email (este lo abre el usuario desde el browser; tu backend ya tiene la ruta GET)
export function uploadProfileFoto(formData) {
  // formData = new FormData(); formData.append('foto', file);
  return api.post('/perfil/foto', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
}

export default { register, login, verifyAdminCode, logout, resendVerification, uploadProfileFoto };
