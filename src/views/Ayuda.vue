<template>
  <div class="page-bg">
    <div class="page-section">
      <h1>Centro de Ayuda</h1>
      <p class="intro">
        Guías paso a paso para usar RedUT sin complicaciones. Si no encuentras lo que buscas,
        escríbenos a <a href="mailto:contacto@redut.com.mx">contacto@redut.com.mx</a>.
      </p>

      <!-- Registro y acceso -->
      <div class="help-group">
        <h2>🔐 Registro y acceso</h2>

        <div class="help-item">
          <h3>¿Cómo me registro en RedUT?</h3>
          <ol class="steps">
            <li>Entra a RedUT e ingresa tu <strong>correo institucional</strong> (<em>alXX-XXX-XXXX@utdelacosta.edu.mx</em>)</li>
            <li>Crea una contraseña segura o elige <strong>Continuar con Google</strong> si usas tu cuenta institucional de Google</li>
            <li>Revisa tu correo — recibirás un <strong>enlace de verificación</strong>; haz clic en él para activar tu cuenta</li>
            <li>Una vez verificado, tu matrícula y datos académicos se cargan automáticamente desde tu correo</li>
          </ol>
          <p class="note">⚠️ RedUT es exclusiva para estudiantes activos de la UTC. Solo se aceptan correos del dominio <strong>@utdelacosta.edu.mx</strong>.</p>
        </div>

        <div class="help-item">
          <h3>Olvidé mi contraseña</h3>
          <ol class="steps">
            <li>En la pantalla de inicio de sesión, haz clic en <strong>"¿Olvidaste tu contraseña?"</strong></li>
            <li>Ingresa tu correo institucional</li>
            <li>Revisa tu bandeja de entrada — recibirás un correo con un enlace para restablecer la contraseña</li>
            <li>El enlace caduca en <strong>60 minutos</strong>; si no llega, revisa la carpeta de spam</li>
          </ol>
        </div>

        <div class="help-item">
          <h3>Mi cuenta está bloqueada</h3>
          <p>
            Después de varios intentos fallidos, la cuenta se bloquea temporalmente por seguridad.
            Espera <strong>15 minutos</strong> e intenta de nuevo. Si sigues sin poder entrar,
            escríbenos a <a href="mailto:contacto@redut.com.mx">contacto@redut.com.mx</a>.
          </p>
        </div>

        <div class="help-item">
          <h3>¿Qué pasa cuando egreso?</h3>
          <p>
            Una semana después de tu fecha de graduación (según tu plan de estudios),
            tu cuenta pasa a estado <strong>"Egresado"</strong>: perdes el acceso,
            tus publicaciones y mensajes privados se eliminan automáticamente.
            Los mensajes que enviaste al chat universitario (UTC) permanecen como memoria histórica,
            pero aparecen con nombre <em>"Egresado"</em> y avatar genérico.
          </p>
        </div>
      </div>

      <!-- Perfil -->
      <div class="help-group">
        <h2>👤 Perfil y privacidad</h2>

        <div class="help-item">
          <h3>¿Cómo edito mi perfil?</h3>
          <ol class="steps">
            <li>Entra a tu perfil haciendo clic en tu foto de perfil o nombre</li>
            <li>Selecciona el botón <strong>"Editar perfil"</strong></li>
            <li>Actualiza tu foto, descripción, hobbies, estado sentimental, sitios web o redes externas</li>
            <li>Guarda los cambios</li>
          </ol>
          <p class="note">Tu <strong>carrera, dirección académica y universidad</strong> siempre serán visibles para todos; no pueden ocultarse.</p>
        </div>

        <div class="help-item">
          <h3>¿Cómo configuro la privacidad de mis datos?</h3>
          <ol class="steps">
            <li>Ve a <strong>Configuración → Privacidad</strong></li>
            <li>Elige qué campos mostrar u ocultar: nombre, matrícula, correo electrónico, fecha de cumpleaños, género, estado sentimental</li>
            <li>Guarda los cambios — se aplican de inmediato</li>
          </ol>
        </div>

        <div class="help-item">
          <h3>¿Cómo cambio mi contraseña?</h3>
          <ol class="steps">
            <li>Ve a <strong>Configuración → Seguridad</strong></li>
            <li>Ingresa tu contraseña actual y la nueva contraseña</li>
            <li>Confirma la nueva contraseña y guarda</li>
          </ol>
        </div>

        <div class="help-item">
          <h3>¿Cómo elimino mi cuenta?</h3>
          <ol class="steps">
            <li>Ve a <strong>Configuración → Eliminar cuenta</strong></li>
            <li>Lee el aviso: la eliminación es <strong>irreversible</strong> y borra todos tus datos, publicaciones y conversaciones</li>
            <li>Confirma tu contraseña y acepta la eliminación</li>
          </ol>
        </div>
      </div>

      <!-- Publicaciones -->
      <div class="help-group">
        <h2>📝 Publicaciones</h2>

        <div class="help-item">
          <h3>¿Cómo publico en RedUT?</h3>
          <ol class="steps">
            <li>En el inicio, haz clic en el campo <strong>"¿Qué hay de nuevo?"</strong></li>
            <li>Escribe tu publicación (máximo <strong>600 caracteres</strong>)</li>
            <li>Opcionalmente adjunta hasta <strong>4 imágenes</strong> (JPEG, PNG, WebP)</li>
            <li>Haz clic en <strong>Publicar</strong></li>
          </ol>
        </div>

        <div class="help-item">
          <h3>¿Cómo reporto contenido inapropiado?</h3>
          <ol class="steps">
            <li>En la publicación, comentario o perfil, toca los <strong>tres puntos ⋮</strong></li>
            <li>Selecciona <strong>"Reportar"</strong></li>
            <li>Elige el motivo del reporte</li>
            <li>El equipo de moderación revisará el caso y tomará las acciones correspondientes</li>
          </ol>
        </div>

        <div class="help-item">
          <h3>¿Por qué fue eliminada mi publicación?</h3>
          <p>
            Las publicaciones que infringen los <strong>Términos de Uso</strong> pueden ser eliminadas:
            contenido sexual, acoso, spam, lenguaje ofensivo, desinformación o suplantación de identidad.
            Si crees que fue un error, contáctanos en
            <a href="mailto:contacto@redut.com.mx">contacto@redut.com.mx</a>.
          </p>
        </div>
      </div>

      <!-- Mensajería -->
      <div class="help-group">
        <h2>💬 Mensajería</h2>

        <div class="help-item">
          <h3>¿Cómo envío un mensaje directo?</h3>
          <ol class="steps">
            <li>Entra al perfil del usuario que quieres contactar</li>
            <li>Haz clic en el botón <strong>"Mensaje"</strong></li>
            <li>La mensajería directa está disponible si ambos se siguen mutuamente (<em>seguimiento mutuo</em>)</li>
            <li>Si aún no se siguen, puedes enviar hasta <strong>2 mensajes de solicitud</strong> siempre que ese usuario tenga activada la opción de recibir solicitudes</li>
          </ol>
        </div>

        <div class="help-item">
          <h3>¿Qué es el Chat Universitario (UTC)?</h3>
          <p>
            El chat universitario es un espacio de mensajería grupal para toda la comunidad de la UTC.
            Cualquier estudiante activo puede participar. Los mensajes se preservan indefinidamente
            como memoria histórica de la comunidad, incluso después de que un usuario egrese
            (aparecerán como <em>"Egresado"</em>).
          </p>
          <p class="note">⚠️ Las mismas normas de conducta de la plataforma aplican en el chat universitario.</p>
        </div>

        <div class="help-item">
          <h3>¿Cómo bloqueo a un usuario?</h3>
          <ol class="steps">
            <li>Entra al perfil del usuario</li>
            <li>Toca los <strong>tres puntos ⋮</strong></li>
            <li>Selecciona <strong>"Bloquear usuario"</strong></li>
            <li>El usuario no podrá ver tu contenido ni interactuar contigo</li>
          </ol>
        </div>
      </div>

      <!-- MarketplaceUT -->
      <div class="help-group">
        <h2>🛒 MarketplaceUT</h2>

        <div class="help-item">
          <h3>¿Cómo publico un producto para vender?</h3>
          <ol class="steps">
            <li>Ve a la sección <strong>MarketplaceUT</strong></li>
            <li>Toca <strong>"Publicar producto"</strong></li>
            <li>Agrega título, descripción, precio (obligatorio) y hasta <strong>4 imágenes</strong></li>
            <li>Selecciona la categoría y publica</li>
          </ol>
          <p class="note">⚠️ La <strong>venta de alimentos y bebidas</strong> requiere autorización previa del administrador, excepto durante eventos universitarios autorizados (semana cultural, día del estudiante, eventos deportivos, etc.).</p>
        </div>

        <div class="help-item">
          <h3>¿RedUT garantiza las transacciones?</h3>
          <p>
            No. RedUT actúa como intermediario tecnológico para conectar compradores y vendedores.
            Las transacciones se realizan directamente entre particulares bajo su propia responsabilidad.
            Ante incumplimientos reiterados del vendedor, el equipo de administración puede suspender
            su cuenta de vendedor.
          </p>
        </div>

        <div class="help-item">
          <h3>¿Cómo reporto un producto fraudulento?</h3>
          <ol class="steps">
            <li>Abre la publicación del producto</li>
            <li>Toca los <strong>tres puntos ⋮</strong></li>
            <li>Selecciona <strong>"Reportar"</strong> y elige el motivo</li>
            <li>El equipo de moderación revisará el caso</li>
          </ol>
        </div>
      </div>

      <!-- Problemas técnicos -->
      <div class="help-group">
        <h2>⚙️ Problemas técnicos</h2>

        <div class="help-item">
          <h3>La plataforma carga lentamente</h3>
          <p>
            Verifica tu conexión a internet. Intenta limpiar el caché del navegador
            (<strong>Ctrl + Shift + Delete</strong> en Windows / <strong>Cmd + Shift + Delete</strong> en Mac).
            Si el problema persiste, puede ser una interrupción temporal del servicio.
          </p>
        </div>

        <div class="help-item">
          <h3>Las imágenes o el contenido no cargan</h3>
          <p>
            Actualiza la página (<strong>F5</strong> o <strong>Ctrl + R</strong>).
            Los medios de RedUT se sirven desde Cloudflare; interrupciones ocasionales
            pueden causar que las imágenes no carguen temporalmente.
          </p>
        </div>

        <div class="help-item">
          <h3>No me llegan las notificaciones</h3>
          <ol class="steps">
            <li>Verifica que las notificaciones estén habilitadas en tu navegador para este sitio</li>
            <li>Entra a <strong>Configuración → Notificaciones</strong> dentro de RedUT y revisa tus preferencias</li>
            <li>Si usas un bloqueador de anuncios, agrégalo a la lista de excepciones</li>
          </ol>
        </div>

        <div class="help-item">
          <h3>Navegadores compatibles</h3>
          <p>
            RedUT es compatible con las versiones más recientes de
            <strong>Chrome, Firefox, Safari y Edge</strong>.
            Si usas una versión antigua, actualiza tu navegador para una experiencia óptima.
          </p>
        </div>
      </div>

      <!-- Contacto final -->
      <div class="contact-footer">
        <h2>¿No encontraste lo que buscabas?</h2>
        <p>
          Escríbenos con una descripción detallada de tu problema y te responderemos a la brevedad.
          Incluye tu matrícula o correo institucional para que podamos ayudarte más rápido.
        </p>
        <div class="contact-items">
          <div class="contact-chip">
            <span>✉️</span>
            <div>
              <strong>Correo de soporte</strong>
              <span><a href="mailto:contacto@redut.com.mx">contacto@redut.com.mx</a></span>
            </div>
          </div>
          <div class="contact-chip">
            <span>⏰</span>
            <div>
              <strong>Tiempo de respuesta</strong>
              <span>1 a 3 días hábiles</span>
            </div>
          </div>
        </div>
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

