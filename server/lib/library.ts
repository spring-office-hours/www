import { parse } from 'yaml'
import { z } from 'zod'

const entry = z.object({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  episodes: z.array(z.string().regex(/^S\d+E\d{2,}$/)).min(1)
    .refine(codes => new Set(codes).size === codes.length, 'Duplicate episode'),
})

const collection = entry.extend({
  title: z.string().min(1),
  description: z.string().min(1),
})
const guest = entry.extend({
  name: z.string().min(1),
  bio: z.string().min(1),
  github: z.string().regex(/^[\w-]+$/).optional(),
  article: z.object({ title: z.string(), url: z.url({ protocol: /^https$/ }) }).optional(),
  x: z.string().regex(/^[a-zA-Z0-9_]{1,15}$/).optional(),
  avatar: z.string().regex(/^\/images\/guests\/[a-z0-9-]+\.(webp|jpe?g|png)$/).optional(),
  link: z.url({ protocol: /^https$/ }).optional(),
  videos: z.array(z.object({ title: z.string(), id: z.string().regex(/^[\w-]{11}$/) })).default([]),
})

function uniqueSlugs(items: { slug: string }[]) {
  return new Set(items.map(item => item.slug)).size === items.length
}

export function parseLibrary(collections: string, guests: string) {
  return {
    collections: z.array(collection).refine(uniqueSlugs, 'Duplicate collection slug').parse(parse(collections)),
    guests: z.array(guest).refine(uniqueSlugs, 'Duplicate guest slug').parse(parse(guests)),
  }
}

export function episodeCode({ season, number }: { season: number; number: number }) {
  return `S${season}E${String(number).padStart(2, '0')}`
}

// A missing or withdrawn episode should never create a broken link.
export function publishedEntries<T extends { episodes: string[] }>(items: T[], available: Set<string>) {
  return items.map(item => ({
    ...item,
    episodes: item.episodes.filter(code => available.has(code)),
  })).filter(item => item.episodes.length)
}
