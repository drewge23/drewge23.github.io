import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { meFiles } from './tools/me-files.ts'

export default defineConfig(({ mode, command }) => {
  // Optional, in .env.local (never published): a synced folder (e.g. Google Drive) for the private files
  const env = loadEnv(mode, process.cwd(), 'ME_')
  // A second checkout (such as a branch in its own folder) can show the entries of the first one while it is being tried out.
  const home = command === 'serve' && env.ME_HOME ? path.resolve(env.ME_HOME) : undefined
  return { plugins: [react(), meFiles(env.ME_PRIVATE_DIR, home)], ...(home && { publicDir: path.join(home, 'public') }) }
})
