<template>
  <div class="page-bg">
    <div class="page-section">
      <h1>Aviso Legal</h1>
      <p class="intro">
        En cumplimiento con la legislación mexicana vigente, se informa a los usuarios
        de <strong>RedUT</strong> sobre las condiciones legales que rigen el uso de esta plataforma.
      </p>

      <div class="legal-group">
        <h2>1. Titular y responsable</h2>
        <p>
          <strong>RedUT</strong> es una red social educativa desarrollada y operada por estudiantes
          de la <strong>Universidad Tecnológica de la Costa (UTC)</strong>, ubicada en Santiago
          Ixcuintla, Nayarit, México. Para cualquier consulta legal, puede contactarnos en:
          <a href="mailto:contacto@redut.com.mx">contacto@redut.com.mx</a>.
        </p>
      </div>

      <div class="legal-group">
        <h2>2. Objeto y ámbito de aplicación</h2>
        <p>
          El presente Aviso Legal regula el acceso y uso de la plataforma RedUT, accesible
          a través de Internet, destinada exclusivamente a estudiantes, coordinadores y
          personal administrativo de la UTC con correo institucional
          <strong>@utdelacosta.edu.mx</strong>. El uso de la plataforma implica la aceptación
          plena y sin reservas de todas las disposiciones incluidas en este aviso, así como
          en los <router-link to="/terminos">Términos de Uso</router-link> y la
          <router-link to="/privacidad">Política de Privacidad</router-link>.
        </p>
      </div>

      <div class="legal-group">
        <h2>3. Propiedad intelectual</h2>
        <p>
          Todos los elementos de RedUT — diseño, código fuente, logotipos, textos e imágenes
          institucionales — son propiedad de sus respectivos autores y están protegidos por
          la legislación mexicana e internacional en materia de propiedad intelectual. Queda
          prohibida su reproducción, distribución o comunicación pública sin autorización expresa.
        </p>
        <p>
          El contenido generado por los usuarios (publicaciones, fotos de perfil, archivos
          adjuntos) es responsabilidad exclusiva de quien lo publica. RedUT actúa como mero
          intermediario técnico de conformidad con la legislación aplicable.
        </p>
        <p class="ai-note">
          🤖 <strong>Uso de inteligencia artificial en el desarrollo:</strong> Durante el desarrollo
          de RedUT se utilizó inteligencia artificial (Claude de Anthropic) como asistente de
          programación para acelerar la escritura de código, revisar lógica, depurar errores y
          generar documentación técnica. La IA actuó exclusivamente como herramienta de apoyo;
          toda la arquitectura, decisiones de diseño y dirección del proyecto fueron tomadas
          por el equipo de desarrollo humano de estudiantes de la UTC.
        </p>
      </div>

      <div class="legal-group">
        <h2>4. Protección de datos personales</h2>
        <p>
          RedUT trata los datos personales de sus usuarios de conformidad con la
          <strong>Ley Federal de Protección de Datos Personales en Posesión de los
          Particulares (LFPDPPP)</strong> y su Reglamento. Consulte nuestra
          <router-link to="/privacidad">Política de Privacidad</router-link> para conocer
          qué datos recopilamos, cómo los usamos y cómo ejercer sus derechos ARCO
          (Acceso, Rectificación, Cancelación y Oposición).
        </p>
      </div>

      <div class="legal-group">
        <h2>5. Limitación de responsabilidad</h2>
        <p>
          RedUT no garantiza la disponibilidad ininterrumpida de la plataforma ni se
          responsabiliza de los daños derivados de interrupciones técnicas, fallos de
          conectividad o causas de fuerza mayor. Asimismo, no se hace responsable del
          contenido publicado por terceros usuarios ni de las transacciones realizadas
          a través del MarketplaceUT.
        </p>
      </div>

      <div class="legal-group">
        <h2>6. Legislación aplicable y jurisdicción</h2>
        <p>
          Este aviso legal se rige por las leyes de los <strong>Estados Unidos Mexicanos</strong>.
          Para cualquier controversia derivada del uso de la plataforma, las partes se
          someten a la jurisdicción de los tribunales competentes de Nayarit, México,
          renunciando a cualquier otro fuero que pudiera corresponderles.
        </p>
      </div>

      <div class="legal-group">
        <h2>7. Modificaciones</h2>
        <p>
          RedUT se reserva el derecho de modificar el presente Aviso Legal en cualquier
          momento. Los cambios serán comunicados a los usuarios a través de la plataforma.
          El uso continuado de RedUT tras la publicación de modificaciones implica la
          aceptación de las mismas.
        </p>
        <p class="update-date">Última actualización: Octubre 2026</p>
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
  margin-bottom: 0.8rem;
  font-weight: 700;
}

.legal-group p {
  color: #e0f2ef;
  margin-bottom: 0.8rem;
  font-size: 0.97rem;
  line-height: 1.7;
}

.legal-group p:last-child {
  margin-bottom: 0;
}

.legal-group a {
  color: #80cbc4;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.legal-group a:hover {
  color: #4db6ac;
}

.ai-note {
  background: rgba(128, 203, 196, 0.1);
  border-left: 3px solid #80cbc4;
  border-radius: 0 8px 8px 0;
  padding: 0.9rem 1rem;
  font-size: 0.9rem !important;
  color: #b2dfdb !important;
}

.update-date {
  color: #80cbc4;
  font-size: 0.85rem;
  font-style: italic;
}
</style>
