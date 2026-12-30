<script setup lang="ts">
useSeoMeta({
  title: 'Guest directory',
  description: 'Meet the engineers, authors and advocates who joined Spring Office Hours. Find their episodes and profiles.',
})
const { guests, episodes } = await useLibrary()
const query = ref('')
const sort = ref('name')
const appearances = (guest: typeof guests[number]) => guest.episodes.length + guest.videos.length
const featured = [...guests].sort((a, b) => appearances(b) - appearances(a)).slice(0, 5)

function normalize(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}
const filtered = computed(() => {
  const search = normalize(query.value.trim())
  return guests.filter(guest => {
    const titles = guest.episodes.map(code => episodes[code]?.title)
    return normalize([guest.name, guest.slug.replaceAll('-', ' '), guest.github, guest.x, guest.bio, ...titles, ...guest.videos.map(v => v.title)].join(' ')).includes(search)
  }).sort((a, b) => {
    if (sort.value === 'count' && appearances(a) !== appearances(b)) return appearances(b) - appearances(a)
    return a.name.localeCompare(b.name, 'en')
  })
})
</script>

<template>
  <div>
    <LibraryHeader title="Guest directory">
      Meet the people behind the projects, books and ideas we talk about on Spring Office Hours.
      <template #art>
        <div class="enter-grid flex -space-x-3">
          <NuxtLink v-for="guest in featured" :key="guest.slug" :to="`/guests/${guest.slug}`"
            :aria-label="guest.name" class="rounded-full hover:z-10">
            <GuestAvatar :guest="guest" class="size-20 border-4 border-[#103e2c] text-xl" />
          </NuxtLink>
        </div>
      </template>
    </LibraryHeader>
    <div class="container-wide py-10">
      <div class="flex flex-col gap-4 sm:flex-row">
        <label class="relative flex-1">
          <span class="sr-only">Search guests and topics</span>
          <svg aria-hidden="true" class="absolute top-3.5 left-4 size-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <circle cx="10.5" cy="10.5" r="7" /><path d="m16 16 5 5" />
          </svg>
          <input v-model="query" type="search" placeholder="Search guests and topics"
            class="w-full rounded-lg border border-gray-300 py-3 pr-3 pl-12 focus:ring-2 focus:ring-spring-500">
        </label>
        <select v-model="sort" aria-label="Sort guests" class="rounded-lg border border-gray-300 bg-white px-4 py-3">
          <option value="name">Name (A–Z)</option>
          <option value="count">Most appearances</option>
        </select>
      </div>
      <p aria-live="polite" class="mt-7 mb-3 text-sm font-medium text-gray-600">
        {{ filtered.length }} {{ filtered.length === 1 ? 'guest' : 'guests' }}
      </p>
      <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="guest in filtered" :key="guest.slug">
          <NuxtLink :to="`/guests/${guest.slug}`"
            class="group flex h-full items-center gap-4 rounded-xl border border-gray-200 p-4 transition hover:border-spring-400 hover:bg-spring-50">
            <GuestAvatar :guest="guest" class="size-16 text-lg" />
            <div>
              <h2 class="text-lg font-semibold leading-tight text-gray-900 group-hover:text-spring-800">{{ guest.name }}</h2>
              <p class="mt-1 text-sm text-gray-600">
                {{ appearances(guest) }} {{ appearances(guest) === 1 ? 'appearance' : 'appearances' }}
              </p>
            </div>
            <span class="ml-auto text-xl text-spring-700" aria-hidden="true">→</span>
          </NuxtLink>
        </li>
      </ul>
      <p v-if="!filtered.length" class="py-8 text-gray-600">
        No guests match your search.
        <button class="font-medium text-spring-700 underline" @click="query = ''">Clear search</button>
      </p>
    </div>
  </div>
</template>
