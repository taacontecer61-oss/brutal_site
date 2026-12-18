const BLOCKED = new Set(['SCRIPT', 'IFRAME', 'OBJECT', 'EMBED', 'LINK', 'META', 'STYLE', 'FORM', 'BASE'])

/** Segunda passagem no browser: remove nós e atributos perigosos do HTML já sanitizado no servidor. */
export function sanitizePublicHtml(html: string) {
  if (typeof DOMParser === 'undefined') return ''
  const doc = new DOMParser().parseFromString(html || '', 'text/html')
  doc.body.querySelectorAll('*').forEach((node) => {
    if (BLOCKED.has(node.tagName)) {
      node.remove()
      return
    }
    for (const attr of [...node.attributes]) {
      const name = attr.name.toLowerCase()
      const value = attr.value.trim().toLowerCase()
      if (name.startsWith('on') || value.startsWith('javascript:') || value.startsWith('data:text/html')) {
        node.removeAttribute(attr.name)
      }
      if ((name === 'href' || name === 'src') && (value.startsWith('//') || value.includes('\\'))) {
        node.removeAttribute(attr.name)
      }
    }
  })
  return doc.body.innerHTML
}
