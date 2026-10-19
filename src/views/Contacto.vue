<template>
  <div class="page-bg">
    <div class="page-section">
      <h1>Contacto</h1>
      <p class="intro">
        Estamos aquí para ayudarte. Elige el canal que mejor se adapte a tu necesidad.
      </p>

      <div class="contact-grid">

        <div class="contact-card primary">
          <div class="card-icon">✉️</div>
          <h2>Correo de soporte</h2>
          <p>
            Para reportar problemas técnicos, solicitudes de administración, consultas sobre
            privacidad, ejercicio de derechos ARCO o cualquier asunto relacionado con tu cuenta.
          </p>
          <div class="contact-value">contacto@redut.com.mx</div>
          <span class="badge">Respuesta en 1–3 días hábiles</span>
        </div>

        <div class="contact-card">
          <div class="card-icon">📋</div>
          <h2>Reportes y moderación</h2>
          <p>
            Si necesitas reportar contenido inapropiado, cuentas falsas o comportamientos
            que violan las normas de la comunidad, usa la función de reporte integrada en la plataforma.
          </p>
          <div class="instructions">
            <span>① Abre la publicación o perfil</span>
            <span>② Toca los tres puntos ⋮</span>
            <span>③ Selecciona "Reportar"</span>
            <span>④ El equipo de moderación revisará el caso</span>
          </div>
        </div>

        <div class="contact-card">
          <div class="card-icon">🏫</div>
          <h2>Administradores y coordinadores</h2>
          <p>
            Si eres coordinador, docente o administrador de la UTC y necesitas soporte institucional
            o tienes preguntas sobre el acceso de tu carrera a RedUT, contáctanos directamente.
          </p>
          <div class="contact-value">contacto@redut.com.mx</div>
          <p class="note">Indica tu nombre, cargo y carrera en el correo.</p>
        </div>

      </div>

      <!-- ARCO rights -->
      <div class="arco-section">
        <h2>Solicitudes de derechos ARCO</h2>
        <p>
          De conformidad con la <strong>Ley Federal de Protección de Datos Personales en Posesión
          de los Particulares (LFPDPPP)</strong>, puedes ejercer tus derechos de
          <strong>Acceso, Rectificación, Cancelación y Oposición</strong> sobre tus datos personales.
        </p>
        <div class="arco-info">
          <div class="arco-step">
            <span class="arco-num">1</span>
            <div>
              <strong>Envía un correo</strong>
              <span>a <a href="mailto:contacto@redut.com.mx">contacto@redut.com.mx</a> con el asunto <em>"Solicitud ARCO"</em></span>
            </div>
          </div>
          <div class="arco-step">
            <span class="arco-num">2</span>
            <div>
              <strong>Indica qué derecho ejerces</strong>
              <span>Acceso, Rectificación, Cancelación u Oposición</span>
            </div>
          </div>
          <div class="arco-step">
            <span class="arco-num">3</span>
            <div>
              <strong>Responderemos</strong>
              <span>en un plazo máximo de <strong>20 días hábiles</strong></span>
            </div>
          </div>
        </div>
      </div>

      <!-- FAQ hint -->
      <div class="faq-hint">
        <p>
          Antes de escribirnos, consulta nuestro
          <router-link to="/faq">Centro de Preguntas Frecuentes</router-link> y el
          <router-link to="/ayuda">Centro de Ayuda</router-link> —
          es probable que ya tengamos la respuesta que buscas.
        </p>
      </div>

    </div>
  </div>
</template>

<script setup>
// Sin lógica adicional
</script>

<style scoped>
.page-bg {
  background: #011f1c;
  min-height: calc(100vh - 60px);
  padding: 2.5rem 1rem 4rem;
}

.page-section {
  max-width: 900px;
  margin: 0 auto;
}

h1 {
  color: #ffffff;
  font-size: 1.9rem;
  margin-bottom: 0.6rem;
  font-weight: 700;
}

.intro {
  color: #b2dfdb;
  font-size: 1.05rem;
  margin-bottom: 2rem;
  line-height: 1.7;
}

/* Cards */
.contact-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.2rem;
  margin-bottom: 1.2rem;
}

.contact-card {
  background: #015f59;
  border-radius: 12px;
  padding: 1.6rem;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}

.contact-card.primary {
  border: 1px solid rgba(128, 203, 196, 0.3);
}

.card-icon {
  font-size: 1.9rem;
}

.contact-card h2 {
  color: #80cbc4;
  font-size: 0.92rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  margin: 0;
}

.contact-card p {
  font-size: 0.93rem;
  color: #c5e6e0;
  margin: 0;
  line-height: 1.6;
}

.contact-value {
  background: rgba(0, 0, 0, 0.25);
  border-radius: 8px;
  padding: 0.6rem 1rem;
  font-weight: 700;
  color: #80cbc4;
  font-size: 0.9rem;
  letter-spacing: 0.3px;
  text-align: center;
  font-family: monospace;
  word-break: break-all;
}

.badge {
  background: rgba(128, 203, 196, 0.1);
  border: 1px solid rgba(128, 203, 196, 0.3);
  color: #80cbc4;
  border-radius: 20px;
  padding: 0.3rem 0.85rem;
  font-size: 0.78rem;
  text-align: center;
  align-self: flex-start;
}

.instructions {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
  padding: 0.75rem 1rem;
}

.instructions span {
  font-size: 0.87rem;
  color: #c5e6e0;
}

.note {
  font-style: italic;
  font-size: 0.85rem !important;
  color: #80cbc4 !important;
}

/* ARCO section */
.arco-section {
  background: #015f59;
  border-radius: 12px;
  padding: 1.5rem 1.8rem;
  margin-bottom: 1.2rem;
}

.arco-section h2 {
  color: #80cbc4;
  font-size: 0.92rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  margin-bottom: 0.8rem;
}

.arco-section p {
  color: #c5e6e0;
  font-size: 0.93rem;
  line-height: 1.7;
  margin-bottom: 1rem;
}

.arco-info {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}

.arco-step {
  display: flex;
  gap: 0.9rem;
  align-items: flex-start;
}

.arco-num {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  min-width: 28px;
  background: #80cbc4;
  color: #013a36;
  border-radius: 50%;
  font-weight: 900;
  font-size: 0.85rem;
}

.arco-step strong {
  display: block;
  color: #e0f2ef;
  font-size: 0.9rem;
  margin-bottom: 0.1rem;
}

.arco-step span {
  color: #b2dfdb;
  font-size: 0.87rem;
  line-height: 1.5;
}

.arco-step a {
  color: #80cbc4;
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* FAQ hint */
.faq-hint {
  text-align: center;
  padding: 1rem;
}

.faq-hint p {
  color: #b2dfdb;
  font-size: 0.93rem;
  line-height: 1.7;
}

.faq-hint a {
  color: #80cbc4;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (max-width: 600px) {
  .contact-grid {
    grid-template-columns: 1fr;
  }
}
</style>
