// Keep feed IDs, URLs, library keys and calendar UIDs stable.
export function episodeLabel(value: string | { season: number; number: number }) {
  const pad = (n: number) => String(n).padStart(2, '0')
  if (typeof value === 'string') {
    const match = /^S(\d+)E(\d+)$/i.exec(value)
    if (!match) return value
    return 'S' + pad(Number(match[1])) + 'E' + pad(Number(match[2]))
  }
  return 'S' + pad(value.season) + 'E' + pad(value.number)
}
