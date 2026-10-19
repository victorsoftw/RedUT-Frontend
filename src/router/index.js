// frontend/src/router/index.js - CON VALIDACIÓN ESTRICTA
import { createRouter, createWebHistory } from 'vue-router'
import api from '@/services/api'
// Layouts
import AuthLayout from '../layouts/AuthLayout.vue'
import MainLayout from '../layouts/MainLayout.vue'
import AdminLayout from '../layouts/AdminLayout.vue'
// Auth Views
import HomeView from '../views/HomeView.vue'
import GoogleCallbackView from '../views/GoogleCallbackView.vue'
import EmailVerifiedView from '../views/EmailVerifiedView.vue'
// Main App Views (ESTUDIANTES)
import DashboardView from '../views/DashboardView.vue'
import ProfileView from '../views/ProfileView.vue'
import SettingsView from '../views/SettingsView.vue'
import NotificationsView from '../views/NotificationsView.vue'
import SearchView from '../views/SearchView.vue'
// Public Views
import AcercaDe from '../views/AcercaDe.vue'
import Ayuda from '../views/Ayuda.vue'
import FAQ from '../views/FAQ.vue'
import TerminosUso from '../views/TerminosUso.vue'
import PoliticaPrivacidad from '../views/PoliticaPrivacidad.vue'
import Cookies from '../views/Cookies.vue'
import Contacto from '../views/Contacto.vue'
import AvisoLegal from '../views/AvisoLegal.vue'
import FriendsView from '@/views/FriendsView.vue'
import NotFound from '../views/NotFound.vue'
const routes = [
    // ==========================================
    // RUTAS PÚBLICAS
    // ==========================================
    {
        path: '/',
        name: 'Home',
        component: HomeView,
        meta: { requiresGuest: true }
    },
    {
        path: '/login',
        name: 'Login',
        component: AuthLayout,
        meta: { requiresGuest: true }
    },
    {
        path: '/register',
        name: 'Register',
        component: AuthLayout,
        meta: { requiresGuest: true }
    },
    {
        path: '/auth/google/callback',
        name: 'GoogleCallback',
        component: GoogleCallbackView
    },
    {
        path: '/email/verified',
        name: 'EmailVerified',
        component: EmailVerifiedView
    },
    {
        path: '/forgot-password',
        name: 'ForgotPassword',
        component: () => import('@/views/ForgotPasswordView.vue'),
        meta: { requiresGuest: true }
    },
    {
        path: '/reset-password',
        name: 'ResetPassword',
        component: () => import('@/views/ResetPasswordView.vue'),
        meta: { requiresGuest: true }
    },
    {
        path: '/acerca',
        name: 'AcercaDe',
        component: AcercaDe
    },
    {
        path: '/ayuda',
        name: 'Ayuda',
        component: Ayuda
    },
    {
        path: '/faq',
        name: 'FAQ',
        component: FAQ
    },
    {
        path: '/terminos',
        name: 'TerminosUso',
        component: TerminosUso
    },
    {
        path: '/privacidad',
        name: 'PoliticaPrivacidad',
        component: PoliticaPrivacidad
    },
    {
        path: '/cookies',
        name: 'Cookies',
        component: Cookies
    },
    {
        path: '/contacto',
        name: 'Contacto',
        component: Contacto
    },
    { path: '/aviso-legal', name: 'AvisoLegal', component: AvisoLegal },
    // ==========================================
    // RUTAS DE ESTUDIANTES (SOLO rol_id = 3)
    // ==========================================
    {
        path: '/dashboard',
        name: 'Dashboard',
        component: DashboardView,
        meta: {
            requiresAuth: true,
            layout: 'main',
            roles: [4], // ✅ SOLO ESTUDIANTES
            blockAdmin: true // ✅ BLOQUEAR ADMIN EXPLÍCITAMENTE
        }
    },
    {
        path: '/perfil',
        name: 'Profile',
        component: ProfileView,
        meta: {
            requiresAuth: true,
            layout: 'main',
            roles: [4],
            blockAdmin: true
        }
    },
    {
        path: '/perfil/:username',
        name: 'UserProfile',
        component: ProfileView,
        meta: {
            requiresAuth: true,
            layout: 'main',
            roles: [4],
            blockAdmin: true
        }
    },
    {
        path: '/settings',
        name: 'Settings',
        component: SettingsView,
        meta: {
            requiresAuth: true,
            layout: 'main',
            roles: [4],
            blockAdmin: true
        }
    },
    {
        path: '/grupos',
        name: 'Grupos',
        component: DashboardView,
        meta: {
            requiresAuth: true,
            layout: 'main',
            roles: [4],
            blockAdmin: true
        }
    },
    {
        path: '/mensajes',
        name: 'Messages',
        component: () => import('@/views/MessagesView.vue'),
        meta: {
            requiresAuth: true,
            layout: 'main',
            roles: [4],
            blockAdmin: true
        }
    },
    {
        path: '/mensajes/:userId',
        name: 'MessagesWithUser',
        component: () => import('@/views/MessagesView.vue'),
        meta: {
            requiresAuth: true,
            layout: 'main',
            roles: [4],
            blockAdmin: true
        }
    },
    {
        path: '/eventos',
        name: 'Eventos',
        component: () => import('@/views/EventsView.vue'),
        meta: {
            requiresAuth: true,
            layout: 'main',
            roles: [4],
            blockAdmin: true
        }
    },
    {
        path: '/amigos',
        name: 'Friends',
        component: FriendsView,
        meta: {
            requiresAuth: true,
            layout: 'main',
            roles: [4],
            blockAdmin: true
        }
    },
    {
        path: '/notificaciones',
        name: 'Notifications',
        component: () => import('@/views/NotificationsView.vue'),
        meta: {
            requiresAuth: true,
            layout: 'main',
            roles: [4],
            blockAdmin: true
        }
    },
    {
        path: '/buscar',
        name: 'Search',
        component: SearchView,
        meta: {
            requiresAuth: true,
            layout: 'main',
            roles: [4],
            blockAdmin: true
        }
    },
    {
        path: '/chat-global',
        name: 'GlobalChat',
        component: () => import('@/views/GlobalChatView.vue'),
        meta: {
            requiresAuth: true,
            layout: 'main',
            roles: [4],
            blockAdmin: true
        }
    },
    {
        path: '/post/:id',
        name: 'post',
        component: () => import('@/views/SinglePostView.vue'),
        meta: {
            requiresAuth: true,
            layout: 'main',
            roles: [4],
            blockAdmin: true
        }
    },
      {
        path: '/mercado',
        name: 'Marketplace',
        component: () => import('@/views/MarketplaceView.vue'),
        meta: {
            requiresAuth: true,
            layout: 'main',
            roles: [4],
            blockAdmin: true
        }
    },
    {
        path: '/mercado-ut',
        name: 'MercadoUT',
        component: () => import('@/views/MercadoUTView.vue'),
        meta: {
            requiresAuth: true,
            layout: 'main',
            roles: [4],
            blockAdmin: true
        }
    },
    // ==========================================
    // RUTAS DE COORDINADOR (SOLO rol_id = 3)
    // ==========================================
    {
        path: '/coordinador/dashboard',
        name: 'CoordinatorDashboard',
        component: () => import('@/views/Coordinator/CoordinatorDashboard.vue'),
        meta: {
            requiresAuth: true,
            layout: 'coordinator',
            roles: [3]
        }
    },
    {
        path: '/coordinador/eventos',
        name: 'CoordinatorEvents',
        component: () => import('@/views/Coordinator/CoordinatorEvents.vue'),
        meta: {
            requiresAuth: true,
            layout: 'coordinator',
            roles: [3]
        }
    },
    {
        path: '/coordinador/noticias',
        name: 'CoordinatorNews',
        component: () => import('@/views/Coordinator/CoordinatorNews.vue'),
        meta: {
            requiresAuth: true,
            layout: 'coordinator',
            roles: [3]
        }
    },
    {
        path: '/coordinador/perfil',
        name: 'CoordinatorProfile',
        component: () => import('@/views/Coordinator/CoordinatorProfile.vue'),
        meta: {
            requiresAuth: true,
            layout: 'coordinator',
            roles: [3]
        }
    },
    {
        path: '/coordinador/mercado-ut',
        name: 'CoordinatorMercadoUT',
        component: () => import('@/views/Coordinator/CoordinatorMercadoUT.vue'),
        meta: {
            requiresAuth: true,
            layout: 'coordinator',
            roles: [3]
        }
    },
    // ==========================================
    // RUTAS DE ADMINISTRACIÓN (SOLO rol_id = 1, 2)
    // ==========================================
    {
        path: '/admin',
        component: AdminLayout,
        meta: {
            requiresAuth: true,
            roles: [1, 2], // ✅ SOLO ADMIN/SUPERADMIN
            blockStudent: true // ✅ BLOQUEAR ESTUDIANTES EXPLÍCITAMENTE
        },
        children: [
            {
                path: '',
                redirect: '/admin/dashboard'
            },
            {
                path: 'dashboard',
                name: 'AdminDashboard',
                component: () => import('@/views/admin/AdminDashboard.vue'),
                meta: { requiresAuth: true, roles: [1, 2], blockStudent: true }
            },
            {
                path: 'users',
                name: 'AdminUsers',
                component: () => import('@/views/admin/AdminUsers.vue'),
                meta: { requiresAuth: true, roles: [1, 2], blockStudent: true }
            },
            {
                path: 'posts',
                name: 'AdminPosts',
                component: () => import('@/views/admin/AdminPosts.vue'),
                meta: { requiresAuth: true, roles: [1, 2], blockStudent: true }
            },
            {
                path: 'comments',
                name: 'AdminComments',
                component: () => import('@/views/admin/AdminComments.vue'),
                meta: { requiresAuth: true, roles: [1, 2], blockStudent: true }
            },
            {
                path: 'global-chat',
                name: 'AdminGlobalChat',
                component: () => import('@/views/admin/AdminGlobalChat.vue'),
                meta: { requiresAuth: true, roles: [1, 2], blockStudent: true }
            },
            {
                path: 'marketplace',
                name: 'AdminMarketplace',
                component: () => import('@/views/admin/AdminMarketplace.vue'),
                meta: { requiresAuth: true, roles: [1, 2], blockStudent: true }
            },
            {
                path: 'reports',
                name: 'AdminReports',
                component: () => import('@/views/admin/AdminReports.vue'),
                meta: { requiresAuth: true, roles: [1, 2], blockStudent: true }
            },
            {
                path: 'sanctions',
                name: 'AdminSanctions',
                component: () => import('@/views/admin/AdminSanctions.vue'),
                meta: { requiresAuth: true, roles: [1, 2], blockStudent: true }
            },
            {
                path: 'logs',
                name: 'AdminLogs',
                component: () => import('@/views/admin/AdminLogs.vue'),
                meta: { requiresAuth: true, roles: [1, 2], blockStudent: true }
            },
            {
                path: 'profile',
                name: 'AdminProfile',
                component: () => import('@/views/admin/AdminProfile.vue'),
                meta: { requiresAuth: true, roles: [1, 2], blockStudent: true }
            },
            // ==========================================
            // RUTAS SUPERADMIN (SOLO rol_id = 1)
            // ==========================================
            {
                path: 'coordinators',
                name: 'AdminCoordinators',
                component: () => import('@/views/admin/AdminCoordinators.vue'),
                meta: { requiresAuth: true, roles: [1], blockStudent: true }
            },
            {
                path: 'admins',
                name: 'AdminAdmins',
                component: () => import('@/views/admin/AdminAdmins.vue'),
                meta: { requiresAuth: true, roles: [1], blockStudent: true }
            },
            {
                path: 'maintenance',
                name: 'AdminMaintenance',
                component: () => import('@/views/admin/AdminMaintenance.vue'),
                meta: { requiresAuth: true, roles: [1], blockStudent: true }
            },
            {
                path: 'security',
                name: 'AdminSecurity',
                component: () => import('@/views/admin/AdminSecurity.vue'),
                meta: { requiresAuth: true, roles: [1], blockStudent: true }
            },
            {
                path: 'stats',
                name: 'AdminStats',
                component: () => import('@/views/admin/AdminStats.vue'),
                meta: { requiresAuth: true, roles: [1], blockStudent: true }
            },
            {
                path: 'feedback',
                name: 'AdminFeedback',
                component: () => import('@/views/admin/AdminFeedback.vue'),
                meta: { requiresAuth: true, roles: [1], blockStudent: true }
            },
            {
                path: 'notifications',
                name: 'AdminNotifications',
                component: () => import('@/views/admin/AdminNotifications.vue'),
                meta: { requiresAuth: true, roles: [1], blockStudent: true }
            }
        ]
    },
    // ==========================================
    // 404
    // ==========================================
    {
        path: '/:pathMatch(.*)*',
        name: 'NotFound',
        component: NotFound
    }
]
const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior(to, from, savedPosition) {
        if (savedPosition) {
            return savedPosition
        } else if (to.name !== 'Dashboard') {
            return { top: 0 }
        }
    }
})
// ==========================================
// GUARDS CON VALIDACIÓN ESTRICTA
// ==========================================
router.beforeEach(async (to, from, next) => {
    const token = localStorage.getItem('access_token')
    const requiresAuth = to.meta.requiresAuth
    const requiresGuest = to.meta.requiresGuest
    const allowedRoles = to.meta.roles || []
    const blockAdmin = to.meta.blockAdmin || false
    const blockStudent = to.meta.blockStudent || false
    console.log('═══════════════════════════════════')
    console.log(`🧭 RUTA: ${to.path}`)
    console.log(`🔐 Token: ${token ? 'SÍ' : 'NO'}`)
    console.log('═══════════════════════════════════')
    // ==========================================
    // RUTAS QUE REQUIEREN AUTENTICACIÓN
    // ==========================================
    if (requiresAuth) {
        if (!token) {
            console.log('❌ NO HAY TOKEN')
            return next({ name: 'Login', query: { redirect: to.fullPath } })
        }
        try {
            const response = await api.get('/user')
            const user = response.data
            if (!user) {
                console.log('❌ Usuario no encontrado')
                localStorage.removeItem('access_token')
                localStorage.removeItem('user')
                return next({ name: 'Login' })
            }
            // Actualizar usuario en localStorage
            localStorage.setItem('user', JSON.stringify(user))

            const userRol = Number(user.rol_id)
            console.log(`✅ Usuario: ${user.nombre} (rol: ${userRol})`)
            // ==========================================
            // VALIDACIÓN DE ROLES
            // ==========================================

            // 🔴 BLOQUEO EXPLÍCITO: Admin intentando acceder a rutas de estudiante
            if (blockAdmin && [1, 2].includes(userRol)) {
                console.log('🚫 ADMIN BLOQUEADO - Redirigiendo a /admin/dashboard')
                return next({ name: 'AdminDashboard' })
            }
            // 🔴 BLOQUEO EXPLÍCITO: Estudiante intentando acceder a rutas de admin
            if (blockStudent && userRol === 4) {
                console.log('🚫 ESTUDIANTE BLOQUEADO - Redirigiendo a /dashboard')
                return next({ name: 'Dashboard' })
            }
            // ✅ VALIDACIÓN DE ROLES PERMITIDOS
            if (allowedRoles.length > 0 && !allowedRoles.includes(userRol)) {
                console.log(`❌ Rol ${userRol} no permitido para la ruta que pide: ${allowedRoles}`)

                if (userRol === 4) {
                    return next({ name: 'Dashboard' })
                } else if ([1, 2].includes(userRol)) {
                    return next({ name: 'AdminDashboard' })
                } else if (userRol === 3) {
                    return next({ name: 'CoordinatorDashboard' })
                }

                return next({ name: 'Home' })
            }
            // 🔴 BLOQUEO: Personal universitario no puede acceder a rutas restringidas
            const universidadBlockedRoutes = [
                'AdminPosts', 'AdminComments', 'AdminGlobalChat',
                'AdminLogs'
            ]
            if (userRol === 2 && user.tipo_admin === 'universidad' && universidadBlockedRoutes.includes(to.name)) {
                console.log('🚫 UNIVERSIDAD BLOQUEADO - Solo Dashboard, Usuarios, Reportes, Sanciones')
                return next({ name: 'AdminDashboard' })
            }
            console.log('✅ ACCESO PERMITIDO')
            next()
        } catch (error) {
            console.error('❌ ERROR:', error)

            if (error.response?.status === 401) {
                localStorage.removeItem('access_token')
                localStorage.removeItem('user')
                return next({ name: 'Login' })
            }

            next({ name: 'Login' })
        }
    }
    // ==========================================
    // RUTAS PARA INVITADOS
    // ==========================================
    else if (requiresGuest) {
        if (token) {
            try {
                const response = await api.get('/user')
                const user = response.data
                if (user) {
                    const userRol = Number(user.rol_id)
                    if ([1, 2].includes(userRol)) {
                        console.log('🔄 Admin → /admin/dashboard')
                        return next({ name: 'AdminDashboard' })
                    } else if (userRol === 3) {
                        console.log('🔄 Coordinador → /coordinador/dashboard')
                        return next({ name: 'CoordinatorDashboard' })
                    } else {
                        console.log('🔄 Estudiante → /dashboard')
                        return next({ name: 'Dashboard' })
                    }
                }
            } catch (error) {
                localStorage.removeItem('access_token')
                localStorage.removeItem('user')
            }
        }
        next()
    }
    // ==========================================
    // RUTAS PÚBLICAS
    // ==========================================
    else {
        next()
    }
})
router.afterEach((to) => {
    console.log(`✅ Navegación completada: ${to.path}`)
})
export default router
