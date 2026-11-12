<!-- frontend/src/views/ProfileView.vue - HEADER FIXED -->
<template>
  <div class="profile-view">
    
    <!-- Loading state -->
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Cargando perfil...</p>
    </div>
    <!-- Profile not found -->
    <div v-else-if="profileNotFound" class="error-container">
      <div class="error-icon"><Frown class="w-16 h-16 inline-icon" /></div>
      <h2>Perfil no encontrado</h2>
      <p>El usuario que buscas no existe o ha sido eliminado.</p>
      <button @click="$router.push('/inicio')" class="btn-primary">Volver al inicio</button>
    </div>
    <!-- Profile content -->
    <template v-else>
      <!-- Portada: foto del estudiante o el verde por defecto -->
      <div class="profile-cover" :class="{ 'has-photo': coverUrl }">
        <img
          v-if="coverUrl"
          :src="coverUrl"
          alt="Foto de portada"
          class="cover-photo"
          :style="{ objectPosition: `center ${coverPos}%` }"
          @click="lightboxSrc = coverUrl"
        />
        <div class="cover-gradient"></div>
        <button
          v-if="isOwnProfile && !previewMode"
          class="edit-cover-btn"
          @click="showCoverModal = true"
        >
          <Camera class="w-4 h-4" />
          <span>{{ coverUrl ? 'Editar portada' : 'Agregar portada' }}</span>
        </button>
      </div>
      <!-- Profile Header - REDISEÑADO -->
      <div class="profile-header">
        <div class="profile-header-content">
          
          <!-- Avatar a la izquierda -->
          <div class="avatar-wrapper">
            <div class="avatar-container">
              <img 
                :src="userAvatar" 
                alt="Foto de perfil" 
                class="profile-avatar"
                @click="lightboxSrc = userAvatar"
                style="cursor: pointer;"
              />
              <button v-if="isOwnProfile && !previewMode" class="edit-avatar-btn" @click="showPhotoMenu = !showPhotoMenu">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                </svg>
              </button>
              
              <!-- Menú de opciones de foto -->
              <div v-if="showPhotoMenu" class="photo-menu">
                <button @click="handleChangePhoto" class="menu-item">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                  </svg>
                  <span>Cambiar foto</span>
                </button>
                <button 
                  v-if="userProfile?.foto && !isGooglePhoto" 
                  @click="handleDeletePhoto" 
                  class="menu-item delete"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                  </svg>
                  <span>Eliminar foto</span>
                </button>
              </div>
            </div>
          </div>
          <!-- Info central - TODO EN FONDO BLANCO -->
          <div class="user-info-section">
            <h1 class="user-name">{{ userName }}</h1>
            <p class="user-username">
              @{{ userProfile?.username }}
              <span v-if="amigosMutuos" class="badge-mutual" title="Te sigue y le sigues">Amigos</span>
            </p>
            
            <div class="user-academic-info">
              <p class="user-career">{{ carreraName }}</p>
              <p class="user-direccion">{{ direccionName }}</p>
              <p class="user-universidad">{{ universidadName }}</p>
            </div>
          </div>
          <!-- Actions a la derecha -->
          <div class="profile-actions">
            <!-- Vista previa para propietario -->
            <div v-if="isOwnProfile" class="action-buttons">
              <button 
                v-if="!isEditing" 
                class="btn-secondary" 
                @click="togglePreviewMode"
                :class="{ 'active': previewMode }"
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                </svg>
                {{ previewMode ? 'Volver a mi vista' : 'Ver como visitante' }}
              </button>
              <button class="btn-primary" @click="isEditing = !isEditing">
                <svg viewBox="0 0 24 24" fill="currentColor" v-if="!isEditing">
                  <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                </svg>
                {{ isEditing ? 'Cancelar' : 'Editar Perfil' }}
              </button>
            </div>
            
            <!-- Botones para visitantes -->
            <div v-else class="action-buttons">
              <template v-if="!isBlocked">
                <button 
                  class="btn-secondary" 
                  @click="handleMessage"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z"/>
                  </svg>
                  Mensaje
                </button>
                <button 
                  v-if="!isFollowing" 
                  class="btn-primary" 
                  @click="handleFollow"
                  :disabled="followLoading"
                >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
                </svg>
                {{ followLoading ? 'Cargando...' : 'Seguir' }}
              </button>
              <button 
                v-else 
                class="btn-secondary" 
                @click="handleUnfollow"
                :disabled="followLoading"
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"/>
                </svg>
                {{ followLoading ? 'Cargando...' : 'Siguiendo' }}
              </button>
              </template>
              <!-- Menú 3 puntos  —  RF-028 -->
              <div class="more-options-menu" ref="moreMenuRef">
                <button class="btn-more-options" @click="showMoreMenu = !showMoreMenu" title="Más opciones">
                  <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                    <circle cx="12" cy="5" r="2"/>
                    <circle cx="12" cy="12" r="2"/>
                    <circle cx="12" cy="19" r="2"/>
                  </svg>
                </button>
                <transition name="dropdown">
                  <div v-if="showMoreMenu" class="more-dropdown">
                    <button class="more-dropdown-item report" @click="handleReportUser">
                      <Flag class="inline-icon w-4 h-4" /> Reportar usuario
                    </button>
                    <button class="more-dropdown-item block" @click="handleBlockUser">
                      <Ban class="inline-icon w-4 h-4" /> {{ isBlocked ? 'Desbloquear usuario' : 'Bloquear usuario' }}
                    </button>
                  </div>
                </transition>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- Alerta de modo preview -->
      <div v-if="previewMode" class="preview-alert">
        <div class="preview-alert-content">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
          </svg>
          <span>Estás viendo tu perfil como lo ven otros usuarios. Los campos con 🔒 están ocultos para visitantes.</span>
          <button @click="togglePreviewMode" class="close-preview">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        </div>
      </div>
      
      <!-- ESTADO BLOQUEADO -->
      <div v-if="isBlocked" class="blocked-state-container">
        <div class="blocked-icon"><Ban class="w-16 h-16 inline-icon" /></div>
        <h2>Usuario no disponible</h2>
        <p>No puedes ver el contenido de este usuario.</p>
      </div>

      <!-- Profile Content -->
      <div v-else class="profile-content" :class="{ 'is-editing': isEditing }">
        
       <!-- Sidebar con información -->
      <aside class="profile-sidebar" v-if="!isEditing">
        
        <!-- Información personal -->
        <div class="info-card">
          <h3 class="card-title">Información</h3>
          
          <div class="info-items">
            
            <!-- NOMBRE COMPLETO - NUEVO -->
            <div class="info-item" v-if="shouldShowField('name') && userName !== 'Usuario'">
              <User class="info-icon w-5 h-5 inline-icon" />
              <div class="info-content">
                <p class="info-label">
                  Nombre completo
                  <span v-if="isOwnProfile && !showName && !previewMode" class="privacy-indicator"><Lock class="w-3 h-3 inline-icon" /></span>
                </p>
                <p class="info-value">{{ userName }}</p>
              </div>
            </div>
            <!-- Email (con privacidad) -->
            <div class="info-item" v-if="shouldShowField('email') && userProfile?.email">
              <Mail class="info-icon w-5 h-5 inline-icon" />
              <div class="info-content">
                <p class="info-label">
                  Email
                  <span v-if="isOwnProfile && !showEmail && !previewMode" class="privacy-indicator"><Lock class="w-3 h-3 inline-icon" /></span>
                </p>
                <p class="info-value">{{ userProfile.email }}</p>
              </div>
            </div>
            <!-- Matrícula (con privacidad NUEVA) -->
            <div class="info-item" v-if="shouldShowField('matricula') && userProfile?.matricula">
              <GraduationCap class="info-icon w-5 h-5 inline-icon" />
              <div class="info-content">
                <p class="info-label">
                  Matrícula
                  <span v-if="isOwnProfile && !showMatricula && !previewMode" class="privacy-indicator"><Lock class="w-3 h-3 inline-icon" /></span>
                </p>
                <p class="info-value">{{ userProfile.matricula }}</p>
              </div>
            </div>
            <!-- Teléfono (con privacidad) -->
            <div class="info-item" v-if="profileData?.telefono && shouldShowField('phone')">
              <Smartphone class="info-icon w-5 h-5 inline-icon" />
              <div class="info-content">
                <p class="info-label">
                  Teléfono
                  <span v-if="isOwnProfile && !showPhone && !previewMode" class="privacy-indicator"><Lock class="w-3 h-3 inline-icon" /></span>
                </p>
                <p class="info-value">{{ profileData.telefono }}</p>
              </div>
            </div>
            <!-- Cumpleaños (con privacidad) -->
            <div class="info-item" v-if="profileData?.birthday && shouldShowField('birthday')">
              <Cake class="info-icon w-5 h-5 inline-icon" />
              <div class="info-content">
                <p class="info-label">
                  Cumpleaños
                  <span v-if="isOwnProfile && !showBirthday && !previewMode" class="privacy-indicator"><Lock class="w-3 h-3 inline-icon" /></span>
                </p>
                <p class="info-value">{{ formatDate(profileData.birthday) }}</p>
              </div>
            </div>
            <!-- Género (con privacidad) -->
            <div class="info-item" v-if="profileData?.genero && shouldShowField('genero')">
              <User class="info-icon w-5 h-5 inline-icon" />
              <div class="info-content">
                <p class="info-label">
                  Género
                  <span v-if="isOwnProfile && !showGenero && !previewMode" class="privacy-indicator"><Lock class="w-3 h-3 inline-icon" /></span>
                </p>
                <p class="info-value">{{ formatGenero(profileData.genero) }}</p>
              </div>
            </div>
            <!-- Ubicación (con privacidad) -->
            <div class="info-item" v-if="profileData?.ubicacion && shouldShowField('ubicacion')">
              <MapPin class="info-icon w-5 h-5 inline-icon" />
              <div class="info-content">
                <p class="info-label">
                  Ubicación
                  <span v-if="isOwnProfile && !showUbicacion && !previewMode" class="privacy-indicator"><Lock class="w-3 h-3 inline-icon" /></span>
                </p>
                <p class="info-value">{{ profileData.ubicacion }}</p>
              </div>
            </div>
            <!-- Website (con privacidad) -->
            <div class="info-item" v-if="profileData?.website && shouldShowField('website')">
              <Globe class="info-icon w-5 h-5 inline-icon" />
              <div class="info-content">
                <p class="info-label">
                  Sitio web
                  <span v-if="isOwnProfile && !showWebsite && !previewMode" class="privacy-indicator"><Lock class="w-3 h-3 inline-icon" /></span>
                </p>
                <a :href="profileData.website" target="_blank" class="info-link">
                  {{ profileData.website }}
                </a>
              </div>
            </div>
            <!-- Estado sentimental (con privacidad) -->
            <div class="info-item" v-if="sentimentalStatus && shouldShowField('sentimental')">
              <Heart class="info-icon w-5 h-5 inline-icon" />
              <div class="info-content">
                <p class="info-label">
                  Estado sentimental
                  <span v-if="isOwnProfile && !showSentimental && !previewMode" class="privacy-indicator"><Lock class="w-3 h-3 inline-icon" /></span>
                </p>
                <p class="info-value">{{ sentimentalStatus.status }}</p>
              </div>
            </div>
            <!-- Actividad extracurricular (con privacidad) -->
            <div class="info-item" v-if="actividadExtracurricular && shouldShowField('actividad')">
              <Target class="info-icon w-5 h-5 inline-icon" />
              <div class="info-content">
                <p class="info-label">
                  Actividad extracurricular
                  <span v-if="isOwnProfile && !showActividad && !previewMode" class="privacy-indicator"><Lock class="w-3 h-3 inline-icon" /></span>
                </p>
                <p class="info-value">{{ actividadExtracurricular.nombre }}</p>
              </div>
            </div>
          </div>
          <!-- Biografía (con privacidad) -->
          <div v-if="profileData?.description && shouldShowField('bio')" class="bio-section">
            <h4>
              Acerca de mí
              <span v-if="isOwnProfile && !showBio && !previewMode" class="privacy-indicator"><Lock class="w-3 h-3 inline-icon" /></span>
            </h4>
            <p class="bio-text">{{ profileData.description }}</p>
          </div>
        </div>
        <!-- Hobbies (con privacidad) -->
        <div class="info-card" v-if="shouldShowField('hobbies')">
          <div class="card-header">
            <h3 class="card-title">
              Hobbies
              <span v-if="isOwnProfile && !showHobbies && !previewMode" class="privacy-indicator"><Lock class="w-3 h-3 inline-icon" /></span>
            </h3>
            <button v-if="isOwnProfile && !previewMode" class="btn-icon" @click="showHobbiesModal = true">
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
        <!-- Estadísticas CLICKEABLES -->
        <div class="info-card stats-card">
          <h3 class="card-title">Estadísticas</h3>
          <div class="stats-grid">
            <div class="stat-item">
              <FileText class="stat-icon w-6 h-6 inline-icon" />
              <div class="stat-content">
                <p class="stat-value">{{ postsCount }}</p>
                <p class="stat-label">Publicaciones</p>
              </div>
            </div>
            <div class="stat-item clickeable" @click="openFollowersModal('followers')">
              <Users class="stat-icon w-6 h-6 inline-icon" />
              <div class="stat-content">
                <p class="stat-value">{{ followersCount }}</p>
                <p class="stat-label">{{ isOwnProfile ? 'Mis seguidores' : `Seguidores de @${userProfile?.username || ''}` }}</p>
              </div>
            </div>
            <div class="stat-item clickeable" @click="openFollowersModal('following')">
              <UserPlus class="stat-icon w-6 h-6 inline-icon" />
              <div class="stat-content">
                <p class="stat-value">{{ followingCount }}</p>
                <p class="stat-label">{{ isOwnProfile ? 'Personas que sigo' : `Personas que sigue` }}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
        <!-- Contenido principal -->
        <main class="profile-main">
          
          <!-- Formulario de edición -->
          <div v-if="isEditing" class="edit-profile-section">
            <EditProfileForm 
              :profile="editFormData"
              @updated="handleProfileUpdated"
              @cancel="isEditing = false"
            />
          </div>
          <!-- Posts del usuario -->
          <div v-else class="user-posts">
            <h3 class="section-title">Publicaciones</h3>
            
            <!-- DEBUG: Mostrar info -->
            <div v-if="postsError" class="error-debug">
              <p><strong>Error al cargar posts:</strong></p>
              <p>{{ postsError }}</p>
            </div>
            <!-- Loading posts -->
            <div v-if="postsLoading" class="posts-loading">
              <div class="spinner"></div>
              <p>Cargando publicaciones...</p>
            </div>
            <!-- Lista de posts -->
            <div v-else-if="userPosts.length > 0" class="posts-list">
              <PostCard 
                v-for="post in userPosts" 
                :key="post.id" 
                :post="post"
                @updated="loadUserPosts"
                @delete="handlePostDelete"
              />
            </div>
            <!-- Empty state -->
            <div v-else class="empty-state">
              <div class="empty-icon"><FileText class="w-12 h-12 inline-icon" /></div>
              <h4>{{ isOwnProfile ? 'Aún no has publicado nada' : 'Sin publicaciones' }}</h4>
              <p>{{ isOwnProfile ? 'Comparte tu primera publicación en Inicio' : 'Este usuario aún no ha publicado nada' }}</p>
            </div>
          </div>
        </main>
      </div>
    </template>
      <Teleport to="body">
        <PhotoUploadModal
          v-if="showUploadModal"
          :current-photo="userProfile?.foto"
          @close="showUploadModal = false"
          @uploaded="handlePhotoUploaded"
          @deleted="handlePhotoDeleted"
        />
        <CoverPhotoModal
          v-if="showCoverModal"
          :current-url="coverUrl"
          :current-pos="coverPos"
          @close="showCoverModal = false"
          @saved="handleCoverSaved"
        />
        <ReportModal
          v-if="showReportModal"
          target-type="user"
          :target-id="userProfile.id"
          @close="showReportModal = false"
        />
      </Teleport>
    <HobbiesModal
      v-if="showHobbiesModal"
      :userHobbies="userHobbies"
      @close="showHobbiesModal = false"
      @updated="loadProfile"
    />
    <FollowersModal
      v-if="showFollowersModal"
      :userId="userProfile?.id"
      :isOwnProfile="isOwnProfile"
      :initialTab="followersModalTab"
      @close="showFollowersModal = false"
    />

    <!-- Lightbox -->
    <Teleport to="body">
      <div v-if="lightboxSrc" class="lightbox" @click="lightboxSrc = null">
        <div class="lightbox-close" @click="lightboxSrc = null">✕</div>
        <img :src="lightboxSrc" alt="Fullscreen Image" @click.stop />
      </div>
    </Teleport>
  </div>
