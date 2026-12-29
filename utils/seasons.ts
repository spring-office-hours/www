import type { ScheduleItem } from '../server/utils/schedule'

export function seasonFromCode(code: string) {
  const match = /^S(\d+)(?:E\d+)?$/i.exec(code)
  return match ? Number(match[1]) : undefined
}

export function archiveSeasons(episodes: { season: number }[], shows: Pick<ScheduleItem, 'episodeCode'>[]) {
  const numbers = episodes.map(ep => ep.season)
  for (const show of shows) {
    const season = seasonFromCode(show.episodeCode)
    if (season) numbers.push(season)
  }
  return [...new Set(numbers.filter(n => Number.isInteger(n) && n > 0))].sort((a, b) => b - a)
}

export function seasonIntro(season: number) {
  const introductions: Record<number, string> = {
    6: 'What are you building in 2027? Dan and DaShaun kick off the year with goals, predictions and your questions about Spring and Java.',
    5: 'Explore Spring Boot 4 with the people who built it, follow the latest JDK releases and see how Spring AI agents work in practice.',
    4: 'From local AI models to multi-factor authentication, revisit a year of building, testing and securing Spring applications.',
    3: 'Get to know Spring AI, explore the Spring ecosystem with its maintainers and see how developers put these tools to work.',
    2: 'Start with Spring Boot 3.1 and follow Dan and DaShaun into virtual threads, HTTP interfaces and the release of Spring Boot 3.2.',
  }
  return introductions[season] ?? 'Join Dan Vega and DaShaun Carter for conversations about Spring, Java and the people who build with them.'
}
