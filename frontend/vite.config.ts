/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // La joueuse choisit quand mettre à jour : une page rechargée toute seule lui ferait perdre sa série.
      registerType: 'prompt',
      manifest: {
        name: 'De fil en mots',
        short_name: 'De fil en mots',
        description: 'Prépare le DALF C1 en tenant ton atelier de couture.',
        lang: 'fr',
        id: '/',
        start_url: '/',
        // Android cache toutes ses barres. Un iPhone ne connaît pas ce mode, et retombe sur « standalone ».
        display: 'fullscreen',
        theme_color: '#5c3d30',
        background_color: '#6a9548',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Dès la première visite, la page passe par le service worker : elle marche hors ligne sans la rouvrir.
        clientsClaim: true,
        // Les enregistrements de la radio pèsent 38 Mo : ils restent en ligne.
        globPatterns: ['**/*.{js,css,html,png,svg,woff2}'],
        // Ces adresses ne sont pas des pages du jeu.
        navigateFallbackDenylist: [/^\/api\//, /^\/recordings\//, /^\/dictionary\//],
        // Le dictionnaire pèse 14 Mo : l'appareil ne garde que les morceaux déjà consultés.
        runtimeCaching: [
          {
            urlPattern: /\/dictionary\//,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'dictionary' },
          },
        ],
      },
    }),
  ],
  server: {
    proxy: {
      '/api': {
        target: 'http://nginx',
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test-setup.ts',
  },
})