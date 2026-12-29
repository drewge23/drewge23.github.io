import type { Point } from '../../content/site'

/** Skills with something to try. Found by id, so they can be renamed; the name helps if one is deleted and added again. */
const SKILLS = {
  development: ['sample-frontend', /develop/i],
  badminton: ['sample-badminton', /badminton/i],
  chess: ['sample-chess', /chess/i],
  math: ['d1bdd298-0f6b-40f3-8b8a-6a43cdf04a96', /math/i],
  languages: ['languages', /language/i],
} as const
export const isSkill = (p: Point, skill: keyof typeof SKILLS) => p.id === SKILLS[skill][0] || SKILLS[skill][1].test(p.name.en)
