import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { prerender } from './vite-plugins/prerender'

export default defineConfig({
  plugins: [react(), prerender()],
})
