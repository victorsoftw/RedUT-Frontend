<template>
  <div class="page-bg">
    <div class="page-section">
      <h1>Política de Cookies</h1>
      <p class="intro">
        <strong>RedUT</strong> utiliza cookies y tecnologías de almacenamiento local para
        garantizar el funcionamiento seguro de la plataforma y mejorar tu experiencia.
        Aquí te explicamos exactamente qué usamos y por qué.
      </p>

      <div class="legal-group">
        <h2>1. ¿Qué son las cookies?</h2>
        <p>
          Las cookies son pequeños archivos de texto que se almacenan en tu navegador
          cuando visitas un sitio web. Permiten que el sitio recuerde información entre
          visitas, como tu sesión activa o tus preferencias de configuración.
          RedUT también utiliza el <strong>almacenamiento local</strong> del navegador
          (<em>localStorage</em>) para guardar preferencias que no necesitan enviarse
          al servidor en cada petición.
        </p>
      </div>

      <div class="legal-group">
        <h2>2. Cookies esenciales</h2>
        <p>
          Estas cookies son necesarias para que RedUT funcione correctamente.
          <strong>No pueden desactivarse</strong> ya que son indispensables para la
          autenticación y la seguridad de tu cuenta.
        </p>
        <div class="cookie-table">
          <div class="cookie-row cookie-header">
            <span>Nombre</span>
            <span>Proveedor</span>
            <span>Propósito</span>
            <span>Duración</span>
          </div>
          <div class="cookie-row">
            <span class="cookie-name">redut_session</span>
            <span>RedUT (Laravel)</span>
            <span>Mantiene tu sesión autenticada de forma segura mediante Laravel Sanctum</span>
            <span>Sesión / según configuración de seguridad</span>
          </div>
          <div class="cookie-row">
            <span class="cookie-name">XSRF-TOKEN</span>
            <span>RedUT (Laravel)</span>
            <span>Protección contra ataques CSRF (falsificación de solicitudes entre sitios)</span>
            <span>Sesión</span>
          </div>
        </div>
      </div>

      <div class="legal-group">
        <h2>3. Almacenamiento local (localStorage)</h2>
        <p>
          RedUT utiliza el almacenamiento local de tu navegador para guardar preferencias
          de forma que mejoren tu experiencia sin necesidad de guardarlas en el servidor.
          Estos datos <strong>nunca se envían a terceros</strong> y residen únicamente en tu dispositivo.
        </p>
        <div class="cookie-table">
          <div class="cookie-row cookie-header">
            <span>Clave</span>
            <span>Propósito</span>
            <span>Duración</span>
          </div>
          <div class="cookie-row cookie-row--3col">
            <span class="cookie-name">access_token</span>
            <span>Token de acceso que mantiene tu sesión iniciada en la aplicación</span>
            <span>Hasta que cierres sesión</span>
          </div>
          <div class="cookie-row cookie-row--3col">
            <span class="cookie-name">user</span>
            <span>Datos básicos de tu perfil (nombre, usuario, foto) para mostrarlos sin volver a pedirlos al servidor</span>
            <span>Hasta que cierres sesión</span>
          </div>
          <div class="cookie-row cookie-row--3col">
            <span class="cookie-name">last_events_viewed</span>
            <span>Recuerda cuándo revisaste los eventos para marcar los nuevos</span>
            <span>Permanente (hasta limpiar datos del navegador)</span>
          </div>
          <div class="cookie-row cookie-row--3col">
            <span class="cookie-name">redut_cookie_consent</span>
            <span>Recuerda que ya viste el aviso de cookies para no volver a mostrártelo</span>
            <span>Permanente (hasta limpiar datos del navegador)</span>
          </div>
          <div class="cookie-row cookie-row--3col">
            <span class="cookie-name">redut_device_id</span>
            <span>Identificador aleatorio de este navegador para reconocer tus dispositivos y avisarte solo cuando alguien entra desde uno nuevo</span>
            <span>Permanente (hasta limpiar datos del navegador)</span>
          </div>
          <div class="cookie-row cookie-row--3col">
            <span class="cookie-name">theme</span>
            <span>Guarda tu preferencia de tema visual (claro/oscuro) si usas la opción del sistema</span>
            <span>Permanente</span>
          </div>
        </div>
      </div>

      <div class="legal-group">
        <h2>4. ¿Usamos cookies analíticas o de publicidad?</h2>
        <p>
          <strong>No.</strong> RedUT no utiliza cookies analíticas, de publicidad ni de rastreo.
          No mostramos anuncios de terceros ni vendemos datos a redes publicitarias.
        </p>
        <p>
          Para conocer el uso general del sitio (por ejemplo, cuántas visitas recibe) podemos
          usar estadísticas agregadas de nuestro proveedor de infraestructura, Cloudflare,
          que <strong>no usan cookies ni identifican a usuarios individuales</strong>.
        </p>
      </div>

      <div class="legal-group">
        <h2>5. Cookies de terceros</h2>
        <p>
          RedUT se sirve a través de <strong>Cloudflare</strong>, que puede establecer cookies
          técnicas de seguridad (por ejemplo, <code>__cf_bm</code>) para proteger el sitio contra
          tráfico automatizado. Son estrictamente necesarias y no se usan para publicidad.
          Más información en la
          <a href="https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/" target="_blank" rel="noopener noreferrer">
            documentación de cookies de Cloudflare
          </a>.
        </p>
      </div>

      <div class="legal-group">
        <h2>6. ¿Cómo gestionar o eliminar las cookies?</h2>
        <p>
          Puedes gestionar las cookies desde la configuración de tu navegador. Ten en cuenta
          que bloquear las cookies esenciales impedirá el funcionamiento de RedUT:
        </p>
        <div class="browser-grid">
          <a class="browser-item" href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener">
            <span class="browser-icon">🌐</span>
            <span>Google Chrome</span>
          </a>
          <a class="browser-item" href="https://support.mozilla.org/es/kb/habilitar-y-deshabilitar-cookies-sitios-web" target="_blank" rel="noopener">
            <span class="browser-icon">🦊</span>
            <span>Mozilla Firefox</span>
          </a>
          <a class="browser-item" href="https://support.apple.com/es-es/guide/safari/sfri11471/mac" target="_blank" rel="noopener">
            <span class="browser-icon">🧭</span>
            <span>Safari</span>
          </a>
          <a class="browser-item" href="https://support.microsoft.com/es-es/windows/eliminar-y-administrar-cookies-168dab11-0753-043d-7c16-ede5947fc64d" target="_blank" rel="noopener">
            <span class="browser-icon">🔵</span>
            <span>Microsoft Edge</span>
          </a>
        </div>
        <p style="margin-top:0.8rem;">
          También puedes revocar tu consentimiento en cualquier momento limpiando los datos
          del sitio en tu navegador. El banner de cookies volverá a aparecer en tu próxima visita.
        </p>
      </div>

      <div class="legal-group">
        <h2>7. Consentimiento</h2>
        <p>
          Al hacer clic en <strong>"Aceptar todas"</strong> en el banner de cookies, consientes
          el uso de cookies analíticas además de las esenciales. Si eliges <strong>"Solo esenciales"</strong>,
          únicamente se usarán las cookies estrictamente necesarias para el funcionamiento de la plataforma.
          Tu elección se guarda en el almacenamiento local de tu navegador.
        </p>
      </div>

      <div class="legal-group">
        <h2>8. Contacto</h2>
        <p>
          Si tienes preguntas sobre el uso de cookies en RedUT, contáctanos en:
          <a href="mailto:contacto@redut.com.mx">contacto@redut.com.mx</a>.
        </p>
        <p class="update-date">Última actualización: Noviembre 2026</p>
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

