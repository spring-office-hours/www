<script setup lang="ts">
const wave = [5, 9, 6, 16, 24, 11, 18, 34, 25, 14, 8, 26, 18, 7, 14, 19, 10, 5]
</script>

<template>
  <section aria-labelledby="listen-heading" class="border-y border-emerald-900/10 bg-[#f2f8f3]">
    <div class="container-wide grid items-center gap-6 py-8 sm:py-10 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
      <div>
        <div class="mb-2 flex h-8 items-center gap-1 text-spring-700" aria-hidden="true">
          <span v-for="(height, i) in wave" :key="i" class="w-1 rounded-full bg-current" :style="{ height: height + 'px' }" />
        </div>
        <h2 id="listen-heading" class="text-3xl font-bold tracking-tight text-balance text-[#092e21] sm:text-4xl">
          Take Spring Office Hours with you
        </h2>
        <NuxtLink to="/subscribe" class="mt-3 inline-flex items-center gap-2 font-semibold text-spring-800 hover:underline">
          See all platforms and RSS <span aria-hidden="true">→</span>
        </NuxtLink>
      </div>
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
        <a v-for="app in featuredPlatforms" :key="app.icon" :href="app.href" target="_blank" rel="noopener noreferrer"
          class="group flex flex-col items-center justify-center gap-2 rounded-2xl border border-spring-900/10 bg-white p-3 text-center font-semibold text-gray-900 transition hover:border-spring-700/50 hover:shadow-sm max-sm:text-sm lg:flex-row lg:justify-start lg:gap-3 lg:px-4">
          <span class="grid size-10 shrink-0 place-items-center rounded-xl text-white" :class="app.color">
            <PlatformIcon :icon="app.icon" class="size-6" />
          </span>
          {{ app.name }}
          <span class="ml-auto hidden text-gray-400 group-hover:text-spring-800 xl:block" aria-hidden="true">↗</span>
        </a>
      </div>
    </div>
  </section>
</template>
