import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { injectSeo, seoForPath } from './scripts/seo-html.mjs'

const rootDir = path.dirname(fileURLToPath(import.meta.url))

function apiTargetFor(mode: string) {
  return mode === 'development' ? 'http://127.0.0.1:3001' : 'https://api.kwanzanews.com'
}

function seoHtml(apiTarget: string): Plugin {
  return {
    name: 'kwanza-seo-html',
    apply: 'serve',
    transformIndexHtml: {
      order: 'pre',
      async handler(html, ctx) {
        const url = ctx.originalUrl || '/'
        if (url.startsWith('/api') || url.startsWith('/src') || url.startsWith('/@')) return html
        try {
          const seo = await seoForPath(url, apiTarget)
          return injectSeo(html, seo)
        } catch {
          return html
        }
      },
    },
  }
}

export default defineConfig(({ mode }) => {
  const apiTarget = apiTargetFor(mode)

  return {
    plugins: [react(), seoHtml(apiTarget)],
    resolve: {
      alias: {
        '@': path.resolve(rootDir, './src'),
      },
    },
    server: {
      host: true,
      proxy: {
        '/api': { target: apiTarget, changeOrigin: true },
        '/media': { target: apiTarget, changeOrigin: true },
        '/sitemap.xml': { target: apiTarget, changeOrigin: true },
      },
    },
    preview: {
      host: true,
      proxy: {
        '/api': { target: apiTarget, changeOrigin: true },
        '/media': { target: apiTarget, changeOrigin: true },
        '/sitemap.xml': { target: apiTarget, changeOrigin: true },
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('react-helmet-async')) return 'helmet'
              if (
                id.includes('react-router') ||
                id.includes('react-dom') ||
                id.includes('/react/')
              ) {
                return 'vendor'
              }
            }
          },
        },
      },
    },
  }
})
