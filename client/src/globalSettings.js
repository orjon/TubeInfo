// How often the app asks the server, in seconds. Asking the server costs nothing at TfL:
// the server keeps arrivals for ARRIVALS_CACHE_SECONDS (10, in config.js) and shares
// them, so asking often here only means the phone picks up a new answer sooner. On
// screen the times are at most this plus that old.
export const maxStatusesAge = 30
export const maxArrivalsAge = 5

// most trains listed for one direction (and platform) of a line at a station
export const arrivalsShown = 8