</template>
<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getMyProfile, getUserProfile, deleteProfilePhoto } from '../services/profile'
import { followUser, unfollowUser } from '../services/users'
import { blockUser, unblockUser } from '../services/friends'
import { getUserPosts, deletePost } from '../services/posts'
import EditProfileForm from '../components/Profile/EditProfileForm.vue'
import PhotoUploadModal from '../components/Profile/PhotoUploadModal.vue'
import CoverPhotoModal from '../components/Profile/CoverPhotoModal.vue'
import HobbiesModal from '../components/Profile/HobbiesModal.vue'
import FollowersModal from '../components/Profile/FollowersModal.vue'
import ReportModal from '../components/Common/ReportModal.vue'
import PostCard from '../components/Feed/PostCard.vue'
import { Camera, Frown, Flag, Ban, Lock, User, Mail, GraduationCap, Smartphone, Cake, MapPin, Globe, Heart, Target, FileText, Users, UserPlus } from 'lucide-vue-next'
const route = useRoute()
const router = useRouter()
const userProfile = ref(null)
const profileData = ref(null)
const userHobbies = ref([])
const sentimentalStatus = ref(null)
const actividadExtracurricular = ref(null)
const isEditing = ref(false)
const showPhotoModal = ref(false)
const showPhotoMenu = ref(false)
const activeTab = ref('posts')
const moreMenuRef = ref(null)
const showMoreMenu = ref(false)
const showReportModal = ref(false)
const showUploadModal = ref(false)
const showCoverModal = ref(false)
const showHobbiesModal = ref(false)
const showFollowersModal = ref(false)
const followersModalTab = ref('followers')
const isFollowing = ref(false)
const amigosMutuos = ref(false)
const lightboxSrc = ref(null)
const postsCount = ref(0)
const followersCount = ref(0)
const followingCount = ref(0)
const previewMode = ref(false)
const loading = ref(true)
const profileNotFound = ref(false)
const followLoading = ref(false)
const userPosts = ref([])
const postsLoading = ref(false)
const postsError = ref(null) // DEBUG
const isBlocked = ref(false)

