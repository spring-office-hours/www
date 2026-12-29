import { scheduleCalendar } from '../lib/calendar'
import { fetchSchedule } from '../utils/schedule'

export default defineEventHandler(async (event) => {
  const { show } = getQuery(event)
  const schedule = await fetchSchedule()
  const items = show === undefined ? schedule : schedule.filter(item => (item.episodeCode || item.id) === show)
  if (show !== undefined) {
    if (!items.some(item => item.date.includes('T'))) {
      throw createError({ statusCode: 404, message: 'Scheduled show not found' })
    }
    setResponseHeader(event, 'Content-Disposition', 'attachment; filename="spring-office-hours.ics"')
  }
  setResponseHeader(event, 'Content-Type', 'text/calendar; charset=utf-8')
  return scheduleCalendar(items, Date.now())
})
