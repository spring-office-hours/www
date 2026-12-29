<script setup lang="ts">
const { data } = await useFetch('/api/library', { server: false, lazy: true })
const picks = computed(() => {
  const library = data.value
  if (!library) return []
  const codes = library.collections.find(item => item.slug === 'host-picks')?.episodes ?? []
  return codes.slice(0, 3).flatMap(code => library.episodes[code] ?? [])
})
</script>

<template>
  <section class="bg-gray-50 py-10">
    <div class="container-wide">
      <div class="flex flex-wrap items-baseline justify-between gap-3">
        <h2 class="text-2xl font-bold tracking-tight">Dan &amp; DaShaun’s Picks</h2>
        <NuxtLink to="/collections/host-picks" class="font-semibold text-spring-700 hover:underline">Explore the collection →</NuxtLink>
      </div>
      <div class="mt-4 divide-y divide-gray-200">
        <EpisodeRow v-for="ep in picks" :key="ep.id" :episode="ep" show-season />
      </div>
    </div>
  </section>
</template>