.legal-group {
  background: #015f59;
  border-radius: 12px;
  padding: 1.5rem 1.8rem;
  margin-bottom: 1.2rem;
}

.legal-group h2 {
  color: #80cbc4;
  font-size: 0.95rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 0.9rem;
  font-weight: 700;
}

.legal-group p {
  color: #e0f2ef;
  margin-bottom: 0.8rem;
  font-size: 0.97rem;
  line-height: 1.7;
}

.legal-group p:last-child { margin-bottom: 0; }

.legal-group a {
  color: #80cbc4;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.cookie-table {
  margin-top: 0.5rem;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(128, 203, 196, 0.2);
}

.cookie-row {
  display: grid;
  grid-template-columns: 160px 130px 1fr 150px;
  gap: 0;
  border-bottom: 1px solid rgba(128, 203, 196, 0.12);
}

.cookie-row--3col {
  grid-template-columns: 200px 1fr 160px;
}

.cookie-row:last-child { border-bottom: none; }

.cookie-header {
  background: rgba(0, 0, 0, 0.3);
}

.cookie-row > span {
  padding: 0.6rem 0.8rem;
  font-size: 0.88rem;
  color: #c5e6e0;
  line-height: 1.5;
  border-right: 1px solid rgba(128, 203, 196, 0.1);
}

.cookie-row > span:last-child { border-right: none; }

.cookie-header > span {
  color: #80cbc4;
  font-weight: 700;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.cookie-name {
  font-family: monospace;
  font-size: 0.82rem !important;
  color: #80cbc4 !important;
  word-break: break-all;
}

.browser-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 0.6rem;
  margin-top: 0.5rem;
}

.browser-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
  padding: 0.9rem;
  text-decoration: none;
  color: #e0f2ef;
  font-size: 0.85rem;
  text-align: center;
  transition: background 0.2s;
}

.browser-item:hover {
  background: rgba(128, 203, 196, 0.15);
  color: #80cbc4;
}

.browser-icon { font-size: 1.4rem; }

.update-date {
  color: #80cbc4;
  font-size: 0.85rem;
  font-style: italic;
}

@media (max-width: 700px) {
  .cookie-row {
    grid-template-columns: 1fr;
  }
  .cookie-row > span {
    border-right: none;
    border-bottom: 1px solid rgba(128, 203, 196, 0.1);
  }
  .cookie-row > span:last-child { border-bottom: none; }
  .cookie-header { display: none; }
  .cookie-row--3col { grid-template-columns: 1fr; }
}
</style>
