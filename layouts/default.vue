<script setup lang="ts">
const route = useRoute()
const { siteUrl } = useRuntimeConfig().public
const canonicalUrl = computed(() => `${siteUrl}${route.path}`)

useHead({
  link: [{ rel: 'canonical', href: canonicalUrl }],
})
useSeoMeta({ ogUrl: canonicalUrl })
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <a href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-spring-900 focus:px-6 focus:py-3 focus:font-medium focus:text-white">
      Skip to main content
    </a>
    <SiteHeader />
    <main id="main-content" tabindex="-1" class="flex-1 scroll-mt-20 focus:outline-none">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
