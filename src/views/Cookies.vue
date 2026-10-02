<template>
  <section class="page-section">
    <h1>Política de Cookies</h1>
    <p class="date"><strong>Fecha de última actualización:</strong> 1 de octubre de 2025</p>

    <div class="content">

      <div class="section-block">
        <h2>1. ¿Qué son las cookies?</h2>
        <p>Las cookies son pequeños archivos de texto que los sitios web almacenan en tu navegador cuando los visitas. Se utilizan ampliamente para hacer que los sitios web funcionen correctamente, de manera más eficiente, y para proporcionar información a los propietarios del sitio.</p>
        <p>RedUT utiliza cookies y tecnologías similares (como el almacenamiento local del navegador) para garantizar el funcionamiento de la plataforma, mejorar tu experiencia y recordar tus preferencias de sesión.</p>
      </div>

      <div class="section-block">
        <h2>2. Tipos de cookies que utilizamos</h2>

        <div class="cookie-table">
          <div class="cookie-row header">
            <span>Tipo</span>
            <span>Propósito</span>
            <span>Duración</span>
            <span>Eliminable</span>
          </div>

          <div class="cookie-row">
            <span class="tag essential">Esenciales</span>
            <span>Permiten la autenticación de sesión y el correcto funcionamiento de la plataforma. Sin estas cookies RedUT no puede operar.</span>
            <span>Sesión / 30 días</span>
            <span class="no">No</span>
          </div>

          <div class="cookie-row">
            <span class="tag functional">Funcionales</span>
            <span>Guardan tus preferencias de configuración como tema (claro/oscuro), idioma y filtros seleccionados para mejorar tu experiencia.</span>
            <span>Hasta 1 año</span>
            <span class="yes">Sí</span>
          </div>

          <div class="cookie-row">
            <span class="tag analytics">Analíticas</span>
            <span>Nos permiten entender cómo los usuarios utilizan la plataforma: páginas más visitadas, tiempo de sesión y errores encontrados. Los datos son anónimos.</span>
            <span>Hasta 2 años</span>
            <span class="yes">Sí</span>
          </div>

        </div>
      </div>

      <div class="section-block">
        <h2>3. Cookies específicas de RedUT</h2>

        <div class="specific-table">
          <div class="spec-row header">
            <span>Nombre</span>
            <span>Proveedor</span>
            <span>Propósito</span>
            <span>Duración</span>
          </div>
          <div class="spec-row">
            <code>redut_session</code>
            <span>RedUT</span>
            <span>Mantiene la sesión autenticada del usuario</span>
            <span>2 horas / renovable</span>
          </div>
          <div class="spec-row">
            <code>XSRF-TOKEN</code>
            <span>RedUT</span>
            <span>Protección contra ataques de falsificación de solicitud (CSRF)</span>
            <span>Sesión del navegador</span>
          </div>
          <div class="spec-row">
            <code>redut_prefs</code>
            <span>RedUT</span>
            <span>Preferencias de interfaz (tema, filtros guardados)</span>
            <span>1 año</span>
          </div>
          <div class="spec-row">
            <code>redut_anon_quota</code>
            <span>RedUT</span>
            <span>Control del límite de mensajes anónimos por día</span>
            <span>24 horas</span>
          </div>
        </div>
      </div>

      <div class="section-block">
        <h2>4. ¿RedUT usa cookies de terceros?</h2>
        <p>En su versión actual, RedUT no incluye rastreadores de terceros ni redes de publicidad. Todas las cookies pertenecen exclusivamente a los dominios operados por RedUT. En el futuro, si se incorporan servicios analíticos de terceros (como Google Analytics), esta política será actualizada con anticipación.</p>
      </div>

      <div class="section-block">
        <h2>5. ¿Cómo puedo gestionar o eliminar las cookies?</h2>
        <p>Puedes controlar y eliminar las cookies desde la configuración de tu navegador. A continuación encontrarás instrucciones para los navegadores más comunes:</p>

        <div class="browser-list">
          <div class="browser-item">
            <strong>Google Chrome</strong>
            <span>Configuración → Privacidad y seguridad → Cookies y otros datos de sitios</span>
          </div>
          <div class="browser-item">
            <strong>Mozilla Firefox</strong>
            <span>Opciones → Privacidad y seguridad → Cookies y datos del sitio</span>
          </div>
          <div class="browser-item">
            <strong>Safari</strong>
            <span>Preferencias → Privacidad → Gestionar datos de sitios web</span>
          </div>
          <div class="browser-item">
            <strong>Microsoft Edge</strong>
            <span>Configuración → Privacidad, búsqueda y servicios → Cookies y permisos del sitio</span>
          </div>
        </div>

        <div class="warning-box">
          ⚠️ <strong>Importante:</strong> Deshabilitar las cookies esenciales impedirá el correcto funcionamiento de RedUT. No podrás iniciar sesión ni usar las funciones principales de la plataforma.
        </div>
      </div>

      <div class="section-block">
        <h2>6. Tu consentimiento</h2>
        <p>Al usar RedUT, aceptas el uso de cookies esenciales necesarias para el funcionamiento de la plataforma. Las cookies funcionales y analíticas solo se activan con tu consentimiento explícito, el cual puedes gestionar desde <em>Configuración → Privacidad</em> dentro de la aplicación.</p>
        <p>Tienes derecho a retirar tu consentimiento en cualquier momento sin que ello afecte a la licitud del tratamiento basado en el consentimiento previo a su retirada.</p>
      </div>

      <div class="section-block">
        <h2>7. Cambios en esta política</h2>
        <p>RedUT puede actualizar esta Política de Cookies periódicamente para reflejar cambios tecnológicos, legales o de servicio. Te notificaremos de cambios importantes a través de la plataforma. La fecha de última actualización siempre aparecerá al inicio de este documento.</p>
      </div>

      <div class="section-block">
        <h2>8. Contacto</h2>
        <p>Si tienes preguntas sobre el uso de cookies en RedUT, puedes contactarnos en: <strong>contacto@redut.com.mx</strong></p>
      </div>

    </div>
  </section>
