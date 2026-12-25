import type { Kind } from './defense.ts'

const line = { stroke: '#111', strokeWidth: 2.2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const BASE = 'M9 31h18l-2-5H11z'
const ART: Record<Kind, string> = {
  pawn: 'M18 7a5 5 0 013 9l3 10H12l3-10a5 5 0 013-9z',
  knight: 'M11 26c0-6 5-7 6-11l-4 3-4 1-2-3 6-8 1-3c3 0 7 2 9 5 4 5 3 11 3 16z',
  bishop: 'M18 4a2 2 0 011 3.500c5 4 6 9 2 12l3 6.500H12l3-6.500c-4-3-3-8 2-12A2 2 0 0118 4zM18 11v5M15.500 13.500h5',
  rook: 'M10 7h4v3h2.500V7h3v3H22V7h4v7l-3 2 1 10H12l1-10-3-2z',
  queen: 'M8 9l5 7 1-10 4 9 4-9 1 10 5-7-4 17H12z',
}
export function PieceArt({ kind, dark }: { kind: Kind; dark?: boolean }) {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <g fill={dark ? '#111' : '#fff'} {...line} stroke={dark ? '#fff' : '#111'} strokeWidth={dark ? 1.2 : 2.2}><path d={ART[kind]} /><path d={BASE} /></g>
    </svg>
  )
}
