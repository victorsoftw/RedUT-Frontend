<!-- frontend/src/views/ProfileView.vue -->
<template>
  <div class="profile-view">
    
    <!-- Cover Photo -->
    <div class="profile-cover">
      <div class="cover-gradient"></div>
    </div>

    <!-- Profile Header -->
    <div class="profile-header">
      <div class="profile-header-content">
        
        <!-- Avatar -->
        <div class="avatar-section">
          <div class="avatar-container">
            <img 
              :src="userProfile?.foto || '/default-avatar.png'" 
              alt="Foto de perfil" 
              class="profile-avatar"
            />
            <button v-if="isOwnProfile" class="edit-avatar-btn" @click="showPhotoModal = true">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
              </svg>
            </button>
          </div>
          
          <div class="user-main-info">
            <h1 class="user-name">{{ userProfile?.nombre }} {{ userProfile?.apellidos || '' }}</h1>
            <p class="user-username">@{{ userProfile?.username }}</p>
            <p class="user-career">{{ carreraName }}</p>
          </div>
        </div>

        <!-- Actions -->
        <div class="profile-actions">
          <button v-if="isOwnProfile" class="btn-primary" @click="isEditing = !isEditing">
            {{ isEditing ? 'Cancelar' : 'Editar Perfil' }}
          </button>
          <button v-else class="btn-primary">
            Agregar Amigo
          </button>
        </div>

      </div>
    </div>

    <!-- Profile Content -->
    <div class="profile-content">
      
      <!-- Sidebar con información -->
      <aside class="profile-sidebar">
        
        <!-- Información personal -->
        <div class="info-card">
          <h3 class="card-title">Información</h3>
          
          <div class="info-items">
            <div class="info-item" v-if="userProfile?.email">
              <span class="info-icon">📧</span>
              <div>
                <p class="info-label">Email</p>
                <p class="info-value">{{ userProfile.email }}</p>
              </div>
            </div>

            <div class="info-item" v-if="profileData?.telefono">
              <span class="info-icon">📱</span>
              <div>
                <p class="info-label">Teléfono</p>
                <p class="info-value">{{ profileData.telefono }}</p>
              </div>
            </div>

            <div class="info-item" v-if="profileData?.birthday">
              <span class="info-icon">🎂</span>
              <div>
                <p class="info-label">Cumpleaños</p>
                <p class="info-value">{{ formatDate(profileData.birthday) }}</p>
              </div>
            </div>

            <div class="info-item" v-if="profileData?.genero">
              <span class="info-icon">👤</span>
              <div>
                <p class="info-label">Género</p>
                <p class="info-value">{{ profileData.genero }}</p>
              </div>
            </div>

            <div class="info-item" v-if="profileData?.ubicacion">
              <span class="info-icon">📍</span>
              <div>
                <p class="info-label">Ubicación</p>
                <p class="info-value">{{ profileData.ubicacion }}</p>
              </div>
            </div>

            <div class="info-item" v-if="sentimentalStatus">
              <span class="info-icon">❤️</span>
              <div>
                <p class="info-label">Estado sentimental</p>
                <p class="info-value">{{ sentimentalStatus }}</p>
              </div>
            </div>

            <div class="info-item" v-if="extracurricularActivity">
              <span class="info-icon">🎯</span>
              <div>
                <p class="info-label">Actividad extracurricular</p>
                <p class="info-value">{{ extracurricularActivity }}</p>
              </div>
            </div>

            <div class="info-item" v-if="profileData?.website">
              <span class="info-icon">🌐</span>
              <div>
                <p class="info-label">Sitio web</p>
                <a :href="profileData.website" target="_blank" class="info-link">
                  {{ profileData.website }}
                </a>
              </div>
            </div>
          </div>

          <div v-if="profileData?.description" class="bio-section">
            <h4>Acerca de mí</h4>
            <p class="bio-text">{{ profileData.description }}</p>
          </div>
        </div>

        <!-- Hobbies -->
        <div class="info-card">
          <div class="card-header">
            <h3 class="card-title">Hobbies</h3>
            <button v-if="isOwnProfile" class="btn-icon" @click="showHobbiesModal = true">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
              </svg>
            </button>
          </div>

          <div class="hobbies-list">
            <span v-for="hobby in userHobbies" :key="hobby.id" class="hobby-tag">
              {{ hobby.nombre }}
            </span>
            <p v-if="userHobbies.length === 0" class="empty-text">
              {{ isOwnProfile ? 'Agrega tus hobbies' : 'Sin hobbies' }}
            </p>
          </div>
        </div>

        <!-- Estadísticas -->
        <div class="info-card">
          <h3 class="card-title">Estadísticas</h3>
          <div class="stats-list">
            <div class="stat-row">
              <span>Publicaciones</span>
              <span class="stat-value">0</span>
            </div>
            <div class="stat-row">
              <span>Amigos</span>
              <span class="stat-value">0</span>
            </div>
            <div class="stat-row">
              <span>Grupos</span>
              <span class="stat-value">0</span>
            </div>
          </div>
        </div>

      </aside>

      <!-- Contenido principal -->
      <main class="profile-main">
        
        <!-- Formulario de edición -->
        <div v-if="isEditing" class="edit-profile-section">
          <EditProfileForm 
            :profile="profileData"
            @updated="handleProfileUpdated"
            @cancel="isEditing = false"
          />
        </div>

        <!-- Posts del usuario -->
        <div v-else class="user-posts">
          <h3 class="section-title">Publicaciones</h3>
          
          <div v-if="loadingPosts" class="loading-state">
            <div class="spinner"></div>
            <p>Cargando publicaciones...</p>
          </div>

          <div v-else-if="userPosts.length === 0" class="empty-state">
            <div class="empty-icon">📝</div>
            <h4>Sin publicaciones</h4>
            <p>{{ isOwnProfile ? 'Comparte tu primera publicación' : 'Este usuario aún no ha publicado nada' }}</p>
          </div>

          <div v-else class="posts-list">
            <PostCard 
              v-for="post in userPosts" 
              :key="post.id" 
              :post="post"
              @like="handleLike"
              @comment="handleComment"
              @share="handleShare"
            />
          </div>
        </div>

      </main>

    </div>

    <!-- Modales -->
    <PhotoUploadModal 
      v-if="showPhotoModal"
      @close="showPhotoModal = false"
      @uploaded="handlePhotoUploaded"
    />

    <HobbiesModal
      v-if="showHobbiesModal"
      :userHobbies="userHobbies"
      @close="showHobbiesModal = false"
      @updated="loadHobbies"
    />

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getMyProfile, getMyHobbies } from '../services/profile'
import { CARRERAS_MAP } from '../services/auth'
import PostCard from '../components/Feed/PostCard.vue'
import EditProfileForm from '../components/Profile/EditProfileForm.vue'
import PhotoUploadModal from '../components/Profile/PhotoUploadModal.vue'
import HobbiesModal from '../components/Profile/HobbiesModal.vue'

