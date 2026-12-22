declare module 'virtual:content' {
  const content: Partial<import('./core/content').Content> | null
  export default content
}
