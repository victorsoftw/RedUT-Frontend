<!-- frontend/src/components/Footer.vue -->
<template>
  <footer class="footer">
    <div class="footer-container">
      
      <!-- Sección principal con links -->
      <div class="footer-content">
        
        <!-- Columna 1: Sobre RedUT -->
        <div class="footer-column">
          <h4 class="footer-title">RedUT</h4>
          <p class="footer-description">
            Red social universitaria de la Universidad Tecnológica de la Costa
          </p>
          <div class="footer-logo">
            <img src="../assets/Logo_RedUT.png" alt="RedUT" class="footer-logo-img" />
          </div>
        </div>

        <!-- Columna 2: Enlaces rápidos -->
        <div class="footer-column">
          <h4 class="footer-title">Enlaces</h4>
          <ul class="footer-links">
            <li><a href="#acerca" class="footer-link">Acerca de</a></li>
            <li><a href="#ayuda" class="footer-link">Ayuda</a></li>
            <li><a href="#faq" class="footer-link">FAQ</a></li>
          </ul>
        </div>

        <!-- Columna 3: Legal -->
        <div class="footer-column">
          <h4 class="footer-title">Legal</h4>
          <ul class="footer-links">
            <li><a href="#terminos" class="footer-link">Términos de uso</a></li>
            <li><a href="#privacidad" class="footer-link">Política de privacidad</a></li>
            <li><a href="#cookies" class="footer-link">Cookies</a></li>
          </ul>
        </div>

        <!-- Columna 4: Contacto -->
        <div class="footer-column">
          <h4 class="footer-title">Contacto</h4>
          <ul class="footer-links">
            <li class="footer-contact">
              <span class="contact-icon">📧</span>
              <span>la.redut.01@gmail.com</span>
            </li>
            <li class="footer-contact">
              <span class="contact-icon">📍</span>
              <span>Santiago Ixcuintla, Nayarit</span>
            </li>
          </ul>
        </div>

      </div>

      <!-- Separador -->
      <div class="footer-divider"></div>

      <!-- Copyright -->
      <div class="footer-bottom">
        <p class="footer-copyright">
          © {{ currentYear }} RedUT - Universidad Tecnológica de la Costa. Todos los derechos reservados.
        </p>
        <p class="footer-credits">
          Una iniciativa de la Universidad Tecnológica de la Costa - DITI
        </p>
      </div>

    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue'

const currentYear = computed(() => new Date().getFullYear())
</script>

<style scoped>
.footer {
  background: rgba(5, 38, 28, 0.95);
  backdrop-filter: blur(10px);
  border-top: 1px solid rgba(0, 180, 157, 0.2);
  color: #c8e6d9;
  margin-top: auto;
}

.footer-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 3rem 2rem 2rem;
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 3rem;
  margin-bottom: 2rem;
}

.footer-column {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.footer-title {
  color: #00b49d;
  font-size: 1.1rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.footer-description {
  color: #b8e6d5;
  font-size: 0.9rem;
  line-height: 1.6;
}

.footer-logo {
  margin-top: 1rem;
}

.footer-logo-img {
  width: 60px;
  height: auto;
  opacity: 0.8;
}

.footer-links {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.footer-link {
  color: #c8e6d9;
  text-decoration: none;
  font-size: 0.9rem;
  transition: all 0.2s;
  display: inline-block;
}

.footer-link:hover {
  color: #00b49d;
  transform: translateX(5px);
}

.footer-contact {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: #c8e6d9;
  font-size: 0.9rem;
}

.contact-icon {
  font-size: 1.1rem;
}

.footer-divider {
  height: 1px;
  background: linear-gradient(
    to right,
    transparent,
    rgba(0, 180, 157, 0.3),
    transparent
  );
  margin: 2rem 0;
}

.footer-bottom {
  text-align: center;
}

.footer-copyright {
  color: #b8e6d5;
  font-size: 0.85rem;
  margin-bottom: 0.5rem;
}

.footer-credits {
  color: #00b49d;
  font-size: 0.8rem;
  font-weight: 500;
}

/* Responsive */
@media (max-width: 768px) {
  .footer-container {
    padding: 2rem 1rem 1.5rem;
  }

  .footer-content {
    grid-template-columns: 1fr;
    gap: 2rem;
  }

  .footer-column {
    text-align: center;
  }

  .footer-logo {
    display: flex;
    justify-content: center;
  }

  .footer-links {
    align-items: center;
  }

  .footer-contact {
    justify-content: center;
  }
}
</style>