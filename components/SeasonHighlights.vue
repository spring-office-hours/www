<script setup lang="ts">
type Library = Awaited<ReturnType<typeof useLibrary>>
defineProps<{
  picks: Library['episodes'][string][]
  guests: Library['guests']
  potlucks: Library['episodes'][string][]
}>()
</script>

<template>
  <div class="grid gap-5 md:grid-cols-2">
    <section v-if="picks.length" class="rounded-2xl bg-[#fff7e2] p-6">
      <h2 class="mb-3 flex items-center gap-2 text-xl font-bold text-[#62400f]">
        <svg class="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 1 3 7 8 1-6 5.5 1.5 8L12 18l-6.5 4.5L7 14 1 9l8-1Z"/></svg>
        Dan &amp; DaShaun’s Picks
      </h2>
      <NuxtLink v-for="ep in picks" :key="ep.slug" :to="'/episodes/' + ep.slug"
        class="flex items-baseline gap-3 py-1.5 text-sm font-semibold hover:underline">
        <span class="font-mono text-[#815518]">{{ episodeLabel(ep) }}</span> {{ ep.title }}
      </NuxtLink>
    </section>
    <section v-if="guests.length" class="rounded-2xl bg-spring-50 p-6" :class="{ 'md:col-span-2': !picks.length }">
      <h2 class="mb-4 text-xl font-bold text-spring-950">Guests this season</h2>
      <div class="flex flex-wrap gap-2">
        <NuxtLink v-for="g in guests.slice(0, 6)" :key="g.slug" :to="'/guests/' + g.slug"
          class="inline-flex items-center gap-2 rounded-full border border-spring-900/10 bg-white p-1 pr-3 text-sm font-semibold hover:border-spring-600">
          <GuestAvatar :guest="g" class="size-8 text-xs" />{{ g.name }}
        </NuxtLink>
      </div>
      <details v-if="guests.length > 6" class="mt-3 text-sm text-spring-800">
        <summary class="cursor-pointer font-semibold">More guests ({{ guests.length - 6 }})</summary>
        <div class="mt-2 flex flex-wrap gap-x-4 gap-y-2">
          <NuxtLink v-for="g in guests.slice(6)" :key="g.slug" :to="'/guests/' + g.slug" class="hover:underline">{{ g.name }}</NuxtLink>
        </div>
      </details>
    </section>
    <section v-if="potlucks.length" class="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl bg-[#fff2f8] px-6 py-4 text-[#5a274c] md:col-span-2">
      <h2 class="text-lg font-bold">Community Potluck</h2>
      <NuxtLink v-for="ep in potlucks" :key="ep.id" :to="'/episodes/' + ep.slug"
        :title="ep.title" class="text-sm font-semibold hover:underline">{{ episodeLabel(ep) }} →</NuxtLink>
      <NuxtLink to="/potluck#ask" class="text-sm font-semibold hover:underline sm:ml-auto">Ask a question →</NuxtLink>
    </section>
  </div>
</template>
