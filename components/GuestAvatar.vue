<script setup lang="ts">
const props = defineProps<{ guest: { name: string; github?: string; avatar?: string } }>()
const photo = computed(() => props.guest.avatar || (props.guest.github ? 'https://avatars.githubusercontent.com/' + props.guest.github + '?s=240' : ''))
const loaded = ref(false)
const image = ref<HTMLImageElement>()
onMounted(() => { loaded.value = !!image.value?.naturalWidth })
watch(photo, () => { loaded.value = false })
const initials = computed(() => {
  const names = props.guest.name.split(' ')
  return names[0]?.charAt(0) + (names.at(-1)?.charAt(0) ?? '')
})
</script>

<template>
  <span aria-hidden="true" class="relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-spring-100 font-semibold text-spring-900">
    <span class="col-start-1 row-start-1">{{ initials }}</span>
    <img
      v-if="photo" ref="image"
      :src="photo"
      alt="" loading="lazy" referrerpolicy="no-referrer" class="absolute inset-0 size-full bg-spring-100 object-cover" :class="{ 'opacity-0': !loaded }"
      @load="loaded = true" @error="loaded = false"
    >
  </span>
</template>
