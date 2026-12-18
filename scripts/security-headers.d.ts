export const PUBLIC_CSP: string
export const ADMIN_CSP: string
export function securityHeadersPlugin(csp: string): {
  name: string
  apply: 'build'
  transformIndexHtml: (html: string) => string
}
