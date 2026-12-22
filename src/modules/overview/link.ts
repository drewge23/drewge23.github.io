/** Accepts "t.me/me", "https://…" or an email address. null = not a usable link. */
export function toLink(input: string): string | null {
  const s = input.trim()
  if (/^(mailto:)?[^\s@/:]+@[^\s@/]+\.[^\s@/]+$/i.test(s)) return 'mailto:' + s.replace(/^mailto:/i, '')
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(s) ? s : 'https://' + s)
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.') ? url.href : null
  } catch {
    return null
  }
}
