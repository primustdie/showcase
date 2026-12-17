import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { content } from './scripts/content-plugin.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), content()],
})
