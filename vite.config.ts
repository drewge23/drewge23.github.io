import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { meFiles } from './tools/me-files.ts'

export default defineConfig(({ mode }) => {
  // Both optional, both in .env.local (never published):
  // ME_PRIVATE_DIR    a synced folder (e.g. Google Drive) for the private file
  // ME_CALENDAR_URL   the calendar's secret iCal address, to see busy times locally
  const env = loadEnv(mode, process.cwd(), 'ME_')
  return { plugins: [react(), meFiles(env.ME_PRIVATE_DIR, env.ME_CALENDAR_URL)] }
})
