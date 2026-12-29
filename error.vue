<script setup lang="ts">
import type { NuxtError } from '#app'
const props = defineProps<{ error: NuxtError }>()
const missing = computed(() => props.error.statusCode === 404)
useSeoMeta({ title: missing.value ? 'Page not found' : 'Something went wrong', robots: 'noindex' })
</script>

<template>
  <main class="min-h-screen">
    <div class="container-wide flex h-20 items-center">
      <a href="/" class="flex items-center gap-3 text-xl font-bold text-[#092e21]">
        <img :src="siteLogo" alt="" class="size-10" /> Spring Office Hours
      </a>
    </div>
    <section class="season-header relative isolate overflow-hidden text-white">
      <div class="container-wide grid items-center gap-8 py-16 md:grid-cols-[1.2fr_1fr] md:py-24">
        <div>
          <p class="font-mono font-bold tracking-widest text-[#bcfa91]">HTTP {{ error.statusCode }}</p>
          <h1 class="my-5 text-5xl font-extrabold tracking-tight sm:text-6xl">{{ missing ? 'Page not found' : 'We hit a snag' }}</h1>
          <p class="max-w-md text-lg/8 text-green-50">{{ missing ? 'This link may have moved. Search for an episode or pick a conversation to start with.' : 'We couldn’t load this page. Please try again in a moment.' }}</p>
          <a href="/episodes" class="btn mt-7 bg-[#bcfa91] font-semibold text-spring-950">Browse episodes →</a>
          <a href="/" class="ml-5 font-semibold hover:underline">Home</a>
        </div>
        <CollectionArt slug="start-here" class="hidden w-full !bg-transparent md:block" />
      </div>
    </section>
    <div class="container-wide py-12">
      <h2 class="text-2xl font-bold">Where to start</h2>
      <div class="mt-5 grid gap-4 sm:grid-cols-3">
        <a v-for="link in [{ name: 'Dan & DaShaun’s Picks', slug: 'host-picks' }, { name: 'Start Here', slug: 'start-here' }, { name: 'Community Potluck', slug: 'community-potluck' }]"
          :key="link.slug" :href="'/collections/' + link.slug" class="rounded-2xl border border-gray-200 p-5 font-bold text-spring-800 hover:bg-spring-50">
          {{ link.name }} →
        </a>
      </div>
    </div>
  </main>
</template>
