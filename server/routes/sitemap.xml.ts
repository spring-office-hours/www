import { archiveSeasons } from '../../utils/seasons'
import { topics } from '../../utils/topics'
import { fetchAllEpisodes } from '~/server/utils/transistor'

interface SitemapUrl {
  url: string
  priority: number
  changefreq: string
  lastmod?: string
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const siteUrl = config.public.siteUrl

  // Static pages
  const staticPages: SitemapUrl[] = [
    { url: '/', priority: 1.0, changefreq: 'daily' },
    { url: '/episodes', priority: 0.9, changefreq: 'daily' },
    { url: '/collections', priority: 0.8, changefreq: 'weekly' },
    { url: '/topics', priority: 0.8, changefreq: 'weekly' },
    { url: '/year-in-review', priority: 0.6, changefreq: 'monthly' },
    ...topics.map(topic => ({ url: '/topics/' + topic.slug, priority: 0.7, changefreq: 'weekly' })),
    { url: '/guests', priority: 0.8, changefreq: 'weekly' },
    { url: '/live', priority: 0.9, changefreq: 'daily' },
    { url: '/schedule', priority: 0.7, changefreq: 'weekly' },
    { url: '/potluck', priority: 0.6, changefreq: 'monthly' },
    { url: '/community', priority: 0.5, changefreq: 'monthly' },
    { url: '/subscribe', priority: 0.6, changefreq: 'monthly' },
    { url: '/mcp-server', priority: 0.5, changefreq: 'monthly' },
    { url: '/about', priority: 0.5, changefreq: 'monthly' },
  ]

  // Fetch all episodes for dynamic URLs
  let episodeUrls: SitemapUrl[] = []

  try {
    const [episodes, schedule] = await Promise.all([fetchAllEpisodes(event), fetchSchedule(true).catch(() => [])])
    for (const season of archiveSeasons(episodes.map(ep => ep.attributes), schedule)) {
      staticPages.push({ url: '/seasons/' + season, priority: 0.8, changefreq: 'weekly' })
    }
    episodeUrls = episodes.map((ep) => ({
      url: `/episodes/${ep.attributes.slug}`,
      priority: 0.8,
      changefreq: 'monthly',
      lastmod: ep.attributes.published_at,
    }))
  } catch (error) {
    console.error('Failed to fetch episodes for sitemap:', error)
  }

  const library = await readLibrary()
  const allUrls: SitemapUrl[] = [
    ...staticPages, ...episodeUrls,
    ...library.collections.map(item => ({ url: `/collections/${item.slug}`, priority: 0.7, changefreq: 'weekly' })),
    ...library.guests.map(item => ({ url: `/guests/${item.slug}`, priority: 0.6, changefreq: 'monthly' })),
  ]

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (page) => `  <url>
    <loc>${siteUrl}${page.url}</loc>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>${page.lastmod ? `\n    <lastmod>${page.lastmod.split('T')[0]}</lastmod>` : ''}
  </url>`
  )
  .join('\n')}
</urlset>`

  setResponseHeader(event, 'Content-Type', 'application/xml')
  return sitemap
})
