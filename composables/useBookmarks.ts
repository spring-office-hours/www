const key = 'soh:bookmarks'
export function useBookmarks() {
  const ids = useState<string[]>('bookmarks', () => [])
  const persistent = useState('bookmarks-persistent', () => true)
  const loaded = useState('bookmarks-loaded', () => false)
  onMounted(() => {
    if (loaded.value) return
    loaded.value = true
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? '[]')
      if (Array.isArray(saved)) ids.value = saved.filter(id => typeof id === 'string')
    } catch { persistent.value = false }
  })

  function toggle(id: string) {
    ids.value = ids.value.includes(id) ? ids.value.filter(item => item !== id) : [id, ...ids.value]
    try { localStorage.setItem(key, JSON.stringify(ids.value)) }
    catch { persistent.value = false }
  }
  return { ids, persistent, toggle }
}