const route = useRoute()

const userProfile = ref(null)
const profileData = ref(null)
const userHobbies = ref([])
const userPosts = ref([])
const isEditing = ref(false)
const loadingPosts = ref(false)
const showPhotoModal = ref(false)
const showHobbiesModal = ref(false)

// Computed
const isOwnProfile = computed(() => {
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}')
  return !route.params.id || currentUser.id === parseInt(route.params.id)
})

const carreraName = computed(() => {
  if (!userProfile.value?.matricula) return ''
  const prefijo = `al${userProfile.value.matricula.substring(0, 2)}`
  return CARRERAS_MAP[prefijo]?.nombre || ''
})

const sentimentalStatus = computed(() => {
  return profileData.value?.sentimental_status?.status || null
})

const extracurricularActivity = computed(() => {
  return profileData.value?.actividad_extracurricular?.nombre || null
})

// Métodos
const loadProfile = async () => {
  try {
    const response = await getMyProfile()
    userProfile.value = response.data.user
    profileData.value = response.data.profile
  } catch (error) {
    console.error('Error al cargar perfil:', error)
  }
}

const loadHobbies = async () => {
  try {
    const response = await getMyHobbies()
    userHobbies.value = response.data
  } catch (error) {
    console.error('Error al cargar hobbies:', error)
  }
}

const loadPosts = async () => {
  loadingPosts.value = true
  // TODO: Implementar carga de posts del usuario
  setTimeout(() => {
    userPosts.value = []
    loadingPosts.value = false
  }, 500)
}

const handleProfileUpdated = (updatedProfile) => {
  profileData.value = { ...profileData.value, ...updatedProfile }
  isEditing.value = false
}

const handlePhotoUploaded = (photoUrl) => {
  if (userProfile.value) {
    userProfile.value.foto = photoUrl
    
    // Actualizar en localStorage
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}')
    currentUser.foto = photoUrl
    localStorage.setItem('user', JSON.stringify(currentUser))
  }
  showPhotoModal.value = false
}

const handleLike = (postId) => {
  console.log('Like post:', postId)
}

const handleComment = (postId) => {
  console.log('Comment post:', postId)
}

const handleShare = (postId) => {
  console.log('Share post:', postId)
}

