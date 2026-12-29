// YouTube exports include a short header followed by [m:ss] or [h:mm:ss] cues.
// Join adjacent fragments into searchable passages without losing speaker changes.
export function transcriptPassages(text: string) {
  const passages: { seconds: number; text: string }[] = []
  for (const line of text.split(/\r?\n/)) {
    const cue = /^\[(\d+(?::\d{2}){1,2})\]\s+(.+)$/.exec(line)
    if (!cue) continue
    const seconds = cue[1]!.split(':').reduce((total, part) => total * 60 + Number(part), 0)
    const words = cue[2]!.replace(/^>>\s*/, '').trim()
    if (!words || /^\[?music\]?$/i.test(words)) continue
    const last = passages.at(-1)
    if (last && seconds - last.seconds < 16 && !cue[2]!.startsWith('>>')) {
      last.text += ' ' + words
    } else passages.push({ seconds, text: words })
  }
  return passages
}
