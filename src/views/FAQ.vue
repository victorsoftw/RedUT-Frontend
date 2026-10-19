<template>
  <div class="page-bg">
    <div class="page-section">
      <h1>Preguntas Frecuentes</h1>
      <p class="intro">
        Respuestas a las dudas más comunes sobre el uso de <strong>RedUT</strong>.
        Si no encuentras lo que buscas, visita nuestro <router-link to="/ayuda">Centro de Ayuda</router-link>
        o escríbenos a <a href="mailto:contacto@redut.com.mx">contacto@redut.com.mx</a>.
      </p>

      <!-- REGISTRO Y ACCESO -->
      <div class="faq-section">
        <h2>🔐 Registro y acceso</h2>

        <div class="faq-item">
          <button class="faq-question" @click="toggle('q1')" :class="{ open: open === 'q1' }">
            ¿Quién puede registrarse en RedUT?
            <span class="faq-arrow">{{ open === 'q1' ? '▲' : '▼' }}</span>
          </button>
          <div class="faq-answer" v-show="open === 'q1'">
            <p>
              Solo los <strong>estudiantes activos de la Universidad Tecnológica de la Costa (UTC)</strong>
              con correo institucional <strong>@utdelacosta.edu.mx</strong> vigente. Al registrarte
              el sistema detecta automáticamente tu carrera, dirección académica y año de ingreso
              a partir de tu correo. No se aceptan correos personales de Gmail, Hotmail u otros proveedores.
            </p>
          </div>
        </div>

        <div class="faq-item">
          <button class="faq-question" @click="toggle('q2')" :class="{ open: open === 'q2' }">
            ¿Puedo registrarme con mi cuenta de Google?
            <span class="faq-arrow">{{ open === 'q2' ? '▲' : '▼' }}</span>
          </button>
          <div class="faq-answer" v-show="open === 'q2'">
            <p>
              Sí, puedes usar el botón <strong>"Continuar con Google"</strong> tanto en el registro
              como en el inicio de sesión. Sin embargo, debes vincular tu cuenta de Google con tu
              correo institucional <strong>@utdelacosta.edu.mx</strong>. Si Google detecta que tu
              cuenta no es institucional, el acceso será rechazado.
            </p>
          </div>
        </div>

        <div class="faq-item">
          <button class="faq-question" @click="toggle('q3')" :class="{ open: open === 'q3' }">
            ¿Qué es la matrícula y cómo se genera?
            <span class="faq-arrow">{{ open === 'q3' ? '▲' : '▼' }}</span>
          </button>
          <div class="faq-answer" v-show="open === 'q3'">
            <p>
              La matrícula se genera automáticamente a partir de tu correo institucional.
              Por ejemplo, si tu correo es <code>al05-023-0323@utdelacosta.edu.mx</code>,
              el sistema extrae tu carrera (05 = Desarrollo de Software), tu número de inscripción (023)
              y tu año de ingreso (2023). La matrícula resultante identifica tu perfil académico
              en la plataforma y se genera únicamente después de verificar tu correo de registro.
            </p>
          </div>
        </div>

        <div class="faq-item">
          <button class="faq-question" @click="toggle('q4')" :class="{ open: open === 'q4' }">
            No recibí el correo de verificación, ¿qué hago?
            <span class="faq-arrow">{{ open === 'q4' ? '▲' : '▼' }}</span>
          </button>
          <div class="faq-answer" v-show="open === 'q4'">
            <p>
              Revisa la carpeta de spam o correo no deseado de tu cuenta institucional.
              Si no lo encuentras, en la pantalla de verificación hay un botón para
              <strong>reenviar el correo</strong>. Si el problema persiste, contáctanos en
              <a href="mailto:contacto@redut.com.mx">contacto@redut.com.mx</a>.
            </p>
          </div>
        </div>
      </div>

      <!-- PERFIL Y PRIVACIDAD -->
      <div class="faq-section">
        <h2>👤 Perfil y privacidad</h2>

        <div class="faq-item">
          <button class="faq-question" @click="toggle('q5')" :class="{ open: open === 'q5' }">
            ¿Qué información de mi perfil es pública y cuál puedo ocultar?
            <span class="faq-arrow">{{ open === 'q5' ? '▲' : '▼' }}</span>
          </button>
          <div class="faq-answer" v-show="open === 'q5'">
            <p>
              Tu <strong>carrera, dirección académica y universidad</strong> siempre son visibles
              para todos en RedUT — son la base de tu identidad universitaria y no pueden ocultarse.
            </p>
            <p>
              Los siguientes datos pueden configurarse como privados desde
              <strong>Configuración &gt; Privacidad</strong>:
              nombre, matrícula, correo electrónico, fecha de cumpleaños, género, estado sentimental,
              seguidores y seguidos.
            </p>
          </div>
        </div>

        <div class="faq-item">
          <button class="faq-question" @click="toggle('q6')" :class="{ open: open === 'q6' }">
            ¿Puedo ocultar mi nombre en mis publicaciones?
            <span class="faq-arrow">{{ open === 'q6' ? '▲' : '▼' }}</span>
          </button>
          <div class="faq-answer" v-show="open === 'q6'">
            <p>
              Sí. Si configuras tu nombre como privado en <strong>Configuración &gt; Privacidad</strong>,
              tu nombre no aparecerá de forma pública en tu perfil. Sin embargo, el chat universitario
              puede en el futuro contar con una opción de publicación anónima. Los administradores
              sí pueden ver la identidad real de todos los usuarios por motivos de moderación.
            </p>
          </div>
        </div>

        <div class="faq-item">
          <button class="faq-question" @click="toggle('q7')" :class="{ open: open === 'q7' }">
            ¿Quién puede ver mis publicaciones?
            <span class="faq-arrow">{{ open === 'q7' ? '▲' : '▼' }}</span>
          </button>
          <div class="faq-answer" v-show="open === 'q7'">
            <p>
              Puedes configurar la visibilidad de tus publicaciones desde
              <strong>Configuración &gt; Privacidad</strong>: <strong>todos los usuarios</strong>
              de RedUT, o solo tus <strong>amigos (seguimiento mutuo)</strong>.
              RedUT es una plataforma cerrada — ningún usuario externo a la UTC puede ver tu contenido.
            </p>
          </div>
        </div>
      </div>

      <!-- PUBLICACIONES -->
      <div class="faq-section">
        <h2>📝 Publicaciones</h2>

        <div class="faq-item">
          <button class="faq-question" @click="toggle('q8')" :class="{ open: open === 'q8' }">
            ¿Cuántos caracteres e imágenes puede tener una publicación?
            <span class="faq-arrow">{{ open === 'q8' ? '▲' : '▼' }}</span>
          </button>
          <div class="faq-answer" v-show="open === 'q8'">
            <p>
              Cada publicación admite hasta <strong>600 caracteres</strong> de texto (puedes incluir emojis)
              y hasta <strong>4 imágenes</strong>. Los videos estarán disponibles en una versión futura de
              la plataforma.
            </p>
          </div>
        </div>

        <div class="faq-item">
          <button class="faq-question" @click="toggle('q9')" :class="{ open: open === 'q9' }">
            ¿Puedo publicar solo texto sin imágenes?
            <span class="faq-arrow">{{ open === 'q9' ? '▲' : '▼' }}</span>
          </button>
          <div class="faq-answer" v-show="open === 'q9'">
            <p>
              Actualmente el sistema requiere al menos una imagen para publicar. La opción de
              publicar <strong>solo texto</strong> (como Twitter/X) está planificada para una
              actualización próxima.
            </p>
          </div>
        </div>

        <div class="faq-item">
          <button class="faq-question" @click="toggle('q10')" :class="{ open: open === 'q10' }">
            ¿Cómo reporto una publicación o usuario inapropiado?
            <span class="faq-arrow">{{ open === 'q10' ? '▲' : '▼' }}</span>
          </button>
          <div class="faq-answer" v-show="open === 'q10'">
            <p>
              En cualquier publicación o perfil encontrarás el menú de tres puntos (⋮).
              Selecciona <strong>"Reportar"</strong>, elige la razón (contenido sexual, acoso,
              spam, desinformación, suplantación, etc.) y añade una descripción opcional.
              El equipo de moderación revisará el reporte y te notificará el resultado.
            </p>
          </div>
        </div>
      </div>

      <!-- MENSAJERÍA -->
      <div class="faq-section">
        <h2>💬 Mensajería</h2>

        <div class="faq-item">
          <button class="faq-question" @click="toggle('q11')" :class="{ open: open === 'q11' }">
            ¿Puedo enviar mensajes a cualquier estudiante?
            <span class="faq-arrow">{{ open === 'q11' ? '▲' : '▼' }}</span>
          </button>
          <div class="faq-answer" v-show="open === 'q11'">
            <p>
              Para chatear libremente, deben tener <strong>seguimiento mutuo</strong> (ambos se siguen).
              Si no son amigos, puedes enviar hasta <strong>dos mensajes de solicitud</strong>,
              siempre que el otro usuario tenga activada la opción de recibir solicitudes de mensaje.
              Una vez que haya seguimiento mutuo no hay límite de mensajes.
            </p>
          </div>
        </div>

        <div class="faq-item">
          <button class="faq-question" @click="toggle('q12')" :class="{ open: open === 'q12' }">
            ¿Qué pasa con mis mensajes cuando alguien egresa?
            <span class="faq-arrow">{{ open === 'q12' ? '▲' : '▼' }}</span>
          </button>
          <div class="faq-answer" v-show="open === 'q12'">
            <p>
              Si tú o la persona con quien chateas deja de ser estudiante activo, la
              <strong>conversación privada completa se elimina automáticamente</strong>.
              Los mensajes privados no se conservan para proteger la privacidad del egresado.
            </p>
            <p>
              En cambio, los mensajes del <strong>chat universitario (UTC)</strong> se preservan
              indefinidamente como memoria histórica de la comunidad. Los mensajes de un egresado
              aparecerán con el indicador "Egresado" y avatar genérico.
            </p>
          </div>
        </div>

        <div class="faq-item">
          <button class="faq-question" @click="toggle('q13')" :class="{ open: open === 'q13' }">
            ¿Qué es el chat universitario?
            <span class="faq-arrow">{{ open === 'q13' ? '▲' : '▼' }}</span>
          </button>
          <div class="faq-answer" v-show="open === 'q13'">
            <p>
              Es un <strong>chat grupal en tiempo real</strong> donde todos los estudiantes activos
              de la UTC pueden participar simultáneamente, similar a un grupo de WhatsApp de toda
              la universidad. Los mensajes se muestran al instante sin necesidad de recargar la página
              (tecnología WebSockets con Laravel Reverb).
            </p>
          </div>
        </div>
      </div>

      <!-- MARKETPLACE -->
      <div class="faq-section">
        <h2>🛒 MarketplaceUT</h2>

        <div class="faq-item">
          <button class="faq-question" @click="toggle('q14')" :class="{ open: open === 'q14' }">
            ¿Qué puedo vender en MarketplaceUT?
            <span class="faq-arrow">{{ open === 'q14' ? '▲' : '▼' }}</span>
          </button>
          <div class="faq-answer" v-show="open === 'q14'">
            <p>
              Puedes publicar cualquier producto o servicio legal dentro de las categorías disponibles.
              <strong>Excepción: alimentos y bebidas</strong> requieren autorización previa del
              administrador de RedUT, excepto en eventos universitarios autorizados (semana cultural,
              día del estudiante, eventos deportivos, etc.), donde puedes vender libremente.
            </p>
          </div>
        </div>

        <div class="faq-item">
          <button class="faq-question" @click="toggle('q15')" :class="{ open: open === 'q15' }">
            ¿RedUT garantiza las transacciones del Marketplace?
            <span class="faq-arrow">{{ open === 'q15' ? '▲' : '▼' }}</span>
          </button>
          <div class="faq-answer" v-show="open === 'q15'">
            <p>
              No. RedUT actúa como intermediario tecnológico y <strong>no garantiza</strong> las
              transacciones entre estudiantes. La responsabilidad del intercambio es exclusiva del
              vendedor y el comprador. Si tienes un problema con una venta, puedes reportar al
              usuario a través de la plataforma.
            </p>
          </div>
        </div>

        <div class="faq-item">
          <button class="faq-question" @click="toggle('q16')" :class="{ open: open === 'q16' }">
            ¿Cómo contacto a un vendedor?
            <span class="faq-arrow">{{ open === 'q16' ? '▲' : '▼' }}</span>
          </button>
          <div class="faq-answer" v-show="open === 'q16'">
            <p>
              Desde la publicación del producto hay un botón de <strong>"Contactar vendedor"</strong>
              que abre un mensaje directo con esa persona. El vendedor también puede incluir en la
              descripción su número de WhatsApp u otras formas de contacto alternativas.
            </p>
          </div>
        </div>
      </div>

      <!-- CUENTA -->
      <div class="faq-section">
        <h2>⚙️ Cuenta y datos</h2>

        <div class="faq-item">
          <button class="faq-question" @click="toggle('q17')" :class="{ open: open === 'q17' }">
            ¿Qué pasa con mi cuenta cuando me gradúo?
            <span class="faq-arrow">{{ open === 'q17' ? '▲' : '▼' }}</span>
          </button>
          <div class="faq-answer" v-show="open === 'q17'">
            <p>
              RedUT calcula automáticamente tu fecha de graduación según tu plan de estudios.
              <strong>Una semana después</strong> de esa fecha tienes acceso para despedirte
              y descargar lo que necesites. Pasado ese período, tu cuenta pasa al estado
              "Egresado": tu perfil, publicaciones y conversaciones privadas se eliminan
              automáticamente. Tus mensajes en el chat universitario quedan como "Egresado"
              con avatar genérico.
            </p>
          </div>
        </div>

        <div class="faq-item">
          <button class="faq-question" @click="toggle('q18')" :class="{ open: open === 'q18' }">
            ¿Puedo eliminar mi cuenta antes de graduarme?
            <span class="faq-arrow">{{ open === 'q18' ? '▲' : '▼' }}</span>
          </button>
          <div class="faq-answer" v-show="open === 'q18'">
            <p>
              Sí. En <strong>Configuración &gt; Eliminar cuenta</strong> puedes solicitar la
              eliminación permanente en cualquier momento. Esta acción es <strong>irreversible</strong>
              y elimina todos tus datos, publicaciones y conversaciones. También puedes desactivar
              tu cuenta temporalmente si prefieres una pausa.
            </p>
          </div>
        </div>

        <div class="faq-item">
          <button class="faq-question" @click="toggle('q19')" :class="{ open: open === 'q19' }">
            ¿Cómo cierro sesión en todos mis dispositivos?
            <span class="faq-arrow">{{ open === 'q19' ? '▲' : '▼' }}</span>
          </button>
          <div class="faq-answer" v-show="open === 'q19'">
            <p>
              Desde <strong>Configuración &gt; Sesiones activas</strong> puedes ver todos los
              dispositivos donde tienes sesión iniciada y cerrar sesión en cualquiera de ellos
              de forma individual, o en todos a la vez con el botón "Cerrar todas las sesiones".
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const open = ref(null)

