import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools({
      launchEditor: 'antigravity'
    }),

  ],
  build: {
    emptyOutDir: false,
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  server: {
    allowedHosts: true, // Permite que Vite acepte peticiones desde Localtunnel y Ngrok

    launchEditor: 'antigravity',

    // Esto ayuda a que el servidor de desarrollo sepa qué editor invocar
    hmr: {
      overlay: true,
    }
  }
})
