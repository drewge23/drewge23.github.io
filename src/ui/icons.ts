const S = `stroke="#111" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`
const ICONS = {
  star: (f: string) => `<path d="M17 3l4.2 9 9.8 1.2-7.2 6.8 1.9 9.8L17 25l-8.7 4.8 1.9-9.800L3 13.2 12.8 12z" fill="${f}" ${S}/>`,
  paw: (f: string) =>
    `<g fill="${f}" ${S}><ellipse cx="6.5" cy="16" rx="3.5" ry="4.5"/><ellipse cx="13.5" cy="8" rx="3.7" ry="5"/><ellipse cx="22.5" cy="8" rx="3.7" ry="5"/><ellipse cx="29.5" cy="16" rx="3.5" ry="4.5"/><path d="M18 16c5 0 9.5 6 9.5 10.5 0 3.5-3 5-5.5 4.5-1.5-.3-2.5-.6-4-.6s-2.5.3-4 .6c-2.5.5-5.5-1-5.5-4.500C8.5 22 13 16 18 16z"/></g>`,
}
export const iconSvg = (id: keyof typeof ICONS, fill: string, size: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 36 36">${ICONS[id](fill)}</svg>`