function toggle(id) {
  open.value = open.value === id ? null : id
}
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

code {
  background: rgba(128, 203, 196, 0.15);
  color: #80cbc4;
  padding: 0.1em 0.4em;
  border-radius: 4px;
  font-size: 0.9em;
  font-family: monospace;
}

.faq-section {
  margin-bottom: 1.8rem;
}

.faq-section h2 {
  color: #80cbc4;
  font-size: 1rem;
  font-weight: 700;
  margin-bottom: 0.8rem;
  padding-bottom: 0.4rem;
  border-bottom: 1px solid rgba(128, 203, 196, 0.2);
}

.faq-item {
  background: #015f59;
  border-radius: 10px;
  margin-bottom: 0.6rem;
  overflow: hidden;
}

.faq-question {
  width: 100%;
  background: transparent;
  border: none;
  color: #e0f2ef;
  font-size: 0.97rem;
  font-weight: 600;
  text-align: left;
  padding: 1rem 1.2rem;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.8rem;
  transition: background 0.15s;
  line-height: 1.5;
}

.faq-question:hover {
  background: rgba(128, 203, 196, 0.1);
}

.faq-question.open {
  color: #80cbc4;
  background: rgba(128, 203, 196, 0.08);
}

.faq-arrow {
  color: #80cbc4;
  font-size: 0.75rem;
  flex-shrink: 0;
}

.faq-answer {
  padding: 0 1.2rem 1rem;
  border-top: 1px solid rgba(128, 203, 196, 0.12);
}

.faq-answer p {
  color: #c5e6e0;
  font-size: 0.94rem;
  line-height: 1.7;
  margin-top: 0.8rem;
  margin-bottom: 0;
}

.faq-answer p + p {
  margin-top: 0.6rem;
}

.faq-answer a {
  color: #80cbc4;
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
