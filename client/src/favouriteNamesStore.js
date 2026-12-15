import { defaultName, parseNames, renameColour } from './favourites'
import { createSavedValue } from './savedValue'

// The names given to each colour of favourites, e.g. { green: 'Work' }. A colour with
// no name is called "Favourite 1", "Favourite 2" and so on.
const names = createSavedValue('offyoupop.favourites.names.v1', parseNames)

// Replaces all the names (used by the tests to start from a known state)
export const setFavouriteNames = names.set

export function useFavouriteNames() {
  const saved = names.use()
  return {
    nameOf: (colour) => saved[colour] ?? defaultName(colour),
    rename: (colour, name) => names.set(renameColour(saved, colour, name))
  }
}
