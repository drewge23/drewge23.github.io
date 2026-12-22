/** localStorage that never throws (private windows, blocked storage, bad JSON). */
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem('me.' + key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

/** false = the browser refused (storage blocked or full). */
export function save(key: string, value: unknown): boolean {
  try {
    localStorage.setItem('me.' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
