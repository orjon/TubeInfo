import { useRef, useState } from 'react'
import Pencil from './Pencil'
import { NAME_MAX_LENGTH } from '../../favourites'
import { useFavouriteNames } from '../../favouriteNamesStore'

// The name of the favourites being shown, e.g. "Favourite 1", with a pencil at the far
// right to rename them. Enter or leaving the box saves; Escape puts the old name back.
const FavouritesName = ({ colour }) => {
  const { nameOf, rename } = useFavouriteNames()
  const [draft, setDraft] = useState(null) // null when not editing
  // Set once the edit is saved or cancelled. Some browsers send a blur when the box goes
  // away, which must not save it again (after Escape, that would keep the cancelled name).
  const finished = useRef(false)
  const name = nameOf(colour)

  const startEditing = () => {
    finished.current = false
    setDraft(name)
  }
  const finish = (save) => {
    if (finished.current) return
    finished.current = true
    if (save) rename(colour, draft)
    setDraft(null)
  }
  const onKeyDown = (event) => {
    if (event.key === 'Enter') finish(true)
    if (event.key === 'Escape') finish(false)
  }

  return (
    <div className='row favouritesName'>
      {draft === null ? (
        <>
          <h1>{name}</h1>
          <button
            type='button'
            className='editName'
            aria-label={`Rename ${name}`}
            onClick={startEditing}
          >
            <Pencil />
          </button>
        </>
      ) : (
        <input
          className='nameInput'
          aria-label={`New name for ${name}`}
          value={draft}
          maxLength={NAME_MAX_LENGTH}
          autoFocus
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => finish(true)}
        />
      )}
    </div>
  )
}

export default FavouritesName
