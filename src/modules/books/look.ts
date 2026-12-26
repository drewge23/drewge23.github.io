export const COVERS = ['var(--pink)', 'var(--yellow)', 'var(--mint)', 'var(--purple)', 'var(--orange)', 'var(--white)']
/** Same book, same look, wherever it lies or stands. */
export const hash = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7)
