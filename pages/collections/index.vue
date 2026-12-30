<script setup lang="ts">
useSeoMeta({
  title: 'Episode collections',
  description: 'Explore Spring Office Hours episodes by topic, from getting started with Spring to Java, AI and community Q&A.',
})
const { collections, episodes } = await useLibrary()

function duration(codes: string[]) {
  const minutes = Math.round(codes.reduce((total, code) => total + (episodes[code]?.duration ?? 0), 0) / 60)
  return [minutes >= 60 && `${Math.floor(minutes / 60)} hr`, minutes % 60 && `${minutes % 60} min`].filter(Boolean).join(' ')
}
</script>

<template>
  <div>
    <LibraryHeader title="Episode collections">
      Pick a topic and follow the episodes in order, or jump straight to the conversation you need.
      <template #art>
        <NuxtLink to="/episodes" class="font-semibold text-[#bcfa91] hover:underline">Browse all episodes →</NuxtLink>
      </template>
    </LibraryHeader>
    <div class="enter-grid container-wide grid gap-6 py-10 sm:grid-cols-2 lg:grid-cols-3 lg:py-14">
      <NuxtLink
        v-for="item in collections" :key="item.slug" :to="`/collections/${item.slug}`"
        class="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 transition hover:border-spring-400 hover:shadow-md"
      >
        <CollectionArt :slug="item.slug" class="h-32 w-full" />
        <div class="flex flex-1 flex-col p-6">
          <h2 class="flex justify-between gap-3 text-xl font-bold tracking-tight text-gray-900 group-hover:text-spring-700">
            {{ item.title }} <span aria-hidden="true" class="text-spring-700">→</span>
          </h2>
          <p class="mt-2 mb-5 leading-relaxed text-gray-600">{{ item.description }}</p>
          <p class="mt-auto text-sm font-medium text-spring-800">
            {{ item.episodes.length }} episodes · {{ duration(item.episodes) }}
          </p>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>
