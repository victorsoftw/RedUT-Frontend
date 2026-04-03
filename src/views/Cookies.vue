<template>
  <section class="page-section">
    <h1>COOKIES RedUT</h1>
    <div style="margin: 2rem 0;"></div>
    <p>
    Usamos cookies propias y de terceros para mejorar la experiencia, analizar uso y mostrar contenido personalizado. Aceptar / Rechazar / Configurar  
    </p>
    <div style="margin: 1rem 0;"></div>
    <p>
    Al aceptar: guardar consentimiento en backend (POST /consent/cookies) y en localStorage con fecha.  
    </p>
    <p>
      Mostrar opción de “Configurar” con toggle para categorías (necesarias, analítica, publicidad, funcionales). Necesarias = siempre activas.
    </p>
    <hr style="border: 1px solid #00b49d; margin: 2rem 0;" />
    <div style="margin: 2rem 0;"></div>
    <p>
    
        <li>Qué son cookies; lista de cookies usadas (nombre, proveedor, propósito, duración). Ejemplo: _session, XSRF-TOKEN, _ga (Google Analytics).
        </li>
        <div style="margin: 1rem 0;"></div>
        <li>
          Cómo deshabilitarlas (enlace a settings del navegador) y cómo revocar consentimiento (enlace a /settings/privacy en la app).

        </li>     
    </p>
  </section>
</template>

<style scoped>
.page-section {
  max-width: 900px;
  margin: 3rem auto;
  padding: 2rem;
  color: #c8e6d9;
}
h1 {
  color: #00b49d;
}
</style>
