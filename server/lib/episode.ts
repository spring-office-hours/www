import { parseFragment, type DefaultTreeAdapterTypes } from 'parse5'

type Part = { text: string; href?: string }
const blocks = new Set(['p', 'div', 'br', 'li', 'h1', 'h2', 'h3', 'h4', 'hr', 'ul', 'ol'])

// Two common UTF-8 sequences were decoded as Windows-1252 in older descriptions.
export function cleanFeedText(value: string) {
  return value.replaceAll('Ã©', 'é').replaceAll('â€™', '’')
}

function safeLink(value = '') {
  try {
    const url = new URL(value)
    if (!['https:', 'http:'].includes(url.protocol)) return
    if (url.hostname === 'springofficehours.io' && url.pathname.startsWith('/episodes/')) {
      return url.pathname + url.search + url.hash
    }
    return url.href
  } catch { return }
}

// Keep the words around links (e.g. discount codes) without rendering feed HTML.
export function episodeNotes(description: string, duration: number) {
  const lines: Part[][] = []
  let line: Part[] = []
  function flush() {
    if (line.some(part => part.text.trim())) lines.push(line)
    line = []
  }
  function visit(node: DefaultTreeAdapterTypes.ChildNode, href?: string) {
    if ('value' in node) {
      line.push({ text: node.value.replace(/\s+/g, ' '), href })
      return
    }
    if (!('tagName' in node) || ['script', 'style', 'iframe', 'template'].includes(node.tagName)) return
    if (blocks.has(node.tagName)) flush()
    if (node.tagName === 'a') href = safeLink(node.attrs.find(a => a.name === 'href')?.value)
    for (const child of node.childNodes) visit(child, href)
    if (blocks.has(node.tagName)) flush()
  }
  for (const node of parseFragment(cleanFeedText(description || '')).childNodes) visit(node)
  flush()

  const chapters: { title: string; seconds: number }[] = []
  const intro: Part[][] = []
  const notes: Part[][] = []
  let inNotes = false
  for (const parts of lines) {
    const text = parts.map(part => part.text).join('').trim()
    if (/^(?:show notes|links(?: & resources)?|resources|chapters|timestamps)\s*:?$/i.test(text)) {
      inNotes = true
      continue
    }
    const stamp = text.match(/^\[?(?:(\d+):)?(\d{1,2}):([0-5]\d)\]?\s*[-–:|]?\s+(.+)$/)
    if (stamp) {
      const seconds = Number(stamp[1] || 0) * 3600 + Number(stamp[2]) * 60 + Number(stamp[3])
      if (seconds < duration && (!stamp[1] || Number(stamp[2]) < 60)) {
        chapters.push({ title: stamp[4]!, seconds })
        continue
      }
    }
    if (/^(key takeaways|topics discussed)$/i.test(text)) inNotes = true
    if (inNotes || (parts.some(p => p.href) && text.length < 180)) notes.push(parts)
    else intro.push(parts)
  }
  return { intro, notes, chapters }
}

export function related<T extends { id: string; attributes: { season: number; number: number } }>(
  feed: T[], current: T, guestCodes: string[], collectionCodes: string[],
  codeOf: (ep: T['attributes']) => string,
) {
  const guests = new Set(guestCodes)
  const collections = new Set(collectionCodes)
  return feed.filter(ep => ep.id !== current.id).map(ep => {
    const code = codeOf(ep.attributes)
    const score = Number(guests.has(code)) * 4 + Number(collections.has(code)) * 2
      + Number(ep.attributes.season === current.attributes.season)
    return { ep, score }
  }).filter(item => item.score).sort((a, b) => b.score - a.score).slice(0, 3).map(item => item.ep)
}
