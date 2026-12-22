import { defineConfig } from 'vite'
import { mount } from './server.js'

export default defineConfig({
  server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.data/**', '**/*.sqlite*'] } },
  plugins: [{ name: 'sprintzero-api', configureServer: mount, configurePreviewServer: mount }]
})
