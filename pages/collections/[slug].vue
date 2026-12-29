<script setup lang="ts">
const slug = useRoute().params.slug
const { collections, guests, episodes } = await useLibrary()
const collection = collections.find(item => item.slug === slug)
if (!collection) throw createError({ statusCode: 404, message: 'Collection not found' })

const featured = guests.filter(guest => guest.episodes.some(code => collection.episodes.includes(code)))
const first = episodes[collection.episodes[0]!]!
useSeoMeta({ title: collection.title, description: collection.description })
</script>

<template>
  <div>
    <LibraryHeader :title="collection.title" back="collections">
      {{ collection.description }}
      <template #art>
        <CollectionArt :slug="collection.slug" class="w-76 rounded-xl" />
      </template>
    </LibraryHeader>
    <div class="container-wide grid items-start gap-10 py-12 lg:grid-cols-[2fr_1fr] lg:gap-20">
      <section>
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-4">
          <h2 class="text-2xl font-bold text-gray-900">{{ collection.episodes.length }} episodes</h2>
          <NuxtLink :to="`/episodes/${first.slug}`" class="font-semibold text-spring-700 hover:underline">
            Start with the first episode →
          </NuxtLink>
        </div>
        <LibraryEpisodes :codes="collection.episodes" :episodes="episodes" />
      </section>
      <aside class="rounded-2xl bg-gray-50 p-6">
        <template v-if="featured.length">
          <h2 class="mb-5 text-xl font-semibold">Guests in this collection</h2>
          <NuxtLink
            v-for="guest in featured" :key="guest.slug" :to="`/guests/${guest.slug}`"
            class="flex items-center gap-3 py-2 font-medium hover:text-spring-700"
          >
            <GuestAvatar :guest="guest" class="size-10 text-sm" />{{ guest.name }}
          </NuxtLink>
        </template>
        <template v-else-if="collection.slug === 'community-potluck'">
          <h2 class="mb-3 text-xl font-semibold">What’s your question?</h2>
          <NuxtLink to="/potluck#ask" class="font-medium text-spring-700 hover:underline">Ask Dan and DaShaun →</NuxtLink>
        </template>
        <NuxtLink v-else to="/collections" class="font-medium text-spring-700 hover:underline">Explore other collections →</NuxtLink>
      </aside>
    </div>
  </div>
</template>
