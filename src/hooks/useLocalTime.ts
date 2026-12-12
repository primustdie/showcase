import { useEffect, useState } from 'react'

// Live "HH:MM" clock for a timezone. Ticks once per minute, aligned to the minute.
export function useLocalTime(timeZone: string) {
  const format = () =>
    new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' }).format(new Date())

  const [time, setTime] = useState(format)

  useEffect(() => {
    let interval: number | undefined
    const timeout = window.setTimeout(() => {
      setTime(format())
      interval = window.setInterval(() => setTime(format()), 60_000)
    }, 60_000 - (Date.now() % 60_000))
    return () => {
      window.clearTimeout(timeout)
      window.clearInterval(interval)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeZone])

  return time
}