// Computed
const isOwnProfile = computed(() => {
  if (!route.params.username) return true
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}')
  return route.params.username === currentUser.username
})
// Portada: null = fondo verde por defecto
const coverUrl = computed(() => profileData.value?.foto_portada || null)
const coverPos = computed(() => {
  const p = Number(profileData.value?.foto_portada_pos)
  return Number.isFinite(p) ? Math.min(100, Math.max(0, p)) : 50
})
const handleCoverSaved = ({ url, pos }) => {
  if (profileData.value) {
    profileData.value = { ...profileData.value, foto_portada: url, foto_portada_pos: pos }
  }
}
const isGooglePhoto = computed(() => {
  return userProfile.value?.foto?.includes('googleusercontent.com') || 
         userProfile.value?.foto?.includes('http')
})
const userName = computed(() => {
  if (!userProfile.value) return ''
  
  // Si es tu perfil Y NO estás en preview, muestra tu nombre siempre
  if (isOwnProfile.value && !previewMode.value) {
    const nombre = userProfile.value.nombre || ''
    const apellidos = userProfile.value.apellidos || ''
    return `${nombre} ${apellidos}`.trim() || userProfile.value.username || 'Usuario'
  }
  
  // Si estás en preview O es perfil ajeno, verifica privacidad
  if (!shouldShowField('name')) {
    // Si el nombre está oculto, retorna solo el username (sin @)
    return userProfile.value.username || 'Usuario'
  }
  
  // Si el nombre es público, muéstralo
  const nombre = userProfile.value.nombre || ''
  const apellidos = userProfile.value.apellidos || ''
  return `${nombre} ${apellidos}`.trim() || userProfile.value.username || 'Usuario'
})
const userAvatar = computed(() => {
  if (userProfile.value?.foto) {
    if (userProfile.value.foto.startsWith('http')) {
      return userProfile.value.foto
    }
    const apiUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
    return `${apiUrl}/media/file?path=${userProfile.value.foto}`
  }
  if (isOwnProfile.value) {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    if (user.foto) {
      if (user.foto.startsWith('http')) {
        return user.foto
      }
      const apiUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'
      return `${apiUrl}/media/file?path=${user.foto}`
    }
  }
  const genero = profileData.value?.genero?.toLowerCase() || 
                 JSON.parse(localStorage.getItem('user') || '{}').genero?.toLowerCase()
  
  if (genero === 'masculino') return '/avatar-male.svg'
  if (genero === 'femenino') return '/avatar-female.svg'
  return '/avatar-default.svg'
})
const carreraName = computed(() => userProfile.value?.carrera || 'Sin carrera')
const direccionName = computed(() => userProfile.value?.direccion || 'Sin dirección académica')
const universidadName = computed(() => userProfile.value?.universidad || 'Sin universidad')
// Privacidad computed
const showEmail = computed(() => profileData.value?.show_email ?? true)
const showName = computed(() => profileData.value?.show_name ?? true)
const showMatricula = computed(() => profileData.value?.show_matricula ?? true)
const showPhone = computed(() => profileData.value?.show_phone ?? false)
const showBirthday = computed(() => profileData.value?.show_birthday ?? true)
const showBio = computed(() => profileData.value?.show_bio ?? true)
const showGenero = computed(() => profileData.value?.show_genero ?? true)
const showUbicacion = computed(() => profileData.value?.show_ubicacion ?? true)
const showWebsite = computed(() => profileData.value?.show_website ?? true)
const showSentimental = computed(() => profileData.value?.show_sentimental ?? true)
const showActividad = computed(() => profileData.value?.show_actividad ?? true)
const showHobbies = computed(() => profileData.value?.show_hobbies ?? true)
const shouldShowField = (field) => {
  // Si es tu propio perfil Y NO estás en preview mode, muestra TODO
  if (isOwnProfile.value && !previewMode.value) {
    return true
  }
  
  // Si es perfil de otro O estás en preview mode, verifica privacidad
  const privacyMap = {
    'name': showName.value,
    'email': showEmail.value,
    'matricula': showMatricula.value,
    'phone': showPhone.value,
    'birthday': showBirthday.value,
    'bio': showBio.value,
    'genero': showGenero.value,
    'ubicacion': showUbicacion.value,
    'website': showWebsite.value,
    'sentimental': showSentimental.value,
    'actividad': showActividad.value,
    'hobbies': showHobbies.value,
  }
  
  return privacyMap[field] ?? true
}
const editFormData = computed(() => {
  return {
    ...userProfile.value,
    ...profileData.value,
    // Mapear sentimental_status (objeto del backend) al ENUM string que necesita el form
    estado_sentimental: sentimentalStatus.value?.status || profileData.value?.estado_sentimental || '',
  }
})
// Métodos
const togglePreviewMode = () => {
  previewMode.value = !previewMode.value
  if (previewMode.value) {
    isEditing.value = false
  }
}
const openFollowersModal = (tab) => {
  followersModalTab.value = tab
  showFollowersModal.value = true
}
const handleMessage = () => {
  if (userProfile.value?.id) {
    router.push(`/mensajes/${userProfile.value.id}`)
  }
}
const loadProfile = async () => {
  loading.value = true
  profileNotFound.value = false
  
  try {
    let response
    
    if (isOwnProfile.value) {
      response = await getMyProfile()
      isFollowing.value = false
      amigosMutuos.value = false
    } else {
      try {
        response = await getUserProfile(route.params.username)
        isBlocked.value = response.is_blocked || false
        isFollowing.value = response.relationship?.is_following || false
        amigosMutuos.value = response.relationship?.is_mutual || false
      } catch (error) {
        if (error.response?.status === 404) {
          profileNotFound.value = true
          loading.value = false
          return
        }
        throw error
      }
    }
    
    userProfile.value = response.user
    profileData.value = response.profile
    userHobbies.value = response.hobbies || []
    
    followersCount.value = response.user?.followers_count || response.stats?.followers_count || 0
    followingCount.value = response.user?.following_count || response.stats?.following_count || 0
    postsCount.value = response.stats?.posts_count || 0
    
    if (response.sentimental_status) {
      sentimentalStatus.value = {
        id: response.sentimental_status.id,
        status: response.sentimental_status.status
      }
    } else {
      sentimentalStatus.value = null
    }
    
    if (response.actividad_extracurricular) {
      actividadExtracurricular.value = {
        id: response.actividad_extracurricular.id,
        nombre: response.actividad_extracurricular.nombre
      }
    } else {
      actividadExtracurricular.value = null
    }
    // Cargar posts del usuario
    await loadUserPosts()
    
  } catch (error) {
    console.error('Error al cargar perfil:', error)
    if (!profileNotFound.value) {
      alert('Error al cargar el perfil')
    }
  } finally {
    loading.value = false
  }
}
// EN ProfileView.vue, REEMPLAZA la función loadUserPosts con esta:
const loadUserPosts = async () => {
  if (!userProfile.value?.id) {
    console.log('⚠️ No hay userProfile.id')
    return
  }
  
  postsLoading.value = true
  postsError.value = null
  
  try {
    console.log('🔄 Cargando posts del usuario:', userProfile.value.id)
    const response = await getUserPosts(userProfile.value.id)
    console.log('✅ Posts recibidos:', response)
    
    // ASEGURAR ESTRUCTURA CORRECTA
    userPosts.value = (response.posts || []).map(post => ({
      ...post,
      images: post.images || post.imagenes || post.multimedia || [],
      // Asegurar que user siempre exista
      author: post.author || post.user || {
        id: userProfile.value.id,
        nombre: userProfile.value.nombre,
        username: userProfile.value.username,
        foto: userProfile.value.foto,
        carrera: userProfile.value.carrera
      },
      can_delete: isOwnProfile.value
    }))
    
    postsCount.value = response.total || userPosts.value.length
    
    console.log('✅ Posts procesados:', userPosts.value)
  } catch (error) {
    console.error('❌ Error al cargar posts:', error)
    console.error('❌ Detalles:', error.response?.data)
    postsError.value = error.response?.data?.message || error.message || 'Error desconocido'
    userPosts.value = []
  } finally {
    postsLoading.value = false
  }
}
const handlePostDelete = async (postId) => {
  if (!confirm('¿Estás seguro de que deseas eliminar esta publicación?')) return
  try {
    await deletePost(postId)
    await loadUserPosts()
  } catch (error) {
    console.error('Error al eliminar publicación:', error)
    alert('Error al eliminar la publicación')
  }
}
const handleProfileUpdated = async () => {
  await loadProfile()
  isEditing.value = false
}
const handleChangePhoto = () => {
  showPhotoMenu.value = false
  showUploadModal.value = true
}
const handleDeletePhoto = async () => {
  if (!confirm('¿Estás seguro de eliminar tu foto de perfil?')) return
  
  try {
    await deleteProfilePhoto()
    
    if (userProfile.value) {
      userProfile.value.foto = null
      
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}')
      currentUser.foto = null
      localStorage.setItem('user', JSON.stringify(currentUser))
    }
    
    showPhotoMenu.value = false
    await loadProfile()
    
  } catch (error) {
    console.error('Error al eliminar foto:', error)
    alert('Error al eliminar la foto')
  }
}
const handlePhotoUploaded = (photoUrl) => {
  if (userProfile.value) {
    userProfile.value.foto = photoUrl
    
    // El modal ya actualiza localStorage y emite profile-updated, pero lo replicamos o dejamos que reaccione.
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}')
    currentUser.foto = photoUrl
    localStorage.setItem('user', JSON.stringify(currentUser))
  }
  showUploadModal.value = false
  loadProfile()
}

