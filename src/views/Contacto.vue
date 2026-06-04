<template>
  <section class="page-section">
    <h1>Contacto</h1>
    <p>¿Tienes dudas, sugerencias o comentarios? Escríbenos o síguenos en nuestras redes:</p>

    <div class="contact-options">
  <a 
    href="https://mail.google.com/mail/?view=cm&fs=1&to=la.redut.01@gmail.com" 
    target="_blank" 
    rel="noopener noreferrer" 
    class="contact-btn"
  >
    ✉️ Enviar correo
  </a>
  <a href="https://facebook.com/RedUT" target="_blank" class="contact-btn">📘 Facebook</a>
  <a href="https://instagram.com/RedUT" target="_blank" class="contact-btn">📸 Instagram</a>
  <a href="https://x.com/RedUT" target="_blank" class="contact-btn">🐦 X (Twitter)</a>
</div>
  </section>
</template>

<style scoped>
.page-section {
  max-width: 900px;
  margin: 3rem auto;
  padding: 2rem;
  color: #c8e6d9;
  text-align: center;
}
.contact-options {
  margin-top: 2rem;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1rem;
}
.contact-btn {
  background: #03837b;
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s;
}
.contact-btn:hover {
  background: #00a088;
  transform: translateY(-2px);
}
</style>



