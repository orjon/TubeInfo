import { arrivalsShown } from './globalSettings'

export function findLine(statuses, lineId) {
  return statuses.find((line) => line.id === lineId)
}

export function findLineName(statuses, lineId) {
  return findLine(statuses, lineId)?.name ?? lineId
}

const pad = (n) => String(n).padStart(2, '0')

export function formatTime(timeStamp) {
  const d = new Date(timeStamp)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

// "<1m", "1m", "5m", "overdue". Whole minutes left, rounded down.
export function formatDueIn(expectedTime, now = Date.now()) {
  const secs = (new Date(expectedTime).getTime() - now) / 1000
  if (secs < 0) return 'overdue'
  const mins = Math.floor(secs / 60)
  return mins === 0 ? '<1m' : `${mins}m`
}

// The expected time on a 24-hour London clock, "09:12". The seconds are dropped, not
// rounded, so 09:12:48 is 09:12.
const clockFormat = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Europe/London'
})
export const formatArrivalTime = (expectedTime) => clockFormat.format(new Date(expectedTime))

const directionOrder = [
  'Northbound',
  'Eastbound',
  'Southbound',
  'Westbound',
  'Inner Rail',
  'Outer Rail',
  'Outbound',
  'Inbound'
]

// One line's arrivals at a station, split into a group for each direction and
// platform (a merged station such as Paddington has the same line on two
// platforms). Each group keeps at most `limit` arrivals, soonest first.
export function groupArrivals(arrivals, lineId, limit = arrivalsShown) {
  const groups = []
  for (const arrival of arrivals.filter((a) => a.lineId === lineId)) {
    let group = groups.find(
      (g) => g.direction === arrival.direction && g.platform === arrival.platform
    )
    if (!group) {
      group = { direction: arrival.direction, platform: arrival.platform, arrivals: [] }
      groups.push(group)
    }
    group.arrivals.push(arrival)
  }
  const rank = (d) => (directionOrder.includes(d) ? directionOrder.indexOf(d) : 99)
  return groups
    .sort(
      (a, b) =>
        rank(a.direction) - rank(b.direction) ||
        a.platform.localeCompare(b.platform, undefined, { numeric: true })
    )
    .map((g) => ({ ...g, arrivals: g.arrivals.slice(0, limit) }))
}
