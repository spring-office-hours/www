import { youtubeId } from '../../../utils/show'
import { transcriptPassages } from '../../lib/transcript'
import { episodeNotes, related } from '../../lib/episode'
import { episodeCode } from '../../lib/library'
import { readLibrary } from '../../utils/library'
import {
  fetchAllEpisodes,
  fetchEpisodeBySlug,
  shortTitle,
  toEpisodeListItem,
} from '~/server/utils/transistor'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')

  if (!slug) {
    throw createError({
      statusCode: 400,
      message: 'Episode slug is required',
    })
  }

  const episode = await fetchEpisodeBySlug(event, slug)

  if (!episode) {
    throw createError({
      statusCode: 404,
      message: 'Episode not found',
    })
  }

  const video = youtubeId(episode.attributes.video_url || '')
  const [library, feed, captions] = await Promise.all([
    readLibrary(), fetchAllEpisodes(event),
    video ? useStorage('assets:content').getItem<string>('transcripts/' + video + '.txt') : null,
  ])
  const code = episodeCode(episode.attributes)
  const guests = library.guests.filter(g => g.episodes.includes(code))
  const collections = library.collections.filter(c => c.episodes.includes(code))
  const index = feed.findIndex(item => item.id === episode.id)
  const adjacent = (offset: number) => {
    const item = index < 0 ? undefined : feed[index + offset]
    return item ? { slug: item.attributes.slug, title: shortTitle(item.attributes.title) } : null
  }

  return {
    ...episodeNotes(episode.attributes.description, episode.attributes.duration),
    previous: adjacent(1),
    next: adjacent(-1),
    relatedEpisodes: related(feed, episode, guests.flatMap(g => g.episodes),
      collections.flatMap(c => c.episodes), episodeCode).map(toEpisodeListItem),
    guests: guests.map(({ name, slug, github, avatar, bio }) => ({ name, slug, github, avatar, bio })),
    collections: collections.map(({ title, slug }) => ({ title, slug })),
    ...toEpisodeListItem(episode),
    description: episode.attributes.description,
    imageUrl: episode.attributes.image_url,
    shareUrl: episode.attributes.share_url,
    embedHtml: episode.attributes.embed_html,
    passages: captions ? transcriptPassages(String(captions)) : [],
    transcriptUrl: episode.attributes.transcript_url ?? null,
  }
})
