<script setup lang="ts">
const route = useRoute()
const { data } = await useShowSchedule()
const now = useShowClock()
const onAir = computed(() => data.value?.schedule.some(show => show.youtube && showPhase(show, now.value) === 'live'))
const inMore = computed(() => moreLinks.some(link => inSection(route.path, link.to)))

const open = ref<'more' | 'mobile' | null>(null)
const more = ref<HTMLElement>()
const mobile = ref<HTMLElement>()
const moreButton = ref<HTMLButtonElement>()
const mobileButton = ref<HTMLButtonElement>()

function close() {
  open.value = null
}
function dismiss() {
  const trigger = open.value === 'more' ? moreButton : mobileButton
  close()
  trigger.value?.focus()
}
function closeOutside(event: Event) {
  if (!open.value || !(event.target instanceof Node)) return
  const panel = open.value === 'more' ? more.value : mobile.value
  if (!panel?.contains(event.target)) close()
}

watch(() => route.fullPath, close)
onMounted(() => {
  const desktop = window.matchMedia('(min-width: 64rem)')
  desktop.addEventListener('change', close)
  document.addEventListener('pointerdown', closeOutside)
  document.addEventListener('focusin', closeOutside)
  onBeforeUnmount(() => {
    desktop.removeEventListener('change', close)
    document.removeEventListener('pointerdown', closeOutside)
    document.removeEventListener('focusin', closeOutside)
  })
})
</script>

