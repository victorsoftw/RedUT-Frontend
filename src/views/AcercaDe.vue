<template>
  <div class="page-bg">
    <div class="page-section">
      <h1>Acerca de RedUT</h1>
      <p class="lead">
        RedUT es la red social universitaria de la Universidad Tecnológica de la Costa —
        un espacio digital exclusivo, seguro y creado por estudiantes, para estudiantes.
      </p>

      <div class="card">
        <h2>¿Qué es RedUT?</h2>
        <p>
          <strong>RedUT</strong> (Red Universidad Tecnológica) es una plataforma web de red social diseñada
          exclusivamente para la comunidad estudiantil de la <strong>Universidad Tecnológica de la Costa (UTC)</strong>,
          ubicada en Santiago Ixcuintla, Nayarit, México.
        </p>
        <p>
          A diferencia de redes sociales públicas como Facebook o Instagram, RedUT está restringida
          únicamente a estudiantes con correo institucional verificado (<strong>@utdelacosta.edu.mx</strong>),
          garantizando un ambiente controlado, seguro y enfocado en la comunidad universitaria.
        </p>
      </div>


      <!-- ═══════════════════════════════════════════════════════════════════
           SECCIÓN EQUIPO — Busca los comentarios "→ editar ←" para
           personalizar cada integrante: nombre, rol, correo, redes y foto.
           ═══════════════════════════════════════════════════════════════════ -->
      <div class="card">
        <h2>Equipo de desarrollo</h2>
        <p class="team-intro">
          RedUT es construido y mantenido por estudiantes de
          <strong>Ingeniería en Desarrollo y Gestión de Software (IDGS)</strong>
          de la Universidad Tecnológica de la Costa.
        </p>
        <span class="member-role">IDGS · UTC Generación 2023</span><!-- → editar rol ← -->
        <br></br><br></br>

        <div class="team-grid">

          <!-- ┌────────────────────────────────────────────────────┐ -->
          <!-- │  INTEGRANTE IZQUIERDA — edita los valores de aquí  │ -->
          <!-- └────────────────────────────────────────────────────┘ -->
          <div class="team-card">

            <div class="avatar-wrap">
              <!-- Iniciales de respaldo (se ven cuando no hay foto) -->
              <div class="avatar-fallback">??</div><!-- → reemplaza ?? con 2 iniciales ← -->
              <!--
                FOTO: pon el nombre de archivo real en src.
                Ejemplo: src="../assets/williams.jpg"
                Si el archivo no existe o falla, se oculta y quedan las iniciales.
              -->
              <img
                src="../assets/williams.jpg"
                alt=""
                class="avatar-photo"
                style="object-position: center 15%; image-rendering: -webkit-optimize-contrast;"
                @error="(e) => e.target.style.display = 'none'"
              />
            </div>

            <div class="member-info">
              <h3 class="member-name">Williams Jahzeel Ugarte Castellano</h3><!-- → editar nombre ← -->
              <span class="member-role">Administrador y Desarrollador</span><!-- → editar rol ← -->
              <!-- → editar correo en href Y en el texto ← -->
              <a class="member-email" href="mailto:al05-023-0323@utdelacosta.edu.mx">al05-010-0323@utdelacosta.edu.mx</a>

              <div class="social-links">
                <!-- → reemplaza /usuario en cada href con el perfil real ← -->
                <a href="https://github.com/Jahzeel19" target="_blank" rel="noopener" class="social-btn" title="GitHub">
                  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M12 0C5.373 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.6.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
                </a>
                <a href="https://www.instagram.com/jahzwill05" target="_blank" rel="noopener" class="social-btn" title="Instagram">
                  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>
                </a>
                <a href="https://www.linkedin.com/in/idgs-williams-jahzeel-ugarte-castellanos-b6b085337?utm_source=share_via&utm_content=profile&utm_medium=member_android" target="_blank" rel="noopener" class="social-btn" title="LinkedIn">
                  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                </a>
              </div>
            </div>
          </div>

          <!-- ╔═══════════════════════════════════════════════════════╗ -->
          <!-- ║  FUNDADOR — CENTRO (tú, Victor)                       ║ -->
          <!-- ╚═══════════════════════════════════════════════════════╝ -->
          <div class="team-card team-card--founder">

            <div class="avatar-wrap avatar-wrap--founder">
              <div class="avatar-fallback">??</div><!-- → reemplaza ?? con 2 iniciales ← -->
              <!--
                FOTO DEL FUNDADOR: pon el nombre de archivo real en src.
                Ejemplo: src="../assets/victor.jpeg"
              -->
              <img
                src="../assets/victor.jpeg"
                alt=""
                class="avatar-photo"
                style="object-position: center 20%;"
                @error="(e) => e.target.style.display = 'none'"
              />
            </div>

            <div class="member-info">
              <h3 class="member-name member-name--founder">Victor Saul Bautista Filomeno</h3><!-- → editar nombre ← -->
              <span class="member-role">CEO</span><!-- → editar rol ← -->
              <!-- → editar correo en href Y en el texto ← -->
              <a class="member-email" href="mailto:correo@utdelacosta.edu.mx">al05-023-0323@utdelacosta.edu.mx</a>

              <div class="social-links">
                <!-- → reemplaza /usuario en cada href con el perfil real ← -->
                <a href="https://github.com/softwdev" target="_blank" rel="noopener" class="social-btn" title="GitHub">
                  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M12 0C5.373 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.6.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
                </a>
                <a href="https://www.instagram.com/victorr.bautista/" target="_blank" rel="noopener" class="social-btn" title="Instagram">
                  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>
                </a>
                <a href="https://www.linkedin.com/in/idgs-victor-bautista/" target="_blank" rel="noopener" class="social-btn" title="LinkedIn">
                  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                </a>
              </div>
            </div>
          </div>

          <!-- ┌────────────────────────────────────────────────────┐ -->
          <!-- │  INTEGRANTE DERECHA — edita los valores de aquí    │ -->
          <!-- └────────────────────────────────────────────────────┘ -->
          <div class="team-card">

            <div class="avatar-wrap">
              <div class="avatar-fallback">??</div><!-- → reemplaza ?? con 2 iniciales ← -->
              <!--
                FOTO: pon el nombre de archivo real en src.
                Ejemplo: src="../assets/brandon.jpeg"
              -->
              <img
                src="../assets/brandon.jpeg"
                alt=""
                class="avatar-photo"
                style="object-position: center 62%;"
                @error="(e) => e.target.style.display = 'none'"
              />
            </div>

            <div class="member-info">
              <h3 class="member-name">Brandon Jasiel Gonzalez Gonzalez</h3><!-- → editar nombre ← -->
              <span class="member-role">Administrador y Desarrollador</span><!-- → editar rol ← -->
              <!-- → editar correo en href Y en el texto ← -->
              <a class="member-email" href="mailto:correo@utdelacosta.edu.mx">al05-008-0323@utdelacosta.edu.mx</a>

              <div class="social-links">
                <!-- → reemplaza /usuario en cada href con el perfil real ← -->
                <a href="https://github.com/Brandon87bj" target="_blank" rel="noopener" class="social-btn" title="GitHub">
                  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M12 0C5.373 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.6.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
                </a>
                <a href="https://www.instagram.com/brandon_jas87" target="_blank" rel="noopener" class="social-btn" title="Instagram">
                  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>
                </a>
                <a href="https://www.linkedin.com/in/idgs-brandon-gonzalez-3b7554337?utm_source=share_via&utm_content=profile&utm_medium=member_ios" target="_blank" rel="noopener" class="social-btn" title="LinkedIn">
                  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                </a>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- ═══════════════════════════════════════════════════════════════════
           SECCIÓN PROBLEMA Y SOLUCIÓN
           ═══════════════════════════════════════════════════════════════════ -->

      <div class="card">
        <h2>¿Qué hace RedUT?</h2>
        <ul class="feature-list">
          <li>
            <span class="icon">📢</span>
            <div>
              <strong>Visibilidad de eventos y anuncios:</strong> centraliza toda la información universitaria
              (conferencias, becas, convocatorias, expociencias) en un solo lugar al que todos los estudiantes
              tienen acceso.
            </div>
          </li>
          <li>
            <span class="icon">🛒</span>
            <div>
              <strong>Emprendimiento estudiantil:</strong> el MarketplaceUT ofrece a los estudiantes
              un canal oficial para promocionar y vender sus productos o servicios dentro de la comunidad.
            </div>
          </li>
          <li>
            <span class="icon">🏫</span>
            <div>
              <strong>Identidad universitaria:</strong> crea un espacio digital que refuerza el sentido de
              pertenencia y comunidad, conectando a estudiantes de todas las carreras y generaciones.
            </div>
          </li>
          <li>
            <span class="icon">🔒</span>
            <div>
              <strong>Privacidad y seguridad:</strong> al estar restringida a correos institucionales,
              los estudiantes interactúan en un entorno libre de usuarios externos y con moderación activa.
            </div>
          </li>
        </ul>
      </div>

      <div class="card">
        <h2>¿Qué puedes hacer en RedUT?</h2>
        <div class="features-grid">
          <div class="feature-item">
            <span class="feature-icon">👤</span>
            <span>Perfil académico personalizable</span>
          </div>
          <div class="feature-item">
            <span class="feature-icon">📝</span>
            <span>Publicaciones con texto e imágenes</span>
          </div>
          <div class="feature-item">
            <span class="feature-icon">💬</span>
            <span>Mensajería directa y chat universitario</span>
          </div>
          <div class="feature-item">
            <span class="feature-icon">🌐</span>
            <span>Chat global entre universidades tecnológicas</span>
          </div>
          <div class="feature-item">
            <span class="feature-icon">🛍️</span>
            <span>MarketplaceUT (compraventa entre estudiantes)</span>
          </div>
          <div class="feature-item">
            <span class="feature-icon">📅</span>
            <span>Eventos y noticias universitarias</span>
          </div>
          <div class="feature-item">
            <span class="feature-icon">🔔</span>
            <span>Notificaciones en tiempo real</span>
          </div>
          <div class="feature-item">
            <span class="feature-icon">🔍</span>
            <span>Búsqueda de usuarios, publicaciones y marketplace</span>
          </div>
        </div>
      </div>

      <div class="card">
        <h2>Tecnología</h2>
        <p>RedUT está construida con tecnologías modernas y de nivel profesional:</p>
        <!--
        <div class="tech-grid">
          <div class="tech-item"><span class="tech-label">Backend</span> PHP 8.2 + Laravel 12</div>
          <div class="tech-item"><span class="tech-label">Frontend</span> Vue.js 3 + Vite</div>
          <div class="tech-item"><span class="tech-label">Base de datos</span> MySQL</div>
          <div class="tech-item"><span class="tech-label">Autenticación</span> Laravel Sanctum + Google OAuth</div>
          <div class="tech-item"><span class="tech-label">Almacenamiento</span> Cloudflare R2 (imágenes y archivos)</div>
          <div class="tech-item"><span class="tech-label">Producción</span> Railway + Cloudflare Pages</div>
        </div>
        -->
        <p class="ai-note">
          🤖 <strong>Uso de IA en el desarrollo:</strong> Durante el desarrollo de RedUT se utilizó
          inteligencia artificial (Claude de Anthropic) como asistente de programación para acelerar
          la escritura de código, revisar lógica, depurar errores y generar documentación técnica.
          La IA actuó como herramienta de apoyo; toda la arquitectura, decisiones de diseño y
          dirección del proyecto fueron tomadas por el equipo de desarrollo humano.
        </p>
      </div>

      <!-- ═══════════════════════════════════════════════════════════════════ -->

      <div class="card">
        <h2>Versión actual</h2>
        <div class="version-info">
          <div class="version-row"><span>Versión</span><strong>1.0</strong></div>
          <div class="version-row"><span>Estado</span><strong>Disponible para la comunidad UTC</strong></div>
          <div class="version-row"><span>Año de lanzamiento</span><strong>2026</strong></div>
          <div class="version-row"><span>Desarrollado por</span><strong>Equipo IDGS — Universidad Tecnológica de la Costa</strong></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup></script>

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
  font-size: 2rem;
  font-weight: 800;
  margin-bottom: 0.6rem;
}

