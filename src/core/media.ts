import { useSyncExternalStore } from 'react'

/** Follows a media query. Pass the same object every time. */
export const useMedia = (m: MediaQueryList) =>
  useSyncExternalStore((f) => (m.addEventListener('change', f), () => m.removeEventListener('change', f)), () => m.matches)
