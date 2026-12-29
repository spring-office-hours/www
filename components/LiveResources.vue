<script setup lang="ts">
const props = defineProps<{ code: string; video: string; between: boolean }>()
// A slow or delayed podcast feed must never block the video or attach the
// previous episode's links to a show that has just ended.
const { data, refresh } = await useFetch('/api/episodes', {
  query: { perPage: 5 }, server: false, lazy: true,
})
const episode = computed(() => data.value?.episodes.find(ep =>
  matchesBroadcast(props.code, props.video, ep)
))
let timer: ReturnType<typeof setInterval>
onMounted(() => {
  timer = setInterval(() => { if (!episode.value) refresh() }, 300_000)
})
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <div v-if="episode" class="mt-6 flex flex-wrap items-center gap-5">
    <EpisodeAudio :episode="episode" />
    <NuxtLink :to="'/episodes/' + episode.slug" class="font-semibold text-spring-800 hover:underline">
      Show notes &amp; resources →
    </NuxtLink>
  </div>
  <p v-else-if="!between" class="mt-5 text-sm text-gray-600">Audio and show notes will appear here once the podcast is published.</p>
  <NuxtLink v-else to="/episodes" class="mt-5 inline-block font-semibold text-spring-800 hover:underline">Browse all episodes →</NuxtLink>
</template>
