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
    emptyOutDir: true,
  },
  // En la compilación de producción se eliminan TODAS las llamadas a console.*
  // y los debugger. Así el navegador y la consola no muestran ninguna pista
  // (rutas, si hay token, estados internos). En desarrollo (npm run dev) siguen
  // apareciendo con normalidad.
  esbuild: {
    drop: ['console', 'debugger'],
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