.lead {
  color: #b2dfdb;
  font-size: 1.05rem;
  line-height: 1.7;
  margin-bottom: 2rem;
}

.card {
  background: #015f59;
  border-radius: 14px;
  padding: 1.6rem 1.8rem;
  margin-bottom: 1.2rem;
  color: #e0f2ef;
  line-height: 1.7;
}

.card h2 {
  color: #80cbc4;
  font-size: 0.95rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-weight: 700;
  margin-bottom: 1rem;
}

.card p {
  color: #e0f2ef;
  margin-bottom: 0.8rem;
  font-size: 0.97rem;
}
.card p:last-child { margin-bottom: 0; }

.card a {
  color: #80cbc4;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.feature-list {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.feature-list li {
  display: flex;
  gap: 0.9rem;
  align-items: flex-start;
  font-size: 0.97rem;
}

.icon { font-size: 1.3rem; flex-shrink: 0; margin-top: 2px; }

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 0.7rem;
  margin-top: 0.5rem;
}

.feature-item {
  display: flex;
  gap: 0.6rem;
  align-items: center;
  font-size: 0.92rem;
  color: #e0f2ef;
}

.feature-icon { font-size: 1.1rem; }

.tech-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 0.6rem;
  margin: 0.8rem 0 1rem;
}

