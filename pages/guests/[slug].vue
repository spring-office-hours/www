<script setup lang="ts">
const slug = useRoute().params.slug
const { guests, collections, episodes } = await useLibrary()
const guest = guests.find(item => item.slug === slug)
if (!guest) throw createError({ statusCode: 404, message: 'Guest not found' })
const related = collections.filter(c => c.episodes.some(code => guest.episodes.includes(code)))
const host = guest.link && new URL(guest.link).hostname.replace(/^www\./, '')
const linkName = host === 'linkedin.com' ? 'LinkedIn' : host === 'bsky.app' ? 'Bluesky' : host
useSeoMeta({ title: guest.name, description: guest.bio })
</script>

<template>
  <div>
    <LibraryHeader :title="guest.name" back="guests">
      <div class="flex items-center gap-4">
        <GuestAvatar :guest="guest" class="size-20 border-2 border-white/30 lg:hidden" />
        <p>{{ guest.bio }}</p>
      </div>
      <div class="mt-5 flex flex-wrap gap-6 text-base font-semibold text-[#bcfa91]">
        <a v-if="guest.github" :href="`https://github.com/${guest.github}`" class="hover:underline">GitHub ↗</a>
        <a v-if="guest.x" :href="'https://x.com/' + guest.x" class="hover:underline">X ↗</a>
        <a v-if="guest.article" :href="guest.article.url" class="hover:underline">{{ guest.article.title }} ↗</a>
        <a v-if="guest.link" :href="guest.link" class="hover:underline">{{ linkName }} ↗</a>
      </div>
      <template #art>
        <GuestAvatar :guest="guest" class="size-44 border-4 border-white/30 text-5xl" />
      </template>
    </LibraryHeader>
    <div class="container-narrow py-12">
      <h2 class="border-b border-gray-200 pb-4 text-2xl font-bold">On the show</h2>
      <LibraryEpisodes :codes="guest.episodes" :episodes="episodes" />
      <a v-for="video in guest.videos" :key="video.id" :href="`https://www.youtube.com/watch?v=${video.id}`"
        class="flex flex-wrap justify-between gap-2 border-t border-gray-200 py-6 font-semibold hover:underline">
        {{ video.title }} <span class="text-spring-700">Watch on YouTube ↗</span>
      </a>
      <section v-if="related.length" class="mt-8">
        <h2 class="mb-4 text-xl font-bold">Related collections</h2>
        <div class="flex flex-wrap gap-5">
          <NuxtLink v-for="item in related" :key="item.slug" :to="`/collections/${item.slug}`"
            class="font-medium text-spring-700 hover:underline">{{ item.title }} →</NuxtLink>
        </div>
      </section>
    </div>
  </div>
</template>
