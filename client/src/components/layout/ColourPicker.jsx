import Star from './Star'
import { COLOURS } from '../../favourites'
import { useFavouriteNames } from '../../favouriteNamesStore'
import '../../scss/Favourites.scss'

// The four coloured stars at the top of the favourites page. The selected one is circled.
const ColourPicker = ({ selected, onSelect }) => {
  const { nameOf } = useFavouriteNames()
  return (
    <div className='colourPicker' role='group' aria-label='Which favourites to show'>
      {COLOURS.map((colour) => (
        <button
          key={colour}
          type='button'
          className={`colourButton ${colour} ${colour === selected ? 'selected' : ''}`}
          aria-pressed={colour === selected}
          aria-label={`${nameOf(colour)} (${colour})`}
          onClick={() => onSelect(colour)}
        >
          <Star />
        </button>
      ))}
    </div>
  )
}

export default ColourPicker
