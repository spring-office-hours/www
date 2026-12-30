<script setup lang="ts">
defineProps<{ title: string; back?: 'collections' | 'guests' | 'topics' }>()
</script>

<template>
  <header class="season-header relative isolate overflow-hidden text-white">
    <div class="container-wide flex items-center justify-between gap-6 py-12 md:py-16">
      <div class="hero-copy max-w-3xl">
        <NuxtLink v-if="back" :to="`/${back}`" class="mb-5 inline-block font-medium text-[#bcfa91] hover:underline">
          ← All {{ back }}
        </NuxtLink>
        <h1 class="text-4xl font-extrabold tracking-tight text-balance md:text-5xl">{{ title }}</h1>
        <div class="mt-4 max-w-[58ch] text-lg leading-relaxed text-pretty text-green-50"><slot /></div>
      </div>
      <div class="hidden shrink-0 lg:block"><slot name="art" /></div>
    </div>
  </header>
</template>