.tech-item {
  font-size: 0.9rem;
  color: #e0f2ef;
}

.tech-label {
  display: block;
  color: #80cbc4;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 2px;
}

.ai-note {
  background: rgba(128, 203, 196, 0.1);
  border-left: 3px solid #80cbc4;
  border-radius: 0 8px 8px 0;
  padding: 0.9rem 1rem;
  font-size: 0.9rem !important;
  color: #b2dfdb !important;
}

.version-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.version-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.92rem;
  padding: 0.35rem 0;
  border-bottom: 1px solid rgba(128, 203, 196, 0.15);
  color: #e0f2ef;
}
.version-row span { color: #b2dfdb; }
.version-row:last-child { border-bottom: none; }

/* ── EQUIPO DE DESARROLLO ── */

.team-intro {
  color: #b2dfdb;
  font-size: 0.95rem;
  margin-bottom: 2rem;
}

.team-grid {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
  justify-content: center;
}

.team-card {
  flex: 1;
  max-width: 260px;
  background: rgba(1, 31, 28, 0.55);
  border: 1px solid rgba(128, 203, 196, 0.35);
  border-radius: 14px;
  padding: 1.6rem 1rem 1.2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  transition: border-color 0.2s;
  box-shadow: 0 0 24px rgba(128, 203, 196, 0.07);
}

.team-card--founder {
  border-color: rgba(128, 203, 196, 0.70);
  box-shadow: 0 0 36px rgba(128, 203, 196, 0.16);
}

/* Avatar */
.avatar-wrap {
  position: relative;
  width: 108px;
  height: 108px;
  border-radius: 50%;
  margin-bottom: 1rem;
  flex-shrink: 0;
}

.avatar-wrap--founder {
  width: 126px;
  height: 126px;
}

/* Capa de iniciales (siempre visible debajo) */
.avatar-fallback {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: rgba(128, 203, 196, 0.12);
  border: 2px solid #80cbc4;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.85rem;
  font-weight: 800;
  color: #80cbc4;
  letter-spacing: 0.05em;
}

.avatar-wrap--founder .avatar-fallback {
  border-width: 3px;
  font-size: 1.85rem;
}

/* Capa de foto (encima; si falla la carga se oculta con @error) */
.avatar-photo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  object-position: center top;
  border: 2px solid #80cbc4;
  display: block;
}

