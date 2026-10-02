<template>
  <section class="page-section">
    <h1>Centro de Ayuda</h1>
    <p class="intro">Encuentra respuestas a los problemas más comunes o comunícate con nuestro equipo de soporte.</p>

    <div class="help-grid">

      <div class="help-card">
        <h2>🔐 Inicio de sesión y acceso</h2>
        <ul>
          <li><strong>¿No puedes iniciar sesión?</strong> Verifica que tu correo institucional y contraseña sean correctos. Las contraseñas distinguen entre mayúsculas y minúsculas.</li>
          <li><strong>¿Olvidaste tu contraseña?</strong> Usa la opción <em>"Olvidé mi contraseña"</em> en la pantalla de inicio de sesión. Recibirás un correo con instrucciones para restablecerla.</li>
          <li><strong>¿Tu cuenta está bloqueada?</strong> Después de varios intentos fallidos, la cuenta puede bloquearse temporalmente por seguridad. Espera 15 minutos e intenta de nuevo.</li>
          <li><strong>¿Correo institucional no reconocido?</strong> RedUT es exclusiva para estudiantes activos. Solo se admiten correos del dominio universitario oficial. Contacta a tu coordinación para verificar tu matrícula.</li>
        </ul>
      </div>

      <div class="help-card">
        <h2>👤 Cuenta y perfil</h2>
        <ul>
          <li><strong>¿Cómo edito mi perfil?</strong> Ingresa a tu perfil y selecciona "Editar perfil". Puedes cambiar tu foto, descripción, carrera y otros datos personales.</li>
          <li><strong>¿Cómo cambio mi contraseña?</strong> Ve a <em>Configuración → Seguridad → Cambiar contraseña</em>.</li>
          <li><strong>¿Cómo elimino mi cuenta?</strong> Desde tu perfil ve a <em>Configuración → Cuenta → Eliminar cuenta</em>. Esta acción es irreversible y eliminará toda tu información.</li>
          <li><strong>¿Puedo cambiar mi nombre de usuario?</strong> Sí, puedes cambiarlo desde Configuración de cuenta una vez por período de tiempo establecido.</li>
        </ul>
      </div>

      <div class="help-card">
        <h2>📝 Publicaciones y contenido</h2>
        <ul>
          <li><strong>¿Por qué mi publicación fue eliminada?</strong> Las publicaciones que infringen las normas de la comunidad pueden ser eliminadas. Revisa nuestros Términos de Uso para más información.</li>
          <li><strong>¿Cómo reporto contenido inapropiado?</strong> Usa el botón de tres puntos en cualquier publicación o comentario y selecciona "Reportar". Nuestro equipo revisará el reporte.</li>
          <li><strong>¿Hay límite de caracteres en publicaciones?</strong> Sí. Las publicaciones admiten hasta 1,000 caracteres y los comentarios hasta 500 caracteres.</li>
          <li><strong>¿Puedo subir imágenes y videos?</strong> Puedes adjuntar hasta 4 imágenes por publicación en formatos JPEG, PNG y WebP. Los videos aún no están disponibles.</li>
        </ul>
      </div>

      <div class="help-card">
        <h2>🛒 Mercado Estudiantil</h2>
        <ul>
          <li><strong>¿Quién puede publicar en el mercado?</strong> Solo estudiantes activos registrados en RedUT pueden crear publicaciones de compraventa.</li>
          <li><strong>¿Cómo denuncio un producto fraudulento?</strong> Usa el botón "Reportar" en la publicación del producto. El equipo de moderación revisará el caso.</li>
          <li><strong>¿RedUT garantiza las transacciones?</strong> No. RedUT es únicamente un espacio para conectar compradores y vendedores. Las transacciones se realizan entre particulares bajo su propia responsabilidad.</li>
          <li><strong>¿Hay categorías restringidas?</strong> Sí. Algunas categorías como alimentos y bebidas requieren autorización especial por parte de un administrador.</li>
        </ul>
      </div>

      <div class="help-card">
        <h2>🔒 Privacidad y seguridad</h2>
        <ul>
          <li><strong>¿Quién puede ver mi perfil?</strong> Solo estudiantes registrados y verificados en RedUT pueden acceder a la plataforma y ver los perfiles.</li>
          <li><strong>¿Cómo bloqueo a un usuario?</strong> Ingresa al perfil del usuario, selecciona los tres puntos (⋮) y elige "Bloquear usuario". No podrán ver tu contenido ni interactuar contigo.</li>
          <li><strong>¿Mis mensajes privados son confidenciales?</strong> Sí. Las conversaciones privadas solo son visibles para los participantes. Consulta nuestra Política de Privacidad para más detalles.</li>
          <li><strong>¿Cómo denuncio una cuenta falsa o suplantación?</strong> Usa la opción "Reportar" en el perfil del usuario. Nuestro equipo verificará la identidad y tomará las acciones correspondientes.</li>
        </ul>
      </div>

      <div class="help-card">
        <h2>⚙️ Problemas técnicos</h2>
        <ul>
          <li><strong>La aplicación carga lentamente.</strong> Verifica tu conexión a internet. Si el problema persiste, intenta limpiar el caché de tu navegador (Ctrl + Shift + Delete).</li>
          <li><strong>Las imágenes no cargan.</strong> Actualiza la página (F5). Si el problema continúa, puede ser una interrupción temporal del servicio.</li>
          <li><strong>Notificaciones que no llegan.</strong> Verifica que las notificaciones estén activadas en tu navegador y en la configuración de RedUT.</li>
          <li><strong>¿El sitio no funciona en mi navegador?</strong> RedUT es compatible con Chrome, Firefox, Safari y Edge en sus versiones más recientes. Actualiza tu navegador si usas una versión antigua.</li>
        </ul>
      </div>

    </div>

    <div class="contact-section">
      <h2>¿No encontraste lo que buscabas?</h2>
      <p>Nuestro equipo de soporte está disponible para ayudarte. Escríbenos con una descripción detallada de tu problema y te responderemos a la brevedad.</p>
      <div class="contact-info">
        <div class="contact-item">
          <span class="icon">✉️</span>
          <div>
            <strong>Correo de soporte</strong>
            <p>contacto@redut.com.mx</p>
          </div>
        </div>
        <div class="contact-item">
          <span class="icon">⏰</span>
          <div>
            <strong>Tiempo de respuesta</strong>
            <p>1 a 3 días hábiles</p>
          </div>
        </div>
      </div>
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

