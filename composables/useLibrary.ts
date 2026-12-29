export async function useLibrary() {
  const { data, error } = await useFetch('/api/library')
  if (error.value || !data.value) {
    throw createError({ statusCode: 503, message: 'The episode library is temporarily unavailable.' })
  }
  return data.value
}
