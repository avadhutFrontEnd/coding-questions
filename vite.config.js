import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import practice from './vite-plugin-practice.js'

// https://vite.dev/config/
export default defineConfig({
  // practice(): dev-only file writer behind the hub's "Add" buttons.
  // Pass { openInEditor: false } to stop it opening new files in VS Code.
  plugins: [react(), practice()],
  build: {
    rollupOptions: {
      // two pages: the hub, and the isolated page each preview iframe loads
      input: { main: 'index.html', preview: 'preview.html' },
    },
  },
})
