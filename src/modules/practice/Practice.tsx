import { Title } from '../../ui/bits'
import { Books } from '../books/Books'
import { Exercises } from '../exercises/Exercises'

export function Practice() {
  return (
    <>
      <Title id="practice.title" fill="var(--orange)" />
      <Exercises />
      <Books />
    </>
  )
}
