// resources/js/main.js
import { createApp } from 'vue'
import App from 'App.vue'
import router from '/router' // si tienes router
// importa el CSS correcto según tu estructura:
import './src/assets/main.css'

const app = createApp(App)

if (router) app.use(router)

app.mount('#app')
