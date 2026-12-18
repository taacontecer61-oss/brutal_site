import { defineConfig, type Plugin, type ProxyOptions } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { injectSeo, seoForPath } from './scripts/seo-html.mjs'
import { PUBLIC_CSP, securityHeadersPlugin } from './scripts/security-headers.mjs'

const rootDir = path.dirname(fileURLToPath(import.meta.url))
const REMOTE_API = 'https://api.kwanzanews.com'

function apiTargetFor(_mode: string) {
  return REMOTE_API
}

/** Em HTTP local, remove Secure/Domain dos cookies da API HTTPS para a sessão funcionar via proxy. */
function apiProxy(target: string): ProxyOptions {
  return {
    target,
    changeOrigin: true,
    secure: true,
    configure(proxy) {
      proxy.on('proxyRes', (proxyRes) => {
        const raw = proxyRes.headers['set-cookie']
        if (!raw) return
        const cookies = Array.isArray(raw) ? raw : [raw]
        proxyRes.headers['set-cookie'] = cookies.map((cookie) =>
          cookie
            .replace(/;\s*Secure/gi, '')
            .replace(/;\s*Domain=[^;]*/gi, '')
            .replace(/;\s*SameSite=None/gi, '; SameSite=Lax'),
        )
      })
    },
  }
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
    plugins: [react(), seoHtml(apiTarget), securityHeadersPlugin(PUBLIC_CSP)],
    resolve: {
      alias: {
        '@': path.resolve(rootDir, './src'),
      },
    },
    server: {
      host: true,
      proxy: {
        '/api': apiProxy(apiTarget),
        '/media': apiProxy(apiTarget),
        '/sitemap.xml': apiProxy(apiTarget),
      },
    },
    preview: {
      host: true,
      proxy: {
        '/api': apiProxy(apiTarget),
        '/media': apiProxy(apiTarget),
        '/sitemap.xml': apiProxy(apiTarget),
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
