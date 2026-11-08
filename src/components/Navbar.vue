<!-- frontend/src/components/Navbar.vue -->
<template>
  <header class="navbar">
    <nav class="nav-container">
      <!-- Logo y nombre -->
      <div class="nav-brand">
        <img src="../assets/RU.png" alt="RedUT" class="nav-logo" />
        <span class="nav-title">RedUT</span>
      </div>

      <!-- Links de navegación -->
      <div class="nav-links">
        <RouterLink to="/" class="nav-link">Inicio</RouterLink>
        <RouterLink to="/acerca" class="nav-link"><strong>Acerca de</strong></RouterLink>
        <RouterLink to="/ayuda" class="nav-link">Ayuda</RouterLink>
        <RouterLink to="/faq" class="nav-link">FAQ</RouterLink>
      </div>

      <!-- Botones de acción -->
      <div class="nav-actions">
        <RouterLink to="/login" class="btn-nav-login">Iniciar Sesión</RouterLink>
        <RouterLink to="/register" class="btn-nav-register">Registrarse</RouterLink>
      </div>
    </nav>
  </header>
</template>

<script setup>
import { RouterLink, useRouter } from 'vue-router'

const router = useRouter()
const goHome = () => router.push('/')
</script>

<style scoped>
.navbar {
  background: rgba(5, 38, 28, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(0, 180, 157, 0.2);
  position: sticky;
  top: 0;
  left: 0; 
  right: 0; 
  width: 100%; 
  z-index: 1000;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

.nav-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* Logo y marca */
.nav-brand {
  display: flex;
  align-items: center;
  gap: 0.50rem;
  cursor: pointer;
}

.nav-logo {
  width: 50px;
  height: 50px;
  object-fit: contain;
  border-radius: 50px;
}

.nav-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #03837b;
  letter-spacing: -0.5px;
}

/* Links de navegación */
.nav-links {
  display: flex;
  gap: 2rem;
  align-items: center;
}

.nav-link {
  color: #c8e6d9;
  text-decoration: none;
  font-size: 0.95rem;
  font-weight: 500;
  transition: color 0.2s;
  position: relative;
}

.nav-link::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 0;
  width: 0;
  height: 2px;
  background: #03837b;
  transition: width 0.3s;
}

.nav-link:hover {
  color: #03837b;
}

.nav-link:hover::after {
  width: 100%;
}

/* Botones de acción */
.nav-actions {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.btn-nav-login,
.btn-nav-register {
  padding: 0.6rem 1.5rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.3s;
  cursor: pointer;
}

.btn-nav-login {
  color: #03837b;
  background: transparent;
  border: 1px solid rgba(0, 180, 157, 0.3);
}

.btn-nav-login:hover {
  background: rgba(0, 180, 157, 0.1);
  border-color: #03837b;
}

.btn-nav-register {
  color: white;
  background: #03837b;
  border: 1px solid #03837b;
  box-shadow: 0 2px 8px rgba(0, 180, 157, 0.3);
}

.btn-nav-register:hover {
  background: #00a088;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 180, 157, 0.4);
}

/* Responsive */
@media (max-width: 768px) {
  .nav-container {
    padding: 1rem;
  }

  .nav-links {
    display: none;
  }

  .nav-title {
    font-size: 1.25rem;
  }

  .nav-actions {
    gap: 0.5rem;
  }

  .btn-nav-login,
  .btn-nav-register {
    padding: 0.5rem 1rem;
    font-size: 0.85rem;
  }
}
</style>


