import { COLOURS } from './favourites'
import { createSavedValue } from './savedValue'

// The colour of favourites last looked at on the favourites page, kept so the page opens
// on the same one next time. Same naming as the favourites' own key.
const selected = createSavedValue('offyoupop.favourites.colour.v1', (saved) =>
  COLOURS.includes(saved) ? saved : COLOURS[0]
)

// Sets the colour directly (used by the tests to start from a known state)
export const setSelectedColour = selected.set

export const useSelectedColour = () => [selected.use(), selected.set]
