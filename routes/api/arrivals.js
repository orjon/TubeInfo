const express = require('express')
const router = express.Router()
const { tflGet } = require('../../tfl')
const moment = require('moment')
const statistics = require('../../statistics/serverStatistics')
const { parseArrivals } = require('../../lib/arrivals')
const { canCallTfl } = require('../../lib/tflBudget')
const { ARRIVALS_CACHE_SECONDS } = require('../../config')

const isFresh = (saved) =>
  saved && moment().diff(saved.arrivalsTimeStamp, 'seconds') < ARRIVALS_CACHE_SECONDS

// Asks TfL for a station's arrivals and saves the answer. A merged station (e.g.
// Paddington) is several TfL stops.
async function fetchArrivals(station, stopIds) {
  const responses = await Promise.all(
    stopIds.map((id) => tflGet(`/stoppoint/${encodeURIComponent(id)}/arrivals`))
  )
  stopIds.forEach(() => statistics.logTflArrivalsRequest())
  const result = { arrivals: parseArrivals(responses.flat()), arrivalsTimeStamp: moment().format() }
  serverState.arrivals[station.id] = result
  return result
}

// Everyone who asks while a TfL request for the station is under way shares that one
// request, so a burst of people never makes several calls for the same station.
function sharedFetch(station, stopIds) {
  const inFlight = serverState.arrivalsInFlight
  if (!inFlight[station.id]) {
    inFlight[station.id] = fetchArrivals(station, stopIds).finally(() => {
      delete inFlight[station.id]
    })
  }
  return inFlight[station.id]
}

//@router GET api/arrivals/:stationId
//@desc   arrivals at a station, soonest first
//@access Public
router.get('/:stationId', async (req, res) => {
  const station = serverState.stations.find((s) => s.id === req.params.stationId)
  if (!station) return res.status(404).json({ error: 'Unknown station' })
  statistics.logAppArrivalsRequest()

  const saved = serverState.arrivals[station.id]
  if (isFresh(saved)) return res.send({ stationId: station.id, ...saved })

  const stopIds = station.ids || [station.id]
  const underWay = Boolean(serverState.arrivalsInFlight[station.id])
  if (!underWay && !canCallTfl(stopIds.length)) {
    // Over the TfL budget: the last answer, however old, is better than none
    if (saved) return res.send({ stationId: station.id, ...saved })
    return res.status(503).json({ error: 'Busy, try again shortly' })
  }

  try {
    const result = await sharedFetch(station, stopIds)
    res.send({ stationId: station.id, ...result })
  } catch (error) {
    console.error(`GET arrivals/${station.id}:`, error.message)
    res.status(502).json({ error: 'Could not get arrivals from TfL' })
  }
})

module.exports = router