</template>

<style scoped>
.page-section {
  max-width: 1000px;
  margin: 3rem auto;
  padding: 2rem;
  background: #03837b;
  border-radius: 12px;
  color: white;
  line-height: 1.7;
}

h1 {
  color: white;
  font-size: 1.9rem;
  margin-bottom: 0.25rem;
}

.date {
  color: #b2dfdb;
  font-size: 0.9rem;
  margin-bottom: 2rem;
}

.content {
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
}

.section-block {
  background: #015f59;
  border-radius: 10px;
  padding: 1.5rem;
}

.section-block h2 {
  color: #80cbc4;
  font-size: 1rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 1rem;
}

.section-block p {
  font-size: 0.93rem;
  color: #d4edea;
  margin-bottom: 0.75rem;
}

.section-block p:last-child {
  margin-bottom: 0;
}

/* Cookie table */
.cookie-table,
.specific-table {
  display: flex;
  flex-direction: column;
  gap: 0;
  border-radius: 8px;
  overflow: hidden;
  font-size: 0.88rem;
}

.cookie-row,
.spec-row {
  display: grid;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #027068;
}

.cookie-row { grid-template-columns: 120px 1fr 130px 80px; }
.spec-row { grid-template-columns: 160px 90px 1fr 150px; }

.cookie-row.header,
.spec-row.header {
  background: #027068;
  font-weight: 700;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #80cbc4;
}

.cookie-row:last-child,
.spec-row:last-child {
  border-bottom: none;
}

.cookie-row:not(.header),
.spec-row:not(.header) {
  background: #01504b;
  color: #d4edea;
  align-items: start;
}

.tag {
  display: inline-block;
  border-radius: 6px;
  padding: 0.2rem 0.6rem;
  font-weight: 700;
  font-size: 0.8rem;
  align-self: start;
}

.essential { background: #b71c1c; color: #fff; }
.functional { background: #1565c0; color: #fff; }
.analytics  { background: #6a1b9a; color: #fff; }

.yes { color: #80cbc4; font-weight: 700; }
.no  { color: #ef9a9a; font-weight: 700; }

code {
  font-family: 'Courier New', monospace;
  background: #027068;
  padding: 0.15rem 0.45rem;
  border-radius: 4px;
  font-size: 0.83rem;
  color: #b2dfdb;
  align-self: start;
}

/* Browser list */
.browser-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin: 1rem 0;
}

.browser-item {
  background: #027068;
  border-radius: 8px;
  padding: 0.6rem 1rem;
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  flex-wrap: wrap;
  font-size: 0.88rem;
}

.browser-item strong {
  color: #ffffff;
  white-space: nowrap;
}

.browser-item span {
  color: #b2dfdb;
}

/* Warning */
.warning-box {
  background: #7f3b0020;
  border: 1px solid #f97316;
  border-radius: 8px;
  padding: 1rem;
  font-size: 0.88rem;
  color: #ffd09e;
  margin-top: 1rem;
}

@media (max-width: 700px) {
  .cookie-row { grid-template-columns: 1fr 1fr; }
  .spec-row { grid-template-columns: 1fr 1fr; }
  .cookie-row.header span:nth-child(3),
  .cookie-row.header span:nth-child(4),
  .spec-row.header span:nth-child(3),
  .spec-row.header span:nth-child(4) {
    display: none;
  }
  .cookie-row span:nth-child(3),
  .cookie-row span:nth-child(4),
  .spec-row span:nth-child(3),
  .spec-row span:nth-child(4) {
    display: none;
  }
}
</style>
