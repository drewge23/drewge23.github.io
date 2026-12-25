import { useSyncExternalStore } from 'react'

/** Follows a media query. Pass the same object every time. */
export const useMedia = (m: MediaQueryList) =>
  useSyncExternalStore((f) => (m.addEventListener('change', f), () => m.removeEventListener('change', f)), () => m.matches)

/** Phones, and narrow windows that look like one. */
export const TOUCH = matchMedia('(hover: none), (max-width: 599px)')