.intro a {
  color: #80cbc4;
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* Groups */
.help-group {
  background: #015f59;
  border-radius: 12px;
  padding: 1.5rem 1.8rem;
  margin-bottom: 1.2rem;
}

.help-group h2 {
  color: #80cbc4;
  font-size: 0.95rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 1rem;
  font-weight: 700;
}

/* Items */
.help-item {
  border-bottom: 1px solid rgba(128, 203, 196, 0.12);
  padding-bottom: 1rem;
  margin-bottom: 1rem;
}

.help-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
  margin-bottom: 0;
}

.help-item h3 {
  color: #e0f2ef;
  font-size: 0.97rem;
  font-weight: 700;
  margin-bottom: 0.55rem;
}

.help-item p {
  color: #c5e6e0;
  font-size: 0.93rem;
  line-height: 1.7;
  margin-bottom: 0.5rem;
}

.help-item p:last-child { margin-bottom: 0; }

.help-item a {
  color: #80cbc4;
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* Steps */
.steps {
  padding-left: 1.4rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin: 0 0 0.6rem;
}

.steps li {
  color: #c5e6e0;
  font-size: 0.93rem;
  line-height: 1.6;
}

/* Note */
.note {
  background: rgba(128, 203, 196, 0.08);
  border-left: 3px solid #80cbc4;
  border-radius: 0 6px 6px 0;
  padding: 0.55rem 0.8rem;
  font-size: 0.88rem !important;
  color: #b2dfdb !important;
  margin-top: 0.5rem;
}

/* Contact footer */
.contact-footer {
  background: #015f59;
  border-radius: 12px;
  padding: 1.8rem;
  text-align: center;
}

.contact-footer h2 {
  color: #80cbc4;
  font-size: 1.05rem;
  font-weight: 700;
  margin-bottom: 0.6rem;
}

.contact-footer p {
  color: #b2dfdb;
  font-size: 0.95rem;
  max-width: 580px;
  margin: 0 auto 1.4rem;
  line-height: 1.7;
}

.contact-items {
  display: flex;
  justify-content: center;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.contact-chip {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: rgba(0, 0, 0, 0.25);
  border-radius: 10px;
  padding: 0.9rem 1.4rem;
  text-align: left;
}

.contact-chip > span:first-child {
  font-size: 1.6rem;
}

.contact-chip strong {
  display: block;
  color: #e0f2ef;
  font-size: 0.85rem;
  font-weight: 700;
}

.contact-chip > div > span {
  font-size: 0.88rem;
  color: #80cbc4;
}

.contact-chip a {
  color: #80cbc4;
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (max-width: 600px) {
  .contact-items {
    flex-direction: column;
    align-items: center;
  }
}
</style>
