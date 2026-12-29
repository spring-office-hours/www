<script setup lang="ts">
const slug = useRoute().params.slug
const topic = topics.find(t => t.slug === slug)
if (!topic) throw createError({ statusCode: 404 })
const { data } = await useFetch('/api/episodes')
if (!data.value) throw createError({ statusCode: 503 })
const episodes = data.value.episodes.filter(ep => topicMatches(ep, topic))
useSeoMeta({ title: topic.name + ' episodes', description: topic.description })
</script>

<template>
  <div>
    <LibraryHeader :title="topic.name" back="topics">
      {{ topic.description }}
      <template #art><CollectionArt :slug="topic.art" class="w-80 !bg-transparent" /></template>
    </LibraryHeader>
    <div class="container-narrow divide-y divide-gray-200 py-10">
      <h2 class="pb-4 text-2xl font-bold">{{ episodes.length }} episodes</h2>
      <EpisodeRow v-for="ep in episodes" :key="ep.id" :episode="ep" show-season />
    </div>
  </div>
</template>
