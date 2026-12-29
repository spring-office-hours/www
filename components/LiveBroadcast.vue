<script setup lang="ts">
const props = defineProps<{ video: string; title: string; live: boolean }>()
const player = usePodcastPlayer()
const desktop = ref(false)
const chat = computed(() => desktop.value && props.live ? liveChatUrl(props.video, window.location.hostname) : '')
let query: MediaQueryList
function syncWidth() { desktop.value = query.matches }
onMounted(() => {
  query = window.matchMedia('(min-width: 64rem)')
  syncWidth()
  query.addEventListener('change', syncWidth)
})
onUnmounted(() => query?.removeEventListener('change', syncWidth))
</script>

<template>
  <div class="grid gap-5" :class="live ? 'lg:grid-cols-[minmax(0,1fr)_21rem]' : 'mx-auto max-w-5xl'">
    <div class="grid aspect-video place-items-center overflow-hidden rounded-2xl bg-black shadow-xl ring-1 ring-white/20">
      <button v-if="player.state.playing" class="cursor-pointer rounded-xl bg-[#bcfa91] px-5 py-3 font-semibold text-spring-950"
        @click="player.pause">Pause podcast and load video</button>
      <iframe v-else :key="video" :title="title" class="size-full" :src="'https://www.youtube-nocookie.com/embed/' + video"
        allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen />
    </div>
    <aside v-if="chat" class="relative min-h-80 overflow-hidden rounded-2xl bg-white">
      <iframe class="absolute inset-0 size-full" :src="chat" title="YouTube live chat" />
    </aside>
  </div>
</template>
