<!-- frontend/src/components/Footer.vue -->
<template>
  <footer class="footer">
    <div class="footer-container">

      <div class="footer-content">
        <!-- Columna 1 -->
        <!-- Columna 1 -->
        <div class="footer-column">
          <h4 class="footer-title">RedUT</h4>
          <p class="footer-description">
            Red social universitaria de las Universidades Tecnológicas de México
          </p>
          <div class="footer-logos">
            <div class="footer-logo">
              <img src="../assets/RU.png" alt="RedUT" class="footer-logo-img" />
            </div>
            <div class="footer-utc">
              <img src="../assets/logo_ut.png" alt="UT de la Costa" class="footer-utc-img" />
            </div>
            <div class="footer-utyp">
              <img src="../assets/LOGOUTYP.png" alt="UT de la Costa" class="footer-utyp-img" />
            </div>
          </div>
        </div>

        <!-- Columna 2 -->
        <div class="footer-column">
          <h4 class="footer-title">Enlaces</h4>
          <ul class="footer-links">
            <li><RouterLink to="/acerca" class="footer-link"><strong>Acerca de</strong></RouterLink></li>
            <li><RouterLink to="/ayuda" class="footer-link">Ayuda</RouterLink></li>
            <li><RouterLink to="/faq" class="footer-link">FAQ</RouterLink></li>
          </ul>
        </div>

        <!-- Columna 3 -->
        <div class="footer-column">
          <h4 class="footer-title">Legal</h4>
          <ul class="footer-links">
            <li><RouterLink to="/terminos" class="footer-link">Términos de uso</RouterLink></li>
            <li><RouterLink to="/privacidad" class="footer-link">Política de privacidad</RouterLink></li>
            <li><RouterLink to="/cookies" class="footer-link">Cookies</RouterLink></li>
            <li><RouterLink to="/aviso-legal" class="footer-link">Aviso legal</RouterLink></li>
          </ul>
        </div>

        <!-- Columna 4 -->
        <div class="footer-column">
          <h4 class="footer-title">Contacto</h4>
          <ul class="footer-links">
            <li>
              <p>contacto@redut.com.mx</p>
              <a href="https://mail.google.com/mail/u/0/#inbox" target="_blank" rel="noopener" class="contact-btn">✉️ Enviar correo</a>            
            </li>
            <!--
            <li>
              <a href="https://facebook.com/RedUT" target="_blank" class="footer-link">📘 Facebook</a>
            </li>
            <li>
              <a href="https://instagram.com/RedUT" target="_blank" class="footer-link">📸 Instagram</a>
            </li>
            <li>
              <a href="https://x.com/RedUT" target="_blank" class="footer-link">🐦 X (Twitter)</a>
            </li>
            -->
          </ul>
        </div>
      </div>

      <div class="footer-divider"></div>

      <div class="footer-bottom">
        <p>© {{ currentYear }} RedUT - Universidad Tecnológica de la Costa. Todos los derechos reservados.</p>
        <p class="footer-credits">Una iniciativa de DITI - Universidad Tecnológica de la Costa</p>
      </div>

    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const currentYear = computed(() => new Date().getFullYear())
const gmailComposeUrl = 'https://mail.google.com/mail/?view=cm&fs=1&to=la.redut.01@gmail.com'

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

.footer-logos {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-top: 1rem;
}

.footer-title {
  color: #03837b;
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
  border-radius: 60px;
}

.footer-utc-img{
  width: 80px;
  height: auto;
  opacity: 0.8;
}
.footer-utyp-img{
  width: 100px;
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
  color: #03837b;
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
  color: #03837b;
  font-size: 0.95rem;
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


