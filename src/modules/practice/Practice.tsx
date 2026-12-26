import { lazy } from 'react'
import { Text, Title } from '../../ui/bits'
import { Books } from '../books/Books'
import { Exercises } from '../exercises/Exercises'
import { Slot } from '../../games/Slot'

const Mate = lazy(() => import('../../games/MateGame'))
const Defense = lazy(() => import('../../games/DefenseGame'))

export function Practice() {
  return (
    <>
      <Title id="practice.title" fill="var(--orange)" />
      <Exercises />
      <section className="part" aria-labelledby="mate-h">
        <div>
          <h2 id="mate-h"><Text id="mate.title" /></h2>
          <p><Text id="mate.lead" area /></p>
        </div>
        <Slot><Mate /></Slot>
      </section>
      <section className="part" aria-labelledby="defense-h">
        <div>
          <h2 id="defense-h"><Text id="defense.title" /></h2>
          <p><Text id="defense.lead" area /></p>
        </div>
        <Slot><Defense /></Slot>
      </section>
      <Books />
    </>
  )
}
