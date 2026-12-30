/**
 * The HQ email layout, provided directly by @stacksjs/defaults since stacks
 * 0.76.27.
 *
 * CommsHQ keeps no app-local copy of EmailLayout.stx, so framework fixes land
 * on every transactional and newsletter email without a re-sync. These tests
 * pin that the framework layout is the one in use and that a real render
 * carries the HQ lockup, the 30px bullet indent, the dark mode chip and the
 * site-root PNG mark.
 */
import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { template } from '@stacksjs/email'

const ROOT = join(import.meta.dir, '../..')
const read = (path: string): string => readFileSync(join(ROOT, path), 'utf8')
const FRAMEWORK = read('node_modules/@stacksjs/defaults/resources/components/Email/EmailLayout.stx')

describe('the framework email layout', () => {
  test('is used directly, with no local override copy', () => {
    expect(existsSync(join(ROOT, 'resources/components/Email/EmailLayout.stx'))).toBe(false)
    expect(FRAMEWORK).toContain('const hqMatch = /^(.+?)HQ$/.exec(brand)')
  })
})

describe('the HQ lockup', () => {
  test('the mark is a 128px PNG, since mail clients do not render SVG', () => {
    const png = readFileSync(join(ROOT, 'public/email-mark.png'))
    expect([...png.subarray(1, 4)].map(b => String.fromCharCode(b)).join('')).toBe('PNG')
    expect(png.readUInt32BE(16)).toBe(128)
    expect(png.readUInt32BE(20)).toBe(128)
  })

  test('a framework email renders the mark, the name and the HQ chip', async () => {
    const { html } = await template('password-changed', {
      variables: { appName: 'CommsHQ', appUrl: 'https://commshq.org', changedAt: 'now' },
      inline: true,
    })
    expect(html).toContain('src="https://commshq.org/email-mark.png"')
    expect(html).toMatch(/class="email-brand-name"[^>]*>Comms</)
    expect(html).toMatch(/class="email-brand-chip"[^>]*>HQ</)
    expect(html).not.toContain('width:9px;height:9px;border-radius:5px')
  })

  test('the bullets sit 30px in, past the 20px the templates set inline', async () => {
    const { html } = await template('password-changed', {
      variables: { appName: 'CommsHQ', appUrl: 'https://commshq.org', changedAt: 'now' },
      inline: true,
    })
    // The inliner puts the !important rule on the element; it beats the
    // template's own `padding:0 0 0 20px` wherever it lands.
    expect(html).toMatch(/<ul class="email-list" style="[^"]*padding-left:30px !important/)
    expect(FRAMEWORK).toContain('\'.email-list { padding-left: 30px !important; }\',')
  })

  test('an interpolated accentBar draws the bar the framework drops', async () => {
    const { html } = await template('notification', {
      variables: { appName: 'CommsHQ', appUrl: 'https://commshq.org', level: 'error', title: 'Disk almost full', message: 'x' },
      inline: true,
    })
    expect(html).toMatch(/height:3px;[^"]*background-color:#/)
  })


  test('a bare-host app URL still gives an absolute logo and link', async () => {
    // Several apps fall back to `stacks.localhost`-style URLs with no scheme.
    const { html } = await template('password-changed', { variables: { appName: 'CommsHQ', appUrl: 'commshq.org' }, inline: true })
    expect(html).toContain('src="https://commshq.org/email-mark.png"')
    expect(html).toContain('href="https://commshq.org" style="text-decoration:none')
  })

  test('a header that links deeper still loads the mark from the site root', () => {
    expect(FRAMEWORK).toContain('const siteOrigin = /^https?:\\/\\/[^/?#]+/i.exec(siteUrl)?.[0] || siteUrl')
    const origin = /^https?:\/\/[^/?#]+/i.exec('https://commshq.org/dashboard/keys?x=1')?.[0]
    expect(origin).toBe('https://commshq.org')
  })

  test('the chip turns dark with the rest of the card', () => {
    expect(FRAMEWORK).toContain('\'  .email-brand-chip { background-color: #27272a !important;')
    expect(FRAMEWORK).toContain('\'[data-ogsc] .email-brand-chip { background-color: #27272a !important;')
  })
})