.avatar-wrap--founder .avatar-photo {
  border-width: 3px;
}

/* Badge Fundador */
.founder-badge {
  display: inline-block;
  background: rgba(128, 203, 196, 0.15);
  color: #80cbc4;
  border: 1px solid rgba(128, 203, 196, 0.35);
  border-radius: 20px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  padding: 0.22rem 0.8rem;
  margin-bottom: 0.5rem;
}

/* Info del miembro */
.member-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
  width: 100%;
}

.member-name {
  color: #ffffff;
  font-size: 0.95rem;
  font-weight: 700;
  margin: 0;
  line-height: 1.3;
}

.member-name--founder {
  font-size: 1.05rem;
}

.member-role {
  color: #80cbc4;
  font-size: 0.78rem;
  font-weight: 500;
}

.member-email {
  color: #b2dfdb;
  font-size: 0.76rem;
  text-decoration: none;
  margin-top: 0.1rem;
  transition: color 0.2s;
  word-break: break-all;
}

.member-email:hover {
  color: #80cbc4;
  text-decoration: underline;
}

/* Redes sociales */
.social-links {
  display: flex;
  gap: 0.45rem;
  margin-top: 0.65rem;
  justify-content: center;
}

.social-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: rgba(128, 203, 196, 0.1);
  color: #80cbc4;
  transition: background 0.2s, color 0.2s;
  text-decoration: none;
}

.social-btn:hover {
  background: rgba(128, 203, 196, 0.22);
  color: #ffffff;
}

/* Mobile: columna, fundador arriba */
@media (max-width: 680px) {
  .team-grid {
    flex-direction: column;
    align-items: center;
  }

  .team-card {
    max-width: 100%;
    width: 100%;
  }

  .team-card--founder {
    order: -1;
  }
}
</style>