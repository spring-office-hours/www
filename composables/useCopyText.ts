// Older browsers and insecure contexts may block the Clipboard API.
function copyWithTextarea(text: string) {
  const previous = document.activeElement
  const area = document.createElement('textarea')
  area.value = text
  area.readOnly = true
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  try {
    area.select()
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    area.remove()
    if (previous instanceof HTMLElement) previous.focus({ preventScroll: true })
  }
}

export function useCopyText() {
  const copied = ref('')
  const failed = ref('')
  let resetTimer: ReturnType<typeof setTimeout> | undefined
  onBeforeUnmount(() => clearTimeout(resetTimer))

  async function copy(text: string, key: string) {
    clearTimeout(resetTimer)
    copied.value = ''
    failed.value = ''
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      if (!copyWithTextarea(text)) {
        failed.value = key
        return
      }
    }
    copied.value = key
    resetTimer = setTimeout(() => { copied.value = '' }, 2500)
  }
  return { copied, failed, copy }
}
