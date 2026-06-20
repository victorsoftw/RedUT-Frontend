<template>
  <div class="about-container">
    <!-- Hero Section -->
    <section class="hero-section">
      <div class="hero-content">
        <h1 class="hero-title">Acerca de <span>RedUT</span></h1>
        <p class="hero-description">
          RedUT (Red Universidad Tecnológica) es una plataforma web de red social diseñada exclusivamente para estudiantes 
          de la Universidad Tecnológica de la Costa. Funciona como un espacio digital seguro donde la comunidad universitaria 
          puede interactuar, compartir contenido, comercializar productos/servicios entre estudiantes y mantenerse informada sobre 
          eventos universitarios. A diferencia de redes sociales públicas como Facebook o Instagram, RedUT está restringida únicamente 
          a estudiantes con correo institucional verificado (@utdelacosta.edu.mx), garantizando un ambiente controlado y enfocado en la 
          comunidad universitaria.
        </p>
      </div>
    </section>

    <!-- Team Section -->
    <section class="team-section">
      <h2 class="section-title">EQUIPO DE DESARROLLO</h2>

      <div class="team-grid">
        <!-- Tarjeta 1 (Víctor) -->
        <div class="team-card">
          <div class="avatar-container">
            <img src="/avatar-default.svg" alt="Avatar" class="team-avatar" />
          </div>
          <h3 class="team-name">Victor Saul Bautista Filomeno</h3>
          <div class="team-role">Desarrollador Fullstack</div>
          <div class="team-social">
            <a href="https://mail.google.com/mail/?view=cm&fs=1&to=al05-023-0323@utdelacosta.edu.mx" target="_blank" class="social-icon" title="Correo Institucional">
              <Mail class="w-5 h-5" />
            </a>
            <a href="#" class="social-icon" title="Instagram">
              <Instagram class="w-5 h-5" />
            </a>
            <a href="https://www.linkedin.com/in/idgs-victor-bautista-3a231b31b?utm_source=share_via&utm_content=profile&utm_medium=member_android" target="_blank" class="social-icon" title="LinkedIn">
              <Linkedin class="w-5 h-5" />
            </a>
            <a href="#" class="social-icon" title="GitHub">
              <Github class="w-5 h-5" />
            </a>
          </div>
        </div>

        <!-- Tarjeta 2 (Williams) -->
        <div class="team-card">
          <div class="avatar-container">
            <img src="/avatar-default.svg" alt="Avatar" class="team-avatar" />
          </div>
          <h3 class="team-name">Williams Jahzeel Ugarte Castellanos</h3>
          <div class="team-role">Desarrollador Fullstack</div>
          <div class="team-social">
            <a href="https://mail.google.com/mail/?view=cm&fs=1&to=al05-010-0323@utdelacosta.edu.mx" target="_blank" class="social-icon" title="Correo Institucional">
              <Mail class="w-5 h-5" />
            </a>
            <a href="#" class="social-icon" title="Instagram">
              <Instagram class="w-5 h-5" />
            </a>
            <a href="https://www.linkedin.com/in/idgs-williams-jahzeel-ugarte-castellanos-b6b085337?utm_source=share_via&utm_content=profile&utm_medium=member_android" target="_blank" class="social-icon" title="LinkedIn">
              <Linkedin class="w-5 h-5" />
            </a>
            <a href="#" class="social-icon" title="GitHub">
              <Github class="w-5 h-5" />
            </a>
          </div>
        </div>

        <!-- Tarjeta 3 (Brandon) -->
        <div class="team-card">
          <div class="avatar-container">
            <img src="/avatar-default.svg" alt="Avatar" class="team-avatar" />
          </div>
          <h3 class="team-name">Brandon Jasiel Gonzalez Gonzalez</h3>
          <div class="team-role">Desarrollador Fullstack</div>
          <div class="team-social">
            <a href="https://mail.google.com/mail/?view=cm&fs=1&to=al05-008-0323@utdelacosta.edu.mx" target="_blank" class="social-icon" title="Correo Institucional">
              <Mail class="w-5 h-5" />
            </a>
            <a href="#" class="social-icon" title="Instagram">
              <Instagram class="w-5 h-5" />
            </a>
            <a href="https://www.linkedin.com/in/idgs-brandon-gonzalez-3b7554337?utm_source=share_via&utm_content=profile&utm_medium=member_ios" target="_blank" class="social-icon" title="LinkedIn">
              <Linkedin class="w-5 h-5" />
            </a>
            <a href="#" class="social-icon" title="GitHub">
              <Github class="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { Mail, Twitter, Instagram, Github, Linkedin } from 'lucide-vue-next'
</script>

<style scoped>
/* Variables y estructura principal */
.about-container {
  min-height: 100vh;
  background-color: #f8f9fa;
  padding-bottom: 5rem;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}

/* Hero Section */
.hero-section {
  background: linear-gradient(135deg, #03837b 0%, #025954 100%);
  padding: 6rem 2rem;
  text-align: center;
  color: white;
  position: relative;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(3, 131, 123, 0.2);
}

.hero-section::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 60%);
  animation: rotate 30s linear infinite;
  pointer-events: none;
}

@keyframes rotate {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.hero-content {
  max-width: 900px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
}

.hero-title {
  font-size: 3.5rem;
  font-weight: 800;
  margin-bottom: 1.5rem;
  letter-spacing: -1px;
}

.hero-title span {
  color: #a3e6e1;
}

.hero-description {
  font-size: 1.15rem;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.9);
  text-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

/* Team Section */
.team-section {
  max-width: 1100px;
  margin: -3rem auto 0;
  padding: 0 2rem;
  position: relative;
  z-index: 2;
}

.section-title {
  text-align: center;
  font-size: 2.2rem;
  font-weight: 800;
  color: #02302e; /* Darker green matching the reference */
  margin-top: 5rem;
  margin-bottom: 3rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Formación en Fila */
.team-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
  width: 100%;
}

/* Tarjetas de Equipo */
.team-card {
  background: white;
  border-radius: 12px;
  padding: 2.5rem 2rem 2rem;
  text-align: center;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  position: relative;
  border: 1px solid rgba(0,0,0,0.03);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.team-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 15px 30px rgba(0, 0, 0, 0.1);
}

.avatar-container {
  width: 140px;
  height: 140px;
  margin: 0 auto 1.5rem;
  border-radius: 12px; /* Slightly rounded corners if you prefer, but you asked for circular. Let's force circular! */
  overflow: hidden;
  box-shadow: 0 5px 15px rgba(0,0,0,0.08);
}

.team-avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%; /* Ensuring circular as requested */
  background-color: #f1f5f9;
}

.team-name {
  font-size: 1.15rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.4rem;
  line-height: 1.4;
}

.team-role {
  color: #03837b;
  font-weight: 600;
  font-size: 0.95rem;
  margin-bottom: 1.5rem;
}

.team-social {
  display: flex;
  justify-content: center;
  gap: 1rem;
  margin-top: auto;
}

.social-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #f1f5f9;
  color: #94a3b8;
  font-size: 1.1rem;
  text-decoration: none;
  transition: all 0.2s ease;
}

.social-icon:hover {
  background: #e2e8f0;
  color: #475569;
  transform: scale(1.05);
}

/* Responsividad */
@media (max-width: 768px) {
  .hero-title {
    font-size: 2.5rem;
  }
  
  .hero-description {
    font-size: 1rem;
  }
}
</style>



