import { useState, useEffect } from 'react'
import { formatArrivalTime, formatDueIn } from '../../Helpers'
import '../../scss/ArrivalDueIn.scss'

// "4m 09:12": minutes left (counting down every second), then the expected time
const ArrivalDueIn = ({ expectedArrival }) => {
  const [dueIn, setDueIn] = useState(() => formatDueIn(expectedArrival))

  useEffect(() => {
    setDueIn(formatDueIn(expectedArrival))
    const timer = setInterval(() => setDueIn(formatDueIn(expectedArrival)), 1000)
    return () => clearInterval(timer)
  }, [expectedArrival])

  return (
    <div className='end arrivalDue'>
      {dueIn} {formatArrivalTime(expectedArrival)}
    </div>
  )
}

export default ArrivalDueIn
