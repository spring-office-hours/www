<script setup lang="ts">
const props = defineProps<{ listener: { name: string; avatar?: string } }>()
const failed = ref(false)
const initials = computed(() => props.listener.name.split(' ').slice(0, 2).map(word => word.charAt(0)).join(''))
</script>

<template>
  <span aria-hidden="true" class="grid shrink-0 place-items-center overflow-hidden rounded-full bg-spring-100 font-bold text-spring-900">
    <img v-if="listener.avatar && !failed" :src="listener.avatar" alt="" loading="lazy"
      class="size-full object-cover" @error="failed = true" />
    <template v-else>{{ initials }}</template>
  </span>
</template>
