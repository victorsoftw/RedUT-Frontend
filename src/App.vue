<template>
  <CookieBanner />
  <component :is="layout">
    <router-view v-slot="{ Component }">
      <keep-alive include="DashboardView">
        <component :is="Component" />
      </keep-alive>
    </router-view>
  </component>
</template>

<script setup>
import { computed } from 'vue'
import CookieBanner from './components/CookieBanner.vue'
import { useRoute } from 'vue-router'
import MainLayout from './layouts/MainLayout.vue'
import CoordinatorLayout from './layouts/CoordinatorLayout.vue'

const route = useRoute()

// Determinar qué layout usar según la ruta
const layout = computed(() => {
  if (route.meta.layout === 'main') return MainLayout
  if (route.meta.layout === 'coordinator') return CoordinatorLayout
  return 'div'
})
</script>

<style>
/* Estilos globales */
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

button {
  font-family: inherit;
}
</style>


