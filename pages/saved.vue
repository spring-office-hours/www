<script setup lang="ts">
useSeoMeta({ title: 'Saved episodes', robots: 'noindex' })
const { ids, persistent } = useBookmarks()
const { data, error } = await useFetch('/api/episodes')
const saved = computed(() => {
  const byId = new Map(data.value?.episodes.map(ep => [ep.id, ep]))
  return ids.value.flatMap(id => byId.get(id) ?? [])
})
</script>

<template>
  <div>
    <LibraryHeader title="Saved episodes">
      {{ persistent ? 'Your listening list lives in this browser. Select Saved again to remove an episode.' : 'Browser storage is unavailable. This list will disappear when you reload.' }}
    </LibraryHeader>
    <div class="container-wide py-10">
      <p v-if="error">We couldn’t load your episodes. Please try again later.</p>
      <div v-else-if="saved.length" class="divide-y divide-gray-200">
        <EpisodeRow v-for="ep in saved" :key="ep.id" :episode="ep" show-season />
      </div>
      <div v-else>
        <h2 class="text-2xl font-bold">What would you like to hear next?</h2>
        <p class="my-4 text-gray-600">Select Save beside an episode to find it here later.</p>
        <NuxtLink to="/episodes" class="btn btn-primary">Explore episodes →</NuxtLink>
      </div>
    </div>
  </div>
</template>
