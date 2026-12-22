import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { meFiles } from './tools/me-files'

export default defineConfig(({ mode }) => ({
  // ME_PRIVATE_DIR in .env.local can point to a synced folder (e.g. Google Drive) as a backup
  plugins: [react(), meFiles(loadEnv(mode, process.cwd(), 'ME_').ME_PRIVATE_DIR)],
}))
