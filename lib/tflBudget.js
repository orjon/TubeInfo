// Counts calls to TfL over the last minute, so the server can stay under TfL's limit
// (about 500 a minute, as read on the TfL API portal). The budget is below that to
// leave room for other calls and a margin. When it is used up, arrivals are served
// from the last answer instead of asking TfL (see routes/api/arrivals.js), so a busy
// server shows slightly older times rather than being blocked by TfL.
const { TFL_CALLS_PER_MINUTE } = require('../config')

const WINDOW_MS = 60 * 1000

// The calls are kept in serverState (see app.js), so resetState() clears them too
const calls = () => global.serverState.tflCalls

function forget(now) {
  const list = calls()
  while (list.length > 0 && list[0] <= now - WINDOW_MS) list.shift()
}

function recordTflCall(now = Date.now()) {
  calls().push(now)
}

function tflCallsLastMinute(now = Date.now()) {
  forget(now)
  return calls().length
}

// Whether `count` more calls fit in the budget now
const canCallTfl = (count = 1, now = Date.now()) =>
  tflCallsLastMinute(now) + count <= TFL_CALLS_PER_MINUTE

module.exports = { recordTflCall, tflCallsLastMinute, canCallTfl }
