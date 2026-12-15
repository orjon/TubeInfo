const dotenv = require('dotenv')

dotenv.config()

module.exports = {
  // TfL no longer needs an app_id; the key alone identifies the app.
  TFL_APP_KEY: process.env.TFL_APP_KEY,
  TFL_BASE_URL: process.env.TFL_BASE_URL || 'https://api.tfl.gov.uk',
  // How long the server keeps a station's arrivals before asking TfL again. At busy times
  // TfL's predictions change every 4 to 12 seconds per train (measured at rush hour), so
  // asking much more often than this gains little. Lower costs more requests.
  ARRIVALS_CACHE_SECONDS: Number(process.env.ARRIVALS_CACHE_SECONDS) || 10,
  // Most calls to TfL in any minute (see lib/tflBudget.js). TfL allows about 500.
  TFL_CALLS_PER_MINUTE: Number(process.env.TFL_CALLS_PER_MINUTE) || 400
}
