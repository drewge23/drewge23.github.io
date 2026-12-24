export const COLORS = ['#FF5FA2', '#FFD23F', '#3DDC97', '#4D6BFE', '#B38CFF', '#FF7A45']
export const calm = matchMedia('(prefers-reduced-motion: reduce)')

/** Throws the to-do app's confetti sticks from a point. */
export function burst(x: number, y: number, count = 7, reach = 60) {
  if (calm.matches) return
  for (let i = 0; i < count; i++) {
    const el = document.createElement('i')
    el.className = 'stick'
    el.style.left = x + 'px'
    el.style.top = y + 'px'
    el.style.background = COLORS[i % COLORS.length]
    document.body.append(el)
    const a = (i / count) * Math.PI * 2 + Math.random()
    const d = reach * (0.6 + Math.random() * 0.8)
    const spin = Math.random() * 360
    el.animate(
      [
        { transform: `translate(-50%,-50%) rotate(${spin}deg) scale(.4)`, opacity: 1 },
        {
          transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) rotate(${spin + 200}deg)`,
          opacity: 1,
          offset: 0.7,
        },
        {
          transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 26}px)) rotate(${spin + 260}deg)`,
          opacity: 0,
        },
      ],
      { duration: 520 + Math.random() * 260, easing: 'cubic-bezier(.2,.8,.3,1)' },
    ).onfinish = () => el.remove()
  }
}