const formatDate = (date) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

// Lifecycle
onMounted(() => {
  loadProfile()
  loadHobbies()
  loadPosts()
})
</script>

<style scoped>
.profile-view {
  background: #f0f2f5;
  min-height: 100vh;
}

/* === COVER === */
.profile-cover {
  height: 320px;
  background: linear-gradient(135deg, #00b49d 0%, #006a55 100%);
  position: relative;
}

.cover-gradient {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.3), transparent);
}

/* === HEADER === */
.profile-header {
  background: white;
  border-bottom: 1px solid #e4e6eb;
}

.profile-header-content {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 1rem;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
}

.avatar-section {
  display: flex;
  align-items: flex-end;
  gap: 1rem;
  margin-top: -60px;
}

.avatar-container {
  position: relative;
}

.profile-avatar {
  width: 168px;
  height: 168px;
  border-radius: 50%;
  border: 4px solid white;
  object-fit: cover;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.edit-avatar-btn {
  position: absolute;
  bottom: 8px;
  right: 8px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #e4e6eb;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.edit-avatar-btn:hover {
  background: #d8dadf;
}

.edit-avatar-btn svg {
  width: 20px;
  height: 20px;
  color: #050505;
}

.user-main-info {
  padding-bottom: 1rem;
}

.user-name {
  font-size: 2rem;
  font-weight: 700;
  color: #050505;
  margin: 0 0 0.25rem 0;
}

.user-username {
  font-size: 0.95rem;
  color: #65676b;
  margin: 0;
}

.user-career {
  font-size: 0.9rem;
  color: #00b49d;
  font-weight: 600;
  margin: 0.25rem 0 0 0;
}

.profile-actions {
  padding-bottom: 1rem;
}

.btn-primary {
  padding: 0.6rem 1.5rem;
  background: #00b49d;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary:hover {
  background: #009688;
}

/* === CONTENT === */
.profile-content {
  max-width: 1100px;
  margin: 1rem auto;
  padding: 0 1rem;
  display: grid;
  grid-template-columns: 360px 1fr;
  gap: 1rem;
}

/* === SIDEBAR === */
.profile-sidebar {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.info-card {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.card-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #050505;
  margin: 0 0 1rem 0;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.btn-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #f0f2f5;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-icon:hover {
  background: #e4e6eb;
}

.btn-icon svg {
  width: 20px;
  height: 20px;
  color: #050505;
}

.info-items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.info-item {
  display: flex;
  gap: 0.75rem;
}

.info-icon {
  font-size: 1.25rem;
}

.info-label {
  font-size: 0.8rem;
  color: #65676b;
  margin: 0 0 0.25rem 0;
}

.info-value {
  font-size: 0.95rem;
  color: #050505;
  font-weight: 500;
  margin: 0;
}

.info-link {
  font-size: 0.95rem;
  color: #00b49d;
  text-decoration: none;
}

.info-link:hover {
  text-decoration: underline;
}

.bio-section {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e4e6eb;
}

.bio-section h4 {
  font-size: 1rem;
  margin: 0 0 0.5rem 0;
  color: #050505;
}

.bio-text {
  font-size: 0.95rem;
  color: #050505;
  line-height: 1.5;
  margin: 0;
}

/* Hobbies */
.hobbies-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.hobby-tag {
  padding: 0.4rem 0.8rem;
  background: #e7f3f1;
  color: #00b49d;
  border-radius: 16px;
  font-size: 0.85rem;
  font-weight: 600;
}

.empty-text {
  color: #65676b;
  font-size: 0.9rem;
  margin: 0;
}

/* Stats */
.stats-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-value {
  font-weight: 700;
  color: #00b49d;
}

/* === MAIN CONTENT === */
.profile-main {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.section-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #050505;
  margin: 0 0 1rem 0;
}

.loading-state,
.empty-state {
  background: white;
  border-radius: 8px;
  padding: 3rem;
  text-align: center;
}

.spinner {
  border: 4px solid #f0f2f5;
  border-top: 4px solid #00b49d;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.empty-state h4 {
  color: #050505;
  margin-bottom: 0.5rem;
}

.empty-state p {
  color: #65676b;
}

.posts-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

/* === RESPONSIVE === */
@media (max-width: 968px) {
  .profile-content {
    grid-template-columns: 1fr;
  }

  .profile-header-content {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .avatar-section {
    flex-direction: column;
    align-items: center;
  }
}

@media (max-width: 640px) {
  .profile-cover {
    height: 200px;
  }

  .profile-avatar {
    width: 120px;
    height: 120px;
  }

  .user-name {
    font-size: 1.5rem;
  }
}
</style>