const handlePhotoDeleted = () => {
  if (userProfile.value) {
    userProfile.value.foto = null
  }
  showUploadModal.value = false
  loadProfile()
}
const handleFollow = async () => {
  if (!userProfile.value || followLoading.value) return
  
  followLoading.value = true
  try {
    await followUser(userProfile.value.id)
    isFollowing.value = true
    followersCount.value++
  } catch (error) {
    console.error('Error al seguir:', error)
    alert('Error al seguir al usuario')
  } finally {
    followLoading.value = false
  }
}
const handleUnfollow = async () => {
  if (!userProfile.value || followLoading.value) return
  
  followLoading.value = true
  try {
    await unfollowUser(userProfile.value.id)
    isFollowing.value = false
    followersCount.value--
  } catch (error) {
    console.error('Error al dejar de seguir:', error)
    alert('Error al dejar de seguir')
  } finally {
    followLoading.value = false
  }
}
const formatDate = (date) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}
const formatGenero = (genero) => {
  const generos = {
    'masculino': 'Masculino',
    'femenino': 'Femenino',
    'otro': 'Otro',
    'prefiero_no_decir': 'Prefiero no decir'
  }
  return generos[genero] || genero
}
const handleClickOutside = (event) => {
  try {
    const photoMenu = document.querySelector('.photo-menu')
    const editBtn = document.querySelector('.edit-avatar-btn')
    
    if (photoMenu && editBtn && !photoMenu.contains(event.target) && !editBtn.contains(event.target)) {
      if (typeof showPhotoMenu !== 'undefined' && showPhotoMenu) showPhotoMenu.value = false
    }
    if (typeof moreMenuRef !== 'undefined' && moreMenuRef?.value && !moreMenuRef.value.contains(event.target)) {
      if (typeof showMoreMenu !== 'undefined' && showMoreMenu) showMoreMenu.value = false
    }
  } catch (e) {
    console.warn('Error in handleClickOutside:', e)
  }
}
const handleReportUser = () => {
  showMoreMenu.value = false
  showReportModal.value = true
}
const handleBlockUser = async () => {
  if (isBlocked.value) {
    if (!confirm(`¿Desbloquear a @${userProfile.value?.username}?`)) return
    showMoreMenu.value = false
    try {
      await unblockUser(userProfile.value.id)
      alert('Usuario desbloqueado exitosamente')
      isBlocked.value = false
      loadProfile()
    } catch (error) {
      console.error('Error al desbloquear:', error)
      alert('Error al desbloquear usuario')
    }
  } else {
    if (!confirm(`¿Bloquear a @${userProfile.value?.username}? No podrán interactuar entre ustedes.`)) return
    showMoreMenu.value = false
    try {
      await blockUser(userProfile.value.id)
      alert('Usuario bloqueado exitosamente')
      isBlocked.value = true
    } catch (error) {
      console.error('Error al bloquear:', error)
      alert('Error al bloquear usuario')
    }
  }
}
// Watch para cambios de ruta
watch(() => route.params.username, () => {
  if (route.name === 'UserProfile' || route.name === 'Profile') {
    previewMode.value = false
    isEditing.value = false
    loadProfile()
  }
}, { immediate: false })
onMounted(() => {
  loadProfile()
  document.addEventListener('click', handleClickOutside)
})
onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
<style scoped>
.profile-view {
  background: var(--hover-bg);
  min-height: 100vh;
}
/* Loading & Error States */
.loading-container,
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 50vh;
  padding: 2rem;
}
.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid var(--hover-bg);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
.loading-container p {
  margin-top: 1rem;
  color: var(--text-secondary);
  font-size: 1rem;
}
.error-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}
.error-container h2 {
  color: var(--text-main);
  margin-bottom: 0.5rem;
}
.error-container p {
  color: var(--text-secondary);
  margin-bottom: 1.5rem;
}
/* Cover */
.profile-cover {
  height: 280px;
  background: linear-gradient(135deg, #03837b 0%, #006a55 100%);
  position: relative;
}
.profile-cover {
  overflow: hidden;
}
.cover-photo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  cursor: pointer;
}
.edit-cover-btn {
  position: absolute;
  right: 16px;
  bottom: 16px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border: none;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  backdrop-filter: blur(4px);
  transition: background 0.15s;
}
.edit-cover-btn:hover {
  background: rgba(0, 0, 0, 0.75);
}
.cover-gradient {
  pointer-events: none;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 80px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.2), transparent);
}
/* Header - COMPLETAMENTE REDISEÑADO */
.profile-header {
  background: var(--bg-card);
  border-bottom: 1px solid var(--border-color);
  box-shadow: 0 1px 3px var(--shadow-color);
}
.profile-header-content {
  max-width: 1100px;
  margin: 0 auto;
  padding: 1.5rem;
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 1.5rem;
  align-items: center;
}
/* Avatar a la izquierda - SIN margin-top negativo */
.avatar-wrapper {
  display: flex;
  align-items: center;
}
.avatar-container {
  position: relative;
}
.profile-avatar {
  width: 140px;
  height: 140px;
  border-radius: 50%;
  border: 4px solid var(--bg-card);
  object-fit: cover;
  box-shadow: 0 4px 12px var(--shadow-color);
  background: var(--bg-card);
}
.edit-avatar-btn {
  position: absolute;
  bottom: 8px;
  right: 8px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  z-index: 20;
}
.edit-avatar-btn:hover {
  background: var(--border-color);
}
.edit-avatar-btn svg {
  width: 20px;
  height: 20px;
  color: var(--text-main);
}
.photo-menu {
  position: absolute;
  bottom: -5px;
  right: 50px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: 0 4px 12px var(--shadow-color);
  padding: 0.5rem 0;
  z-index: 30;
  min-width: 180px;
}
.menu-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border: none;
  background: none;
  cursor: pointer;
  transition: background 0.2s;
  font-size: 0.9rem;
  color: var(--text-main);
  text-align: left;
}
.menu-item:hover {
  background: var(--hover-bg);
}
.menu-item.delete {
  color: #c41e3a;
}
.menu-item svg {
  width: 20px;
  height: 20px;
}
/* Info central - TODO VISIBLE */
.user-info-section {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}
/* Usuario nombre - CON TRUNCADO */
.user-name {
  font-size: 1.75rem; /* Más compacto */
  font-weight: 700; /* Negrita */
  color: var(--text-main); /* Color principal */
  margin: 0 0 0.25rem 0; /* Menor margen inferior */
  word-wrap: break-word; /* Permitir quiebre de palabra */
  line-height: 1.2; /* Mejorar legibilidad */
  max-width: 100%; /* Ajustar al contenedor */
  overflow: hidden; /* Ocultar overflow */
  text-overflow: ellipsis; /* Agregar puntos suspensivos */
  display: -webkit-box; /* Para truncado de múltiples líneas */
  -webkit-line-clamp: 2; /* Máximo 2 líneas */
  line-clamp: 2; /* Máximo 2 líneas */
  -webkit-box-orient: vertical;
}
/* Username más compacto */
.user-username {
  white-space: nowrap;
}
/* Info académica más compacta */
.user-academic-info {
  display: flex;
  flex-direction: column;
  gap: 0.1rem; /* Reducir espacio entre líneas */
}
.user-career {
  font-size: 0.9rem;
  color: #03837b;
  font-weight: 600;
  margin: 0;
  line-height: 1.3;
}
.user-direccion,
.user-universidad {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.3;
}
/* Actions a la derecha */
.profile-actions {
  display: flex;
  align-items: center;
}
.action-buttons {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}
.btn-primary, .btn-secondary {
  padding: 0.6rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  white-space: nowrap;
}
.btn-primary {
  background: var(--primary-color);
  color: white;
}
.btn-primary:hover:not(:disabled) {
  background: #033d3c;
}
.btn-primary:active {
  transform: scale(0.98);
}
/* More options menu (3 dots) */
.more-options-menu {
  position: relative;
  display: flex;
  align-items: center;
}
.btn-more-options {
  background: transparent;
  border: 1px solid var(--border-color);
  color: var(--text-main);
  border-radius: 8px;
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-more-options:hover {
  background: var(--hover-bg);
  border-color: #bec3c9;
}
.more-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 0.5rem;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: 0 4px 12px var(--shadow-color);
  min-width: 200px;
  overflow: hidden;
  z-index: 10;
}
.more-dropdown-item {
  display: block;
  width: 100%;
  padding: 0.75rem 1rem;
  background: var(--bg-card);
  border: none;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s;
  font-size: 0.9rem;
}
.more-dropdown-item:hover {
  background: var(--hover-bg);
}
.more-dropdown-item.report {
  color: #e41e3f;
}
.more-dropdown-item.block {
  color: #e41e3f;
}
.btn-primary:disabled {
  background: #ccd0d5;
  cursor: not-allowed;
}
.btn-secondary {
  background: var(--hover-bg);
  color: var(--text-main);
}
.btn-secondary:hover {
  background: var(--border-color);
}
.btn-secondary.active {
  background: var(--primary-color);
  color: white;
}
.btn-primary svg,
.btn-secondary svg {
  width: 18px;
  height: 18px;
}
/* Preview Alert */
.preview-alert {
  background: #fff3cd;
  border-bottom: 2px solid #ffc107;
  padding: 1rem 0;
}
.preview-alert-content {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  color: #856404;
}
.preview-alert-content svg {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
}
.preview-alert-content span {
  flex: 1;
  font-size: 0.9rem;
}
.close-preview {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  color: #856404;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background 0.2s;
}
.close-preview:hover {
  background: rgba(0, 0, 0, 0.1);
}
.close-preview svg {
  width: 20px;
  height: 20px;
}
/* Content */
.profile-content {
  max-width: 1100px;
  margin: 1rem auto;
  padding: 0 1.5rem;
  display: grid;
  grid-template-columns: 360px 1fr;
  gap: 1rem;
  align-items: start;
}
.profile-content.is-editing {
  grid-template-columns: 1fr;
  max-width: 800px;
}
.profile-sidebar {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.info-card {
  background: var(--bg-card);
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 1px 2px var(--shadow-color);
  border: 1px solid var(--border-color);
}
.card-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-main);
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
  background: var(--hover-bg);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s;
}
.btn-icon:hover {
  background: var(--border-color);
}
.btn-icon svg {
  width: 20px;
  height: 20px;
  color: var(--text-main);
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
.info-content {
  flex: 1;
}
.info-label {
  font-size: 0.8rem;
  color: var(--text-secondary);
  margin: 0 0 0.25rem 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.privacy-indicator {
  font-size: 0.75rem;
  color: #03837b;
}
.info-value {
  font-size: 0.95rem;
  color: var(--text-main);
  font-weight: 500;
  margin: 0;
}
.info-link {
  font-size: 0.95rem;
  color: #03837b;
  text-decoration: none;
}
.info-link:hover {
  text-decoration: underline;
}
.bio-section {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border-color);
}
.bio-section h4 {
  font-size: 1rem;
  margin: 0 0 0.5rem 0;
  color: var(--text-main);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.bio-text {
  font-size: 0.95rem;
  color: var(--text-main);
  line-height: 1.5;
  margin: 0;
}
.hobbies-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.hobby-tag {
  padding: 0.4rem 0.8rem;
  background: var(--hover-bg);
  color: var(--primary-color);
  border-radius: 16px;
  font-size: 0.85rem;
  font-weight: 600;
}
.empty-text {
  color: var(--text-secondary);
  font-size: 0.9rem;
  margin: 0;
}
.stats-card {
  background: var(--primary-color);
  color: white;
}
.stats-card .card-title {
  color: white;
}
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
}
.stat-item {
  text-align: center;
  padding: 0.75rem 0.5rem;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 8px;
  transition: background 0.2s;
}
.stat-item.clickeable {
  cursor: pointer;
}
.stat-item.clickeable:hover {
  background: rgba(255, 255, 255, 0.25);
}
.stat-icon {
  font-size: 1.5rem;
  display: block;
  margin-bottom: 0.5rem;
}
.stat-content {
  display: flex;
  flex-direction: column;
}
.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: white;
  margin: 0 0 0.25rem 0;
}
.stat-label {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.9);
  margin: 0;
}
.profile-main {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.section-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0 0 1rem 0;
}
.user-posts {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
/* DEBUG */
.error-debug {
  background: rgba(228, 30, 63, 0.1);
  border: 1px solid #c41e3a;
  border-radius: 8px;
  padding: 1rem;
  color: #c41e3a;
  font-size: 0.85rem;
}
.error-debug p {
  margin: 0.25rem 0;
}
.posts-loading {
  background: var(--bg-card);
  border-radius: 8px;
  padding: 3rem;
  text-align: center;
  box-shadow: 0 1px 2px var(--shadow-color);
  border: 1px solid var(--border-color);
}
.posts-loading p {
  margin-top: 1rem;
  color: var(--text-secondary);
}
.posts-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.empty-state {
  background: var(--bg-card);
  border-radius: 8px;
  padding: 3rem;
  text-align: center;
  box-shadow: 0 1px 2px var(--shadow-color);
  border: 1px solid var(--border-color);
}
.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}
.empty-state h4 {
  color: var(--text-main);
  margin-bottom: 0.5rem;
}
.empty-state p {
  color: var(--text-secondary);
}
/* Responsive */
@media (max-width: 1024px) {
  .profile-content {
    grid-template-columns: 1fr;
  }
  .profile-header-content {
    grid-template-columns: 1fr;
    gap: 1rem;
    text-align: center;
  }
  .avatar-wrapper {
    justify-content: center;
  }
  .user-info-section {
    text-align: center;
  }
  .user-academic-info {
    align-items: center;
  }
  
  .profile-actions {
    justify-content: center;
  }
}
@media (max-width: 640px) {
  .profile-cover {
    height: 200px;
  }
  .edit-cover-btn {
    right: 10px;
    bottom: 10px;
    padding: 7px 10px;
    font-size: 0.82rem;
  }
  .profile-avatar {
    width: 120px;
    height: 120px;
  }
  .user-name {
    font-size: 1.5rem;
  }
  
  .user-username {
    font-size: 0.9rem;
  }
  
  .profile-content {
    padding: 0 1rem;
  }
  
  .preview-alert-content {
    padding: 0 1rem;
    flex-direction: column;
    text-align: center;
  }
  .action-buttons {
    width: 100%;
    flex-direction: column;
  }
  
  .action-buttons button {
    width: 100%;
  }
  
  .hobbies-modal .modal-content {
    max-height: calc(100vh - 120px);
  }
}

/* Blocked State CSS */
.blocked-state-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
  background: var(--bg-card);
  border-radius: 12px;
  margin-top: 1rem;
  box-shadow: 0 4px 6px var(--shadow-color);
}

.blocked-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.blocked-state-container h2 {
  color: var(--text-main);
  margin-bottom: 0.5rem;
}

.blocked-state-container p {
  color: var(--text-secondary);
}

.lightbox {
  position: fixed;
  top: 0; left: 0; width: 100vw; height: 100vh;
  background: rgba(0,0,0,0.85);
  display: flex; align-items: center; justify-content: center;
  z-index: 9999;
}
.lightbox-close {
  position: absolute; top: 20px; right: 20px;
  color: white; font-size: 2rem; cursor: pointer;
}
.lightbox img {
  max-width: 90%; max-height: 90%;
  object-fit: contain; border-radius: 8px;
}
</style>


