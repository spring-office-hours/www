<script setup lang="ts">
defineProps<{ guests: { name: string; slug: string; github?: string }[] }>()
</script>

<template>
  <div class="relative mt-3 flex flex-wrap gap-x-4 gap-y-2">
    <NuxtLink v-for="guest in guests" :key="guest.slug" :to="`/guests/${guest.slug}`"
      class="inline-flex items-center gap-2 text-sm font-medium text-spring-800 hover:underline">
      <GuestAvatar :guest="guest" class="size-7 text-xs" />{{ guest.name }}
    </NuxtLink>
  </div>
</template>
