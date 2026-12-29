import { fetchSchedule } from '~/server/utils/schedule'
import { readLibrary } from '~/server/utils/library'

export default defineEventHandler(async (event) => {
  const schedule = await fetchSchedule(getQuery(event).includeReplay === '1')
  const guests = schedule.some(item => item.guests) ? (await readLibrary()).guests : []
  return {
    schedule: schedule.map(show => ({
      ...show,
      profiles: guests
        .filter(guest => show.guests.split(',').some(name => name.trim() === guest.name))
        .map(({ name, slug, github, avatar }) => ({ name, slug, github, avatar })),
    })),
  }
})