.intro {
  font-size: 1.05rem;
  color: #b2dfdb;
  margin-bottom: 2rem;
}

h1 {
  color: #ffffff;
  font-size: 1.9rem;
  margin-bottom: 0.5rem;
}

.help-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(420px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2.5rem;
}

.help-card {
  background: #015f59;
  border-radius: 12px;
  padding: 1.5rem;
}

.help-card h2 {
  color: #80cbc4;
  font-size: 1rem;
  font-weight: 700;
  margin-bottom: 1rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.help-card ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.help-card li {
  font-size: 0.93rem;
  border-bottom: 1px solid #027068;
  padding-bottom: 0.65rem;
  color: #d4edea;
}

.help-card li:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.contact-section {
  background: #015f59;
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
}

.contact-section h2 {
  color: #80cbc4;
  margin-bottom: 0.75rem;
}

.contact-section p {
  font-size: 0.95rem;
  color: #b2dfdb;
  max-width: 600px;
  margin: 0 auto 1.5rem;
}

.contact-info {
  display: flex;
  justify-content: center;
  gap: 2.5rem;
  flex-wrap: wrap;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: #027068;
  border-radius: 10px;
  padding: 1rem 1.5rem;
  text-align: left;
}

.contact-item .icon {
  font-size: 1.8rem;
}

.contact-item strong {
  display: block;
  color: #ffffff;
  font-size: 0.9rem;
}

.contact-item p {
  margin: 0.2rem 0 0;
  font-size: 0.9rem;
  color: #80cbc4;
}

@media (max-width: 600px) {
  .help-grid {
    grid-template-columns: 1fr;
  }
  .contact-info {
    flex-direction: column;
    align-items: center;
  }
}
</style>
