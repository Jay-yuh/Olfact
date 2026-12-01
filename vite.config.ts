import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'olfact-icon.svg'],
      manifest: {
        name: 'Olfact — Scent Journal',
        short_name: 'Olfact',
        description: 'Personal local-first fragrance testing and journaling',
        theme_color: '#090708',
        background_color: '#090708',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          {
            src: 'olfact-icon.svg',
            sizes: '192x192 512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}']
      }
    })
  ]
})
