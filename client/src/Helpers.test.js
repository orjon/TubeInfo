import { describe, it, expect } from 'vitest'
import {
  findLine,
  findLineName,
  formatArrivalTime,
  formatDueIn,
  formatTime,
  groupArrivals
} from './Helpers'

describe('formatDueIn', () => {
  const now = new Date('2026-01-01T10:00:00Z').getTime()
  const at = (seconds) => new Date(now + seconds * 1000).toISOString()

  it.each([
    [-30, 'overdue'],
    [-1, 'overdue'],
    [0, '<1m'],
    [59, '<1m'],
    [60, '1m'],
    [119, '1m'],
    [120, '2m'],
    [600, '10m']
  ])('%i seconds from now is "%s"', (seconds, expected) => {
    expect(formatDueIn(at(seconds), now)).toBe(expected)
  })
})

describe('formatArrivalTime', () => {
  it.each([
    ['2026-01-15T09:12:00Z', '09:12'], // winter: London is UTC
    ['2026-01-15T09:12:48Z', '09:12'], // seconds dropped, not rounded up
    ['2026-01-15T09:12:59.9Z', '09:12'],
    ['2026-01-15T00:05:00Z', '00:05'], // midnight is 00, not 24
    ['2026-01-15T23:59:30Z', '23:59'],
    ['2026-07-15T08:12:00Z', '09:12'] // summer: London is an hour ahead
  ])('%s is %s', (time, expected) => {
    expect(formatArrivalTime(time)).toBe(expected)
  })
})

describe('findLine and findLineName', () => {
  const statuses = [
    { id: 'victoria', name: 'Victoria' },
    { id: 'hammersmith-city', name: 'Hammersmith & City' }
  ]

  it('finds a line by id', () => {
    expect(findLine(statuses, 'victoria')).toEqual(statuses[0])
  })

  it('returns undefined for an unknown line', () => {
    expect(findLine(statuses, 'nope')).toBeUndefined()
  })

  it('gives the line name, or the id when the line is not known yet', () => {
    expect(findLineName(statuses, 'hammersmith-city')).toBe('Hammersmith & City')
    expect(findLineName(statuses, 'elizabeth')).toBe('elizabeth')
  })
})

describe('formatTime', () => {
  it('formats as HH:mm:ss in local time, with leading zeros', () => {
    expect(formatTime(new Date(2026, 10, 12, 9, 5, 3).toISOString())).toBe('09:05:03')
  })
})

describe('groupArrivals', () => {
  const arrival = (lineId, direction, platform, minutes) => ({
    lineId, direction, platform, towards: 'x', expected: `2026-01-01T10:0${minutes}:00Z`
  })

  it('keeps only the one line', () => {
    const groups = groupArrivals([arrival('circle', 'Eastbound', '1', 1), arrival('district', 'Eastbound', '1', 2)], 'circle')
    expect(groups.flatMap((g) => g.arrivals).map((a) => a.lineId)).toEqual(['circle'])
  })

  it('orders directions North, East, South, West, Inner, Outer', () => {
    const groups = groupArrivals(
      ['Westbound', 'Southbound', 'Northbound', 'Eastbound'].map((d, i) => arrival('x', d, '1', i)),
      'x'
    )
    expect(groups.map((g) => g.direction)).toEqual(['Northbound', 'Eastbound', 'Southbound', 'Westbound'])
  })

  it('splits one direction into a group for each platform, in platform order', () => {
    const groups = groupArrivals(
      [arrival('circle', 'Eastbound', '15', 1), arrival('circle', 'Eastbound', '2', 2), arrival('circle', 'Eastbound', '15', 3)],
      'circle'
    )
    expect(groups.map((g) => [g.platform, g.arrivals.length])).toEqual([['2', 1], ['15', 2]])
  })

  it('keeps the first eight of each group, soonest first', () => {
    const many = Array.from({ length: 12 }, (_, i) => arrival('x', 'Northbound', '1', i))
    const shown = groupArrivals(many, 'x')[0].arrivals
    expect(shown).toHaveLength(8)
    expect(shown.map((a) => a.expected)).toEqual(many.slice(0, 8).map((a) => a.expected))
  })

  it('shows all of them when there are fewer than eight', () => {
    const few = Array.from({ length: 3 }, (_, i) => arrival('x', 'Northbound', '1', i))
    expect(groupArrivals(few, 'x')[0].arrivals).toHaveLength(3)
  })

  it('takes a different limit when asked', () => {
    const many = Array.from({ length: 9 }, (_, i) => arrival('x', 'Northbound', '1', i))
    expect(groupArrivals(many, 'x', 4)[0].arrivals).toHaveLength(4)
  })

  it('puts Elizabeth line Outbound and Inbound groups after the compass directions', () => {
    const groups = groupArrivals(
      [arrival('e', 'Inbound', 'A', 1), arrival('e', 'Outbound', 'B', 2), arrival('e', 'Eastbound', '1', 3)],
      'e'
    )
    expect(groups.map((g) => g.direction)).toEqual(['Eastbound', 'Outbound', 'Inbound'])
  })

  it('keeps arrivals with no direction, in a group of their own at the end', () => {
    const groups = groupArrivals([arrival('x', '', 'B', 1), arrival('x', 'Northbound', '1', 2)], 'x')
    expect(groups.map((g) => g.direction)).toEqual(['Northbound', ''])
  })
})