<template>
  <header class="sticky top-0 z-50 border-b border-gray-200 bg-white" @keydown.esc="open && dismiss()">
    <nav aria-label="Main" class="container-wide flex h-16 items-center justify-between gap-2 lg:h-[4.5rem]">
      <NuxtLink id="home-link" to="/" aria-label="Spring Office Hours home" class="flex items-center gap-2 rounded-lg max-[23rem]:gap-1.5 sm:gap-3" @click="close">
        <img :src="siteLogo" alt="" class="size-8 rounded-lg max-[23rem]:size-7 sm:size-10" />
        <span class="font-display text-base font-bold tracking-tight whitespace-nowrap text-[#092e21] max-[23rem]:text-[13px] sm:text-xl">Spring Office Hours</span>
      </NuxtLink>

      <div class="hidden h-full items-center gap-5 lg:flex xl:gap-8">
        <NuxtLink v-for="link in mainLinks" :key="link.to" :to="link.to" class="nav-item"
          :class="{ current: inSection(route.path, link.to) }" @click="close">{{ link.name }}</NuxtLink>
        <div ref="more" class="relative h-full">
          <button ref="moreButton" type="button" class="nav-item cursor-pointer gap-1"
            :class="{ current: inMore || open === 'more' }" :aria-expanded="open === 'more'" aria-controls="more-links"
            @click="open = open === 'more' ? null : 'more'">
            More
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"
              class="size-4 transition-transform" :class="{ 'rotate-180': open === 'more' }"><path d="m5 7 5 5 5-5" /></svg>
          </button>
          <div v-show="open === 'more'" id="more-links"
            class="menu-panel absolute top-full -right-5 w-85 rounded-2xl border border-gray-200 bg-white p-2 shadow-xl">
            <NuxtLink v-for="link in moreLinks" :key="link.to" :to="link.to" @click="close"
              class="group flex items-center gap-3 rounded-xl p-3 hover:bg-spring-50" exact-active-class="bg-spring-50">
              <span class="grid size-10 shrink-0 place-items-center rounded-xl bg-spring-50 text-spring-800 group-hover:bg-spring-100">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"
                  stroke-linecap="round" stroke-linejoin="round" class="size-5" aria-hidden="true">
                  <path v-if="link.to === '/potluck'" d="M4 3h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-9l-6 5v-5H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM9 8a3 3 0 1 1 5 2l-2 1v.5M12 14h.01" />
                  <path v-else-if="link.to === '/community'" d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M5 6.5a4 4 0 1 0 8 0 4 4 0 1 0-8 0M17 3a4 4 0 0 1 0 7M18 13a5 5 0 0 1 4 5v2" />
                  <path v-else-if="link.to === '/about'" d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3ZM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6" />
                  <path v-else d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16" />
                </svg>
              </span>
              <span><span class="block font-semibold text-gray-900">{{ link.name }}</span>
                <span class="block text-sm text-gray-600">{{ link.hint }}</span>
              </span>
            </NuxtLink>
          </div>
        </div>
      </div>

      <div class="flex shrink-0 items-center gap-1 sm:gap-3">
        <NuxtLink to="/live" :title="onAir ? 'Watch live now' : 'Watch Spring Office Hours Live'" @click="close"
          class="flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm font-bold max-[23rem]:gap-1 max-[23rem]:px-0 sm:gap-2 sm:px-4"
          :class="onAir ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'text-spring-800 hover:bg-spring-50'"
          exact-active-class="ring-1 ring-current">
          <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="2" fill="currentColor" :class="{ 'motion-safe:animate-pulse': onAir }" />
            <path d="M8 7.5a6 6 0 0 0 0 9m8 0a6 6 0 0 0 0-9M5 4.5a10 10 0 0 0 0 15m14 0a10 10 0 0 0 0-15" />
          </svg>
          <span aria-live="polite">Live<span v-if="onAir" class="max-sm:sr-only"> now</span></span>
        </NuxtLink>
        <NuxtLink to="/subscribe" class="hidden min-h-11 items-center rounded-full bg-[#092e21] px-5 text-sm font-semibold text-white hover:bg-spring-800 sm:flex"
          exact-active-class="ring-2 ring-spring-600 ring-offset-2" @click="close">Subscribe</NuxtLink>

        <div ref="mobile" class="lg:hidden">
          <button ref="mobileButton" type="button" class="grid size-11 cursor-pointer place-items-center rounded-lg text-spring-950 hover:bg-spring-50"
            :aria-expanded="open === 'mobile'" aria-controls="mobile-links" :aria-label="open === 'mobile' ? 'Close menu' : 'Open menu'"
            @click="open = open === 'mobile' ? null : 'mobile'">
            <svg class="size-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-width="2" :d="open === 'mobile' ? 'M6 6l12 12M6 18 18 6' : 'M3 6h18M3 12h18M3 18h18'" />
            </svg>
          </button>
          <div v-show="open === 'mobile'" id="mobile-links"
            class="menu-panel absolute inset-x-0 top-full border-y border-gray-200 bg-white shadow-xl">
            <div class="container-wide divide-y divide-gray-100 py-2">
              <div v-for="(group, name) in { mainLinks, moreLinks }" :key="name" class="grid grid-cols-2 gap-1 py-2">
                <NuxtLink v-for="link in group" :key="link.to" :to="link.to" @click="close"
                  class="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold hover:bg-spring-50 sm:text-base"
                  :class="inSection(route.path, link.to) ? 'bg-spring-100 text-spring-900' : 'text-gray-700'">
                  {{ link.name }}
                </NuxtLink>
              </div>
              <div class="py-3 sm:hidden">
                <NuxtLink to="/subscribe" class="block rounded-full bg-[#092e21] py-3 text-center font-semibold text-white"
                  @click="close">Subscribe</NuxtLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  </header>
</template>

<style scoped>
.nav-item {
  display: inline-flex;
  align-items: center;
  height: 100%;
  position: relative;
  color: var(--color-gray-600);
  font-weight: 600;
  font-size: 0.9375rem;
}
.nav-item:hover, .current { color: var(--color-spring-800); }
.current::after {
  position: absolute;
  content: '';
  inset: auto 0 0;
  height: 3px;
  background: var(--color-spring-700);
  border-radius: 3px 3px 0 0;
}
.menu-panel {
  max-height: calc(100dvh - 4.6rem - var(--player-height, 0px));
  overflow-y: auto;
  overscroll-behavior: contain;
}
a:focus-visible, button:focus-visible {
  outline: 2px solid var(--color-spring-700);
  outline-offset: 2px;
}
.nav-item:focus-visible { outline-offset: -3px; }
</style>
