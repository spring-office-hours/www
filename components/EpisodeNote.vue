<script setup lang="ts">
defineProps<{ parts: { text: string; href?: string }[] }>()
</script>

<template>
  <template v-for="(part, index) in parts" :key="index">
    <NuxtLink v-if="part.href" :to="part.href" :target="part.href.startsWith('/') ? undefined : '_blank'"
      class="font-medium text-spring-700 underline decoration-spring-200 underline-offset-4 hover:decoration-current">{{ part.text }}</NuxtLink>
    <template v-else>{{ part.text }}</template>
  </template>
</template>
