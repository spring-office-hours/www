import { episodeCode, publishedEntries } from '../lib/library'
import { readLibrary } from '../utils/library'
import { fetchAllEpisodes, shortTitle } from '../utils/transistor'

export default defineEventHandler(async (event) => {
  const [library, feed] = await Promise.all([readLibrary(), fetchAllEpisodes(event)])
  const referenced = new Set([...library.collections, ...library.guests].flatMap(item => item.episodes))

  // Send just one copy of each episode's row data, even if it appears in several lists.
  const episodes = Object.fromEntries(feed.flatMap(({ id, attributes: ep }) => {
    const code = episodeCode(ep)
    if (!referenced.has(code)) return []
    return [[code, {
      id, slug: ep.slug, title: shortTitle(ep.title), season: ep.season, number: ep.number,
      publishedAt: ep.published_at, formattedDate: ep.formatted_published_at,
      mediaUrl: ep.media_url, duration: ep.duration, durationFormatted: ep.duration_in_mmss,
    }] as const]
  }))
  const available = new Set(Object.keys(episodes))
  return {
    collections: publishedEntries(library.collections, available),
    guests: publishedEntries(library.guests, available),
    episodes,
  }
})
