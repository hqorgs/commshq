import { config } from '@stacksjs/config'

/** An address on this site as the outside world reaches it: what goes in an email, and what a provider signs. */
export function publicUrl(path = ''): string {
  const base = String(config.app.url || '').trim().replace(/\/+$/, '')
  return `${/^https?:\/\//i.test(base) ? base : `https://${base}`}${path}`
}
