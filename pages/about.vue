<script setup lang="ts">
useSeoMeta({
  title: 'About',
  description:
    'Learn about Spring Office Hours podcast and meet your hosts Dan Vega and DaShaun Carter.',
})

const { data: episodesData } = await useFetch('/api/episodes', {
  query: { perPage: 1 },
})

const hosts = [
  {
    name: 'Dan Vega',
    role: 'Spring Developer Advocate',
    bio: 'Dan has been writing software for over 20 years and creating content online since the dial-up modem days. He\'s passionate about helping developers learn new technologies and sharing his knowledge through tutorials, courses, and podcasts.',
    avatar: '/images/avatars/dan_avatar.png',
    socials: [
      { name: 'Twitter', href: 'https://twitter.com/therealdanvega' },
      { name: 'YouTube', href: 'https://www.youtube.com/@danvega' },
      { name: 'GitHub', href: 'https://github.com/danvega' },
      { name: 'LinkedIn', href: 'https://www.linkedin.com/in/danvega/' },
      { name: 'Bluesky', href: 'https://bsky.app/profile/danvega.dev' },
      { name: 'Website', href: 'https://www.danvega.dev' },
    ],
  },
  {
    name: 'DaShaun Carter',
    role: 'Spring Developer Advocate',
    bio: 'DaShaun is passionate about developer experience and helping teams deliver software more efficiently. He loves working with Spring Boot, Kubernetes, and cloud-native technologies.',
    avatar: '/images/avatars/dashaun_avatar.png',
    socials: [
      { name: 'Twitter', href: 'https://twitter.com/dashaun' },
      { name: 'GitHub', href: 'https://github.com/dashaun' },
      { name: 'Website', href: 'https://dashaun.com' },
    ],
  },
]
</script>

<template>
  <div>
    <LibraryHeader title="About Spring Office Hours">
      We started Spring Office Hours to help developers keep up with Spring and Java. Join us live on YouTube
      as we try new releases, talk to the people who build them and answer your questions.
      <div class="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-base font-semibold text-[#bcfa91]">
        <NuxtLink to="/schedule" class="hover:underline">Join a live show →</NuxtLink>
        <NuxtLink to="/subscribe" class="hover:underline">Subscribe to the podcast →</NuxtLink>
      </div>
      <template #art>
        <img src="/images/podcast/1682385432-artwork.webp" alt="" class="mr-12 size-56 rotate-3 rounded-3xl shadow-2xl ring-1 ring-white/20" />
      </template>
    </LibraryHeader>

    <section class="container-wide py-10 lg:py-14">
      <h2 class="mb-6 text-3xl font-bold tracking-tight">Meet your hosts</h2>
      <div class="grid gap-6 md:grid-cols-2">
        <article v-for="(host, index) in hosts" :key="host.name" class="flex flex-col rounded-2xl border border-gray-200 p-6 sm:p-8">
          <div class="flex flex-wrap items-center gap-5">
            <div class="grid size-24 place-items-center overflow-hidden rounded-full sm:size-28" :class="index ? 'bg-sky-100' : 'bg-spring-100'">
              <img :src="host.avatar" alt="" :class="index ? 'scale-125' : 'scale-90'" />
            </div>
            <div>
              <h3 class="text-2xl font-bold tracking-tight">{{ host.name }}</h3>
              <p class="mt-1 font-medium text-spring-700">{{ host.role }}</p>
            </div>
          </div>
          <p class="my-6 leading-7 text-gray-700">{{ host.bio }}</p>
          <div class="mt-auto flex flex-wrap gap-x-5 gap-y-3 border-t border-gray-100 pt-5">
            <a v-for="social in host.socials" :key="social.name" :href="social.href" target="_blank" rel="noopener noreferrer"
              class="text-sm font-semibold text-spring-800 hover:underline">{{ social.name }} ↗</a>
          </div>
        </article>
      </div>
    </section>
    <section class="bg-gray-50 py-12">
      <div class="container-wide grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 class="text-2xl font-bold tracking-tight">New to the show?</h2>
          <p class="mt-3 leading-7 text-gray-700">
            We’ve recorded {{ episodesData?.meta?.totalCount || 'over 100' }} episodes, each about an hour long.
            Start with our favorites or bring a question about Spring Boot, Java or your career to a Potluck episode.
          </p>
          <div class="mt-5 flex flex-wrap gap-x-6 gap-y-3 font-semibold text-spring-700">
            <NuxtLink to="/episodes" class="hover:underline">Browse the archive →</NuxtLink>
            <NuxtLink to="/potluck" class="hover:underline">Ask us a question →</NuxtLink>
          </div>
        </div>
        <NuxtLink to="/collections/host-picks" class="group overflow-hidden rounded-2xl border border-gray-200 bg-white hover:shadow-md">
          <CollectionArt slug="host-picks" class="h-32 w-full" />
          <span class="block p-5 text-xl font-bold group-hover:text-spring-700">Dan &amp; DaShaun’s Picks →</span>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
