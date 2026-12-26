import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react'

const subs = new Set<() => void>()
const notify = () => subs.forEach((f) => f())
window.addEventListener('popstate', notify)

export function go(path: string) {
  if (path !== location.pathname + location.hash) history.pushState(null, '', path)
  window.scrollTo(0, 0)
  notify()
}

export const usePath = () =>
  useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => location.pathname.replace(/\/+$/, '') || '/',
  )

/** What follows # in the address, for tabs that show one part of themselves at a time. */
export const useHash = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => location.hash.slice(1))

export function Link({ to, onClick, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    go(to)
  }
  return <a href={to} onClick={click} {...rest} />
}
