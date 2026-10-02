<template>
  <section class="page-section">
    <h1>Contacto</h1>
    <p class="intro">Estamos aquí para ayudarte. Elige el canal que mejor se adapte a tu necesidad.</p>

    <div class="contact-grid">

      <div class="contact-card primary">
        <div class="card-icon">✉️</div>
        <h2>Correo de soporte</h2>
        <p>Para reportar problemas técnicos, solicitudes de administración, consultas sobre privacidad o cualquier asunto relacionado con tu cuenta.</p>
        <div class="contact-value">contacto@redut.com.mx</div>
        <span class="badge">Respuesta en 1–3 días hábiles</span>
      </div>

      <div class="contact-card">
        <div class="card-icon">📋</div>
        <h2>Reportes y moderación</h2>
        <p>Si necesitas reportar contenido inapropiado, cuentas falsas o comportamientos que violan las normas de la comunidad, usa la función de reporte integrada en la plataforma.</p>
        <div class="instructions">
          <span>① Abre la publicación o perfil</span>
          <span>② Toca los tres puntos ⋮</span>
          <span>③ Selecciona "Reportar"</span>
        </div>
      </div>

      <div class="contact-card">
        <div class="card-icon">🏫</div>
        <h2>Administradores universitarios</h2>
        <p>Si representas a una Universidad Tecnológica y deseas incorporar tu institución a RedUT, o necesitas soporte como coordinador o administrador institucional, contáctanos directamente.</p>
        <div class="contact-value">contacto@redut.com.mx</div>
        <p class="note">Indica tu nombre, cargo e institución en el correo.</p>
      </div>

    </div>

    <div class="social-section">
      <h2>Síguenos en redes sociales</h2>
      <p>Mantente informado sobre actualizaciones, mejoras y noticias de la plataforma.</p>
      <div class="social-grid">
        <a href="https://facebook.com/RedUT" target="_blank" rel="noopener noreferrer" class="social-btn facebook">
          <span class="social-icon">📘</span>
          <span>Facebook</span>
        </a>
        <a href="https://instagram.com/RedUT" target="_blank" rel="noopener noreferrer" class="social-btn instagram">
          <span class="social-icon">📸</span>
          <span>Instagram</span>
        </a>
        <a href="https://x.com/RedUT" target="_blank" rel="noopener noreferrer" class="social-btn twitter">
          <span class="social-icon">🐦</span>
          <span>X (Twitter)</span>
        </a>
      </div>
    </div>

    <div class="faq-link">
      <p>Antes de escribirnos, consulta nuestro <a href="/faq">centro de preguntas frecuentes</a> — es probable que ya tengamos la respuesta que buscas.</p>
    </div>

  </section>
</template>

<style scoped>
.page-section {
  max-width: 1000px;
  margin: 3rem auto;
  padding: 2rem;
  color: #e0f2ef;
  line-height: 1.7;
}

h1 {
  color: #ffffff;
  font-size: 1.9rem;
  margin-bottom: 0.5rem;
}

.intro {
  color: #b2dfdb;
  font-size: 1.05rem;
  margin-bottom: 2rem;
}

.contact-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2.5rem;
}

.contact-card {
  background: #015f59;
  border-radius: 14px;
  padding: 1.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.contact-card.primary {
  border: 2px solid #027068;
}

.card-icon {
  font-size: 2rem;
}

.contact-card h2 {
  color: #80cbc4;
  font-size: 1rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 0;
}

.contact-card p {
  font-size: 0.92rem;
  color: #d4edea;
  margin: 0;
}

.contact-value {
  background: #027068;
  border-radius: 8px;
  padding: 0.6rem 1rem;
  font-weight: 700;
  color: #ffffff;
  font-size: 0.95rem;
  letter-spacing: 0.5px;
  text-align: center;
}

.badge {
  background: #03837b33;
  border: 1px solid #03837b;
  color: #80cbc4;
  border-radius: 20px;
  padding: 0.3rem 0.85rem;
  font-size: 0.8rem;
  text-align: center;
  align-self: flex-start;
}

.instructions {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  background: #027068;
  border-radius: 8px;
  padding: 0.75rem 1rem;
}

.instructions span {
  font-size: 0.88rem;
  color: #d4edea;
}

.note {
  font-style: italic;
  font-size: 0.85rem !important;
  color: #80cbc4 !important;
}

/* Social section */
.social-section {
  background: #015f59;
  border-radius: 14px;
  padding: 2rem;
  text-align: center;
  margin-bottom: 1.5rem;
}

.social-section h2 {
  color: #80cbc4;
  font-size: 1.1rem;
  margin-bottom: 0.5rem;
}

.social-section p {
  color: #b2dfdb;
  font-size: 0.93rem;
  margin-bottom: 1.5rem;
}

.social-grid {
  display: flex;
  justify-content: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.social-btn {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.75rem 1.5rem;
  border-radius: 10px;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.95rem;
  transition: transform 0.2s, opacity 0.2s;
  color: #ffffff;
}

.social-btn:hover {
  transform: translateY(-3px);
  opacity: 0.9;
}

.facebook { background: #1877f2; }
.instagram { background: #e1306c; }
.twitter   { background: #1da1f2; }

.social-icon {
  font-size: 1.2rem;
}

/* FAQ link */
.faq-link {
  text-align: center;
  font-size: 0.9rem;
  color: #b2dfdb;
  padding: 1rem;
}

.faq-link a {
  color: #80cbc4;
  font-weight: 600;
  text-decoration: underline;
}

@media (max-width: 600px) {
  .contact-grid {
    grid-template-columns: 1fr;
  }
  .social-grid {
    flex-direction: column;
    align-items: center;
  }
}
</style>
