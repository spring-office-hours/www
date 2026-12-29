import { episodeLabel } from '../../../utils/episodeLabel'
import { showDate } from '../../../utils/show'
import { episodeCode } from '../../lib/library'
import { renderCard } from '../../lib/shareCard'

export default defineEventHandler(async event => {
  // Only titles and guest names in the show's own archive can generate images.
  const code = getRouterParam(event, 'image')?.match(/^(S\d{2,3}E\d{2,4})\.png$/)?.[1]
  if (!code) throw createError({ statusCode: 404 })
  const scheduled = (await allScheduledShows()).find(show => episodeLabel(show.episodeCode) === code)
  let title = scheduled?.title
  let subtitle = scheduled?.guests ? 'With ' + scheduled.guests : 'Dan Vega & DaShaun Carter'
  if (scheduled && scheduled.date && Date.parse(scheduled.date) > Date.now()) {
    subtitle = showDate(scheduled.date) + '   ·   ' + subtitle
  } else {
    const ep = (await fetchAllEpisodes(event)).find(item => episodeLabel(item.attributes) === code)
    if (ep) {
      title = shortTitle(ep.attributes.title)
      const guests = (await readLibrary()).guests.filter(g => g.episodes.includes(episodeCode(ep.attributes)))
      if (guests.length) subtitle = 'With ' + guests.map(g => g.name).join(' & ')
    }
  }
  if (!title) throw createError({ statusCode: 404 })
  const png = await renderCard(code, title, subtitle)
  setResponseHeader(event, 'Content-Type', 'image/png')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=600, s-maxage=3600')
  return png
})
