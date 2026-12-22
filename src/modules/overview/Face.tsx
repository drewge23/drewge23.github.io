import { useEffect, useRef } from 'react'

const INK = '#111'
const HAIR = ['#FF5FA2', '#4D6BFE', '#111111', '#FF7A45']
const SKIN = ['#FFD23F', '#FFFFFF', '#3DDC97', '#FFB08A']
const GROUND = ['#4D6BFE', '#3DDC97', '#FF7A45', '#B38CFF', '#FF5FA2']

/** A cut-paper portrait. Each seed is another combination; the eyes follow the pointer. */
export function Face({ seed }: { seed: number }) {
  const ref = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const svg = ref.current
      if (!svg) return
      const r = svg.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height * 0.45)
      const d = Math.hypot(dx, dy) || 1
      const reach = Math.min(9, d / 18)
      svg.style.setProperty('--ex', (dx / d) * reach + 'px')
      svg.style.setProperty('--ey', (dy / d) * reach + 'px')
    }
    addEventListener('pointermove', move)
    return () => removeEventListener('pointermove', move)
  }, [])

  const ground = GROUND[seed % GROUND.length]
  const hair = HAIR[(seed * 3) % HAIR.length] === ground ? '#111111' : HAIR[(seed * 3) % HAIR.length]
  const skin = SKIN[seed % SKIN.length] === ground ? '#FFFFFF' : SKIN[seed % SKIN.length]
  const line = { stroke: INK, strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const

  return (
    <svg ref={ref} className="face" viewBox="0 0 400 440" aria-hidden="true" preserveAspectRatio="xMidYMax slice">
      <defs>
        <pattern id="face-dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="3" fill={INK} /></pattern>
        <pattern id="face-stripes" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M0 6h26" stroke={INK} strokeWidth="10" /></pattern>
      </defs>
      <rect width="400" height="440" fill={ground} />
      <rect x="0" y="0" width="132" height="110" fill="url(#face-dots)" />
      <circle cx="342" cy="82" r="88" fill="#FFF1DC" {...line} />

      {/* back hair */}
      {seed % 3 === 0 && <path d="M92 210c0-90 48-140 110-140s110 50 110 140v150H92z" fill={hair} {...line} />}
      {seed % 3 === 1 && (
        <g fill={hair} {...line}>
          {[[104, 176], [96, 232], [122, 118], [172, 80], [232, 80], [282, 118], [300, 176], [308, 232]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="42" />)}
        </g>
      )}
      {seed % 3 === 2 && <path d="M100 236L70 150l52 14-14-74 60 34 34-72 34 72 60-34-14 74 52-14-30 86z" fill={hair} {...line} />}

      {/* shoulders, neck */}
      <path d="M36 440c0-62 54-92 166-92s166 30 166 92z" fill="#FFF1DC" {...line} />
      <path d="M36 440c0-62 54-92 166-92s166 30 166 92z" fill="url(#face-stripes)" {...line} />
      <path d="M168 300h68v56c0 22-68 22-68 0z" fill={skin} {...line} />

      {/* head */}
      <path d="M122 178c0-56 34-84 80-84s80 28 80 84v44c0 58-36 100-80 100s-80-42-80-100z" fill={skin} {...line} />
      {/* fringe */}
      {seed % 3 === 0 && <path d="M120 186c4-68 38-94 82-94s78 26 82 94c-30-6-46-22-56-46-20 30-62 46-108 46z" fill={hair} {...line} />}
      {seed % 3 === 1 && <path d="M122 172c6-52 36-80 80-80s74 28 80 80c-20 4-34-6-40-20-10 16-28 18-40 4-12 14-30 12-40-4-6 14-20 24-40 20z" fill={hair} {...line} />}
      {seed % 3 === 2 && <path d="M122 168c4-48 34-76 80-76s76 28 80 76l-26-24-14 26-20-28-20 28-20-28-20 28-14-26z" fill={hair} {...line} />}

      {/* cheeks, eyes */}
      <circle cx="144" cy="252" r="13" fill="#FF5FA2" />
      <circle cx="260" cy="252" r="13" fill="#FF5FA2" />
      <g fill="#fff" {...line}>
        <circle cx="168" cy="212" r="23" />
        {seed % 2 ? <rect x="213" y="189" width="46" height="46" /> : <circle cx="236" cy="212" r="23" />}
      </g>
      <g className="pupils" fill={INK}>
        <circle cx="168" cy="212" r="10" />
        <circle cx="236" cy="212" r="10" />
      </g>
      {seed % 2 === 1 && <path d="M191 212h22" {...line} fill="none" />}
      <path d="M204 222l-14 34h20" fill="none" {...line} />

      {/* mouth */}
      {(seed + 1) % 3 === 0 && <path d="M170 274h64c0 38-64 38-64 0z" fill="#fff" {...line} />}
      {(seed + 1) % 3 === 1 && <path d="M168 282c14 16 54 20 70-6" fill="none" {...line} />}
      {(seed + 1) % 3 === 2 && <path d="M172 284q8-12 16 0t16 0 16 0 16 0" fill="none" {...line} />}

      {/* odd earrings */}
      <path d="M112 250l16 32H96z" fill="#3DDC97" {...line} />
      <circle cx="294" cy="268" r="15" fill="#FF7A45" {...line} />
    </svg>
  )
}
