import type { CSSProperties } from 'react'

/** The books stand in even sets: the same colour, the same height. */
const SET = 4, HEIGHTS = [28, 24, 26], COLORS = ['var(--pink)', 'var(--mint)', 'var(--yellow)', 'var(--blue)', 'var(--orange)', 'var(--purple)']
/** More than this would not fit on a shelf even on a wide card. */
const MOST = 24

/** The inside of the "Books" card: a small cupboard, fuller the more books there are. */
export function Cupboard({ books }: { books: number }) {
  const upper = Math.min(MOST, Math.ceil(books / 2)), lower = Math.min(MOST, books - upper)
  const row = (n: number, from: number) => (
    <span className="upright">
      {Array.from({ length: n }, (_, i) => {
        const set = Math.floor(i / SET) + from
        return <i key={i} style={{ '--cover': COLORS[set % COLORS.length], '--high': HEIGHTS[set % HEIGHTS.length] + 'px' } as CSSProperties} />
      })}
    </span>
  )
  return (
    <span className="shelves" aria-hidden="true">
      <span className="shelf">
        {row(upper, 0)}
        <svg viewBox="0 0 26 32" width="26" height="32">
          <g stroke="#111" strokeWidth="1.5" strokeLinejoin="round">
            <path d="M13 21C5 20 2 14 3 8c6 1 10 6 10 13zM13 21c0-8 4-13 10-13 1 6-2 12-10 13zM13 20C9 14 9 7 13 2c4 5 4 12 0 18z" fill="#3DDC97" />
            <path d="M6 20h14l-2 11H8z" fill="#FF7A45" />
          </g>
        </svg>
      </span>
      <span className="shelf">
        <svg viewBox="0 0 28 32" width="28" height="32">
          <g stroke="#111" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
            <path d="M9 14c-2-3 2-4 0-7M14 14c-2-3 2-4 0-7" fill="none" />
            <path d="M18 20c7-2 7 7-1 6" fill="none" />
            <path d="M4 18h15v6c0 4-2 7-5 7H9c-3 0-5-3-5-7z" fill="#fff" />
          </g>
        </svg>
        {row(lower, 3)}
      </span>
    </span>
  )
}
