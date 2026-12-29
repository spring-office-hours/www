<script setup lang="ts">
type Library = Awaited<ReturnType<typeof useLibrary>>
defineProps<{ codes: string[]; episodes: Library['episodes'] }>()
</script>

<template>
  <ol class="divide-y divide-gray-200">
    <li v-for="code in codes" :key="code">
      <EpisodeRow :episode="episodes[code]!" show-season />
    </li>
  </ol>
</template>
