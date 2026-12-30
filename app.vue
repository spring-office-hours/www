<script setup lang="ts">
import PodcastPlayer from '~/components/PodcastPlayer.vue'

const nuxtApp = useNuxtApp()
const { state: player } = providePodcastPlayer()
const isPageLoading = ref(false)

nuxtApp.hook('page:start', () => {
  isPageLoading.value = true
})

nuxtApp.hook('page:finish', () => {
  isPageLoading.value = false
})
</script>

<template>
  <div>
    <!-- Page loading indicator -->
    <div
      v-if="isPageLoading"
      class="fixed top-0 left-0 right-0 z-[100] h-1 bg-spring-200"
    >
      <div class="h-full bg-spring-600 animate-progress" />
    </div>

    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <PodcastPlayer v-if="player.track" />
  </div>
</template>

<style>
/* Loading bar animation */
@keyframes progress {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}

@media (prefers-reduced-motion: no-preference) {
  .animate-progress {
    transform-origin: left;
    animation: progress 1s ease-in-out infinite;
  }
}
</style>
