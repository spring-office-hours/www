<script setup lang="ts">
const apps = platforms.filter(platform => platform.icon !== 'rss')
const rss = platforms.find(platform => platform.icon === 'rss')
const sections = [
  { name: 'Explore', links: [
    { name: 'Episodes', to: '/episodes' },
    { name: 'Browse by season', to: '/episodes#seasons' },
    { name: 'Collections', to: '/collections' },
    { name: 'Guests', to: '/guests' },
    { name: 'Hosts’ picks', to: '/collections/host-picks' },
    { name: 'Topics', to: '/topics' },
    { name: 'Saved episodes', to: '/saved' },
  ] },
  { name: 'Join in', links: [
    { name: 'Watch live', to: '/live' },
    { name: 'Schedule', to: '/schedule' },
    { name: 'Ask a question', to: '/potluck' },
    { name: 'Community', to: '/community' },
    { name: 'Year in review', to: '/year-in-review' },
  ] },
  { name: 'The show', links: [
    { name: 'About', to: '/about' },
    { name: 'Subscribe', to: '/subscribe' },
    { name: 'MCP server', to: '/mcp-server' },
  ] },
]

function backToTop() {
  document.getElementById('home-link')?.focus({ preventScroll: true })
  window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}
</script>

<template>
  <footer class="season-header relative isolate overflow-hidden text-white">
    <div class="container-wide">
      <div class="grid gap-9 py-10 md:grid-cols-[1fr_1.7fr] md:gap-10 md:py-14 lg:gap-16">
        <div>
          <NuxtLink to="/" aria-label="Spring Office Hours home" class="inline-flex items-center gap-3 rounded-lg">
            <img :src="siteLogo" alt="" class="size-10 rounded-full bg-white p-0.5" />
            <span class="font-display text-xl font-bold tracking-tight">Spring Office Hours</span>
          </NuxtLink>
          <p class="mt-3 max-w-sm text-sm/6 text-green-50/90">
            Dan Vega and DaShaun Carter talk Spring and Java with the people who build and use them.
          </p>
          <div class="mt-5 flex flex-wrap gap-2">
            <a v-for="app in apps" :key="app.icon" :href="app.href" target="_blank" rel="noopener noreferrer"
              :aria-label="app.name" :title="app.name"
              class="grid size-11 place-items-center rounded-full border border-white/20 bg-white/5 transition-colors hover:bg-[#bcfa91] hover:text-spring-950">
              <PlatformIcon :icon="app.icon" class="size-5" />
            </a>
          </div>
        </div>

        <nav aria-label="Footer" class="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3">
          <div v-for="section in sections" :key="section.name" class="max-sm:last:col-span-2">
            <h2 class="mb-2 font-mono text-xs font-semibold tracking-widest text-[#bcfa91] uppercase">{{ section.name }}</h2>
            <ul class="text-sm font-medium" :class="{ 'max-sm:grid grid-cols-2 gap-x-4': section.name === 'The show' }">
              <li v-for="link in section.links" :key="link.to">
                <NuxtLink :to="link.to" class="inline-flex min-h-10 items-center hover:text-[#bcfa91] hover:underline"
                  exact-active-class="text-[#bcfa91]">{{ link.name }}</NuxtLink>
              </li>
              <li v-if="section.name === 'The show' && rss">
                <a :href="rss.href" target="_blank" rel="noopener noreferrer"
                  class="inline-flex min-h-10 items-center gap-2 hover:text-[#bcfa91] hover:underline">
                  <PlatformIcon icon="rss" class="size-4" />RSS feed
                </a>
              </li>
            </ul>
          </div>
        </nav>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-white/15 py-4 text-sm text-green-50/85">
        <p>© {{ new Date().getFullYear() }} Spring Office Hours</p>
        <button type="button" class="inline-flex min-h-11 cursor-pointer items-center gap-2 font-semibold text-white hover:text-[#bcfa91]" @click="backToTop">
          Back to top
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" class="size-4">
            <path d="M10 17V3m-6 6 6-6 6 6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  </footer>
</template>

<style scoped>
footer::before { opacity: .45; }
a:focus-visible, button:focus-visible {
  outline: 2px solid #bcfa91;
  outline-offset: 3px;
}
</style>
