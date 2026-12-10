import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import vike from 'vike/plugin'

export default defineConfig({
  plugins: [
    react(),
    vike()
  ],
  resolve: {
    alias: {
      '@': '/src',
      '@components': '/src/components',
      '@assets': '/src/assets',
      '@hooks': '/src/hooks',
      '@config': '/src/config',
      '@locales': '/src/locales',
      '@seo': '/src/seo'
    }
  },
  // Mirror the Netlify /n8n/* proxy locally so the browser never hits n8n
  // directly (n8n sends no CORS headers → preflight fails).
  server: {
    proxy: {
      '/n8n/': {
        target: 'https://n8n.diegoalejandrojs.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/n8n\/whatsapp/, '/webhook/psr_crm-send-document-whatsapp')
                               .replace(/^\/n8n\/quote/, '/webhook/26423563-21d8-435f-b52a-59f258afa49f')
                               .replace(/^\/n8n\/chat/, '/webhook/psr-webhook-chat')
      }
    }
  },
  ssr: {
    noExternal: ['react-helmet-async']
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
})