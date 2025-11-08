// frontend/src/main.js
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './index.css'   // Tailwind / CSS base
import './style.css'   // tus reglas personalizadas

const app = createApp(App)

app.use(router)

app.mount('#app')
