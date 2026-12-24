import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { meFiles } from './tools/me-files.ts'

export default defineConfig(({ mode }) => {
  // Optional, in .env.local (never published): a synced folder (e.g. Google Drive) for the private files
  const env = loadEnv(mode, process.cwd(), 'ME_')
  return { plugins: [react(), meFiles(env.ME_PRIVATE_DIR)] }
})
