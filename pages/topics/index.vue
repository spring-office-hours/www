<script setup lang="ts">
useSeoMeta({ title: 'Topics', description: 'Explore conversations about Spring Boot, Spring AI, the JDK, security, testing and cloud development.' })
const { data } = await useFetch('/api/episodes')
if (!data.value) throw createError({ statusCode: 503 })
const cards = topics.map(topic => ({ ...topic, count: data.value!.episodes.filter(ep => topicMatches(ep, topic)).length }))
</script>

<template>
  <div>
    <LibraryHeader title="Browse by topic">
      Start with a subject you’re working on. Each topic brings together episodes from across the archive.
      <template #art><NuxtLink to="/collections" class="font-semibold text-[#bcfa91] hover:underline">Explore curated collections →</NuxtLink></template>
    </LibraryHeader>
    <div class="enter-grid container-wide grid gap-6 py-12 sm:grid-cols-2 lg:grid-cols-3">
      <NuxtLink v-for="topic in cards" :key="topic.slug" :to="'/topics/' + topic.slug" class="group overflow-hidden rounded-2xl border border-gray-200 hover:border-spring-500 hover:shadow-md">
        <CollectionArt :slug="topic.art" class="h-32 w-full" />
        <div class="p-6">
          <h2 class="flex items-baseline justify-between gap-3 text-2xl font-bold group-hover:text-spring-800">
            {{ topic.name }} <span class="text-sm font-semibold text-spring-800">{{ topic.count }} episodes →</span>
          </h2>
          <p class="mt-2 leading-7 text-gray-600">{{ topic.description }}</p>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>
