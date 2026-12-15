import { useSyncExternalStore } from 'react'

// A value kept in the browser's local storage and shared by every component that uses
// it. `parse` turns the saved text (or null) into the value, and must cope with
// anything. If storage is blocked or missing (private window, tests) the value lasts
// until the page is closed.
export function createSavedValue(key, parse) {
  const read = () => {
    try {
      return parse(window.localStorage.getItem(key))
    } catch {
      return parse(null)
    }
  }

  let current = read()
  const listeners = new Set()

  function set(value) {
    current = value
    try {
      window.localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value))
    } catch {
      // not saved
    }
    listeners.forEach((l) => l())
  }

  function subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  const use = () => useSyncExternalStore(subscribe, () => current)
  return { use, set }
}
