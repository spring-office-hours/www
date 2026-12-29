type Progress = { id: string; seconds: number }
const storageKey = 'soh:recent'

export function useListeningHistory() {
  const history = useState<Progress[]>('listening-history', () => [])
  const loaded = useState('listening-history-loaded', () => false)
  onMounted(() => {
    if (loaded.value) return
    loaded.value = true
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
      if (Array.isArray(saved)) {
        history.value = saved.filter(item => typeof item?.id === 'string' && Number.isFinite(item.seconds) && item.seconds > 0).slice(0, 5)
      }
    } catch { /* Storage may be unavailable in private browsing. */ }
  })

  function save(id: string, seconds: number) {
    const others = history.value.filter(item => item.id !== id)
    history.value = seconds > 0 ? [{ id, seconds }, ...others].slice(0, 5) : others
    try {
      localStorage.setItem(storageKey, JSON.stringify(history.value))
    } catch { /* Keep in-memory progress when storage is unavailable. */ }
  }
  return { history, save }
}
