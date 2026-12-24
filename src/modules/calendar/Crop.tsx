import { useLayoutEffect, useRef, useState } from 'react'

export type Area = { x: number; y: number; w: number; h: number }

/**
 * Shows one part of a page from another site, scaled to the width of its place.
 * Nothing inside such a page can be changed from here; it can only be laid out at a fixed size and cropped.
 */
export function Crop({ src, title, width, height, show, inert, behind, waiting, children }: {
  src: string
  title: string
  /** Size the page is laid out at. */
  width: number
  height: number
  show: Area
  /** Only to look at. */
  inert?: boolean
  /** Seen through the empty parts of the page. */
  behind?: React.ReactNode
  /** Covers the place until the page has loaded. */
  waiting?: React.ReactNode
  children?: (scale: number) => React.ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  const [ready, setReady] = useState(false)
  useLayoutEffect(() => {
    setScale(ref.current!.clientWidth / show.w) // right away, so that the page has its full height from the start
    const watch = new ResizeObserver(([box]) => setScale(box.contentRect.width / show.w))
    watch.observe(ref.current!)
    return () => watch.disconnect()
  }, [show.w])
  return (
    // The browser scrolls here by itself when a field inside gets the focus; the view is ours to move.
    // (`overflow: clip` would prevent that, but then clicks may not reach the frame.)
    <div ref={ref} className="crop" style={{ height: show.h * scale }} onScroll={(e) => e.currentTarget.scrollTo(0, 0)}>
      {behind}
      {scale > 0 && (
        <iframe
          src={src} title={title} loading="lazy" onLoad={() => setReady(true)} tabIndex={inert ? -1 : undefined} aria-hidden={inert}
          style={{ width, height, left: -show.x * scale, top: -show.y * scale, transform: scale === 1 ? undefined : `scale(${scale})`, pointerEvents: inert ? 'none' : undefined }}
        />
      )}
      {children?.(scale)}
      {waiting && !ready && <div className="waiting" role="status">{waiting}</div>}
    </div>
  )
}

/** Width of an element, for choosing a layout before drawing it. */
export function useWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    setWidth(ref.current!.clientWidth)
    const watch = new ResizeObserver(([box]) => setWidth(box.contentRect.width))
    watch.observe(ref.current!)
    return () => watch.disconnect()
  }, [])
  return [ref, width] as const
}
