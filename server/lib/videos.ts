import { episodeLabel } from '../../utils/episodeLabel'
import { youtubeId } from '../../utils/show'
import type { TransistorEpisode } from '../utils/transistor'

export function addScheduledVideo(ep: TransistorEpisode, shows: { episodeCode: string; youtube: string }[]) {
  const attrs = ep.attributes
  if (youtubeId(attrs.video_url || '')) return ep
  const code = episodeLabel(attrs)
  const match = shows.find(show => episodeLabel(show.episodeCode) === code && youtubeId(show.youtube))
  return match ? { ...ep, attributes: { ...attrs, video_url: match.youtube } } : ep
}
