// frontend/src/main.js
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './index.css'   // Importar estilos globales
import './echo.js'     // Configuración de Laravel Echo (Pusher)

const app = createApp(App)

app.use(router)

app.mount('#app')
