import { useEffect, useState, type MouseEvent } from 'react'
import { useContent } from '../core/content'
import { go, usePath } from '../core/router'
import { useOwner } from './entries'

/** For links with href="/#booking": goes there without loading the page anew. */
export function toBooking(e: MouseEvent) {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return
  e.preventDefault()
  if (location.pathname !== '/') go('/')
  requestAnimationFrame(() => document.getElementById('booking')?.scrollIntoView())
}

/** Always at hand for visitors, on every tab; steps aside once the booking frame is on the screen. */
export function BookLink() {
  const { booking, text } = useContent()
  const owner = useOwner()
  const path = usePath()
  const [there, setThere] = useState(false)
  const show = !!booking && !owner
  useEffect(() => {
    setThere(false)
    const place = show && document.getElementById('booking')
    if (!place) return
    const watch = new IntersectionObserver(([e]) => setThere(e.isIntersecting), { rootMargin: '0px 0px -120px' })
    watch.observe(place)
    return () => watch.disconnect()
  }, [show, path])
  if (!show || there) return null
  return (
    <a className="btn book-link" href="/#booking" onClick={toBooking}>{text('booking.title').replace(/[[\]]/g, '')}</a>
  )
}
