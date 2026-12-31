import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'bun:test'
import theme from '../../config/css'
import { HOME_CSS } from '../../resources/data/home-css'
import { INTERACTION_CSS, INTERACTION_SHORTCUTS } from '../../resources/data/interaction-css'

/**
 * The interaction contract: how links and controls move between rest, hover,
 * press and focus. scripts/validate-interactions.ts measures the built pages
 * in Chrome; this pins the rules that make those measurements pass.
 */
const flat = (css: string) => css.replace(/\s+/g, ' ')
const preflights = ((theme as { preflights?: { getCSS: () => string }[] }).preflights ?? []).map(entry => entry.getCSS())
const shortcuts = (theme as { shortcuts?: Record<string, string> }).shortcuts ?? {}
const home = flat(HOME_CSS)
const MOTION = 'motion-safe:not-disabled:hover:[translate:0_-1px] motion-safe:not-disabled:active:[translate:0_0] motion-safe:not-disabled:active:[scale:0.985]'

describe('the interaction baseline', () => {
  it('is registered after the palette and ahead of the sheets that refine it', () => {
    const at = preflights.indexOf(INTERACTION_CSS)
    expect(at).toBeGreaterThan(1)
    expect(at).toBeLessThan(preflights.indexOf(HOME_CSS))
  })

  it('declares one 150ms ease-in-out token and eases paint, never layout', () => {
    const css = flat(INTERACTION_CSS)
    expect(css).toContain('html { --t-interactive: 150ms ease-in-out; }')
    expect(css).toContain('transition-duration: 150ms; transition-timing-function: ease-in-out;')
    expect(css).not.toMatch(/transition-property:[^;]*\b(width|height)\b/)
  })

  it('ships the link shortcuts', () => {
    for (const name of Object.keys(INTERACTION_SHORTCUTS))
      expect(shortcuts[name]).toBe(INTERACTION_SHORTCUTS[name as keyof typeof INTERACTION_SHORTCUTS])
  })
})

describe('the button flavours', () => {
  it('solid buttons deepen and glow, outlines fill and cast a shadow, never while disabled', () => {
    expect(shortcuts['cta-solid']).toContain('not-disabled:hover:[filter:brightness(0.92)]')
    expect(shortcuts['cta-solid']).toContain('not-disabled:hover:shadow-[0_8px_22px_-10px_rgba(0,0,0,0.45)]')
    expect(shortcuts['cta-outline']).toContain('not-disabled:hover:bg-[color-mix(in_srgb,var(--ink)_5%,transparent)]')
    expect(shortcuts['cta-outline']).toContain('not-disabled:hover:shadow-[0_6px_18px_-12px_rgba(0,0,0,0.45)]')
  })

  it('both lift and press only when motion is welcome', () => {
    expect(shortcuts['cta-solid']).toContain(MOTION)
    expect(shortcuts['cta-outline']).toContain(MOTION)
  })
})

describe('the homepage controls', () => {
  it('pills lift, press and nudge their disc, only with motion allowed', () => {
    // HOME_CSS ships without comments, so the block is found by its media query.
    expect(home).toMatch(/@media \(prefers-reduced-motion: no-preference\) \{[^@]*\.cta-pill:hover \{ translate: 0 -1px; \}/)
    expect(home).toContain('.cta-pill:hover .cta-pill-disc { translate: 2px 0; }')
  })

  it('FAQ rows warm, and reduced motion keeps the fade', () => {
    expect(home).toContain('.faq-stack summary:hover, .faq-stack summary:hover i { color: var(--home-accent); }')
    const reduce = home.slice(home.lastIndexOf('@media (prefers-reduced-motion: reduce)'))
    expect(reduce).toContain('.faq-stack summary i { transition: color var(--t-interactive, 150ms ease-in-out); }')
  })
})

describe('focus rings', () => {
  const rules = preflights.join('\n')

  it('ring in the teal accent, and in the panel ink inside a teal panel', () => {
    expect(rules).toContain(':root{--focus-ring:var(--coral)}')
    expect(rules).toContain(':where(.bg-coral,.bg-accent) *{--focus-ring:var(--coral-ink)}')
  })

  it('the hero pills take the light ring on the wallpaper', () => {
    expect(home).toContain('.hero-backdrop .cta-pill:focus-visible { outline-color: #effaf8; }')
  })
})

describe('the sweep through buddy serve, signed in', () => {
  const read = (path: string) => readFileSync(new URL(`../../resources/${path}`, import.meta.url), 'utf8')
  const components = readdirSync(new URL('../../resources/components/CommsHQ/', import.meta.url)).filter(name => name.endsWith('.stx')).map(name => read(`components/CommsHQ/${name}`))

  it('gives every solid accent pill the accent hover', () => {
    const pills = components.flatMap(src => src.match(/class="[^"]*bg-accent [^"]*rounded-pill[^"]*"/g) ?? []).filter(cls => cls.includes('ink'))
    expect(pills.length).toBeGreaterThan(40)
    for (const cls of pills) {
      expect(cls).toContain('bg-accent hover:bg-accent-solid-hover rounded-pill')
      expect(cls).toContain('[transition:background-color_150ms_ease-in-out]')
    }
  })

  it('fills the recipient lookup, the theme cards and the outline CTAs on hover', () => {
    expect(read('components/CommsHQ/RecipientLookupPalette.stx')).toContain('text-xs hover:bg-surface-hover border border-tone')
    expect(read('views/dashboard/commshq/settings.stx').match(/bg-panel hover:bg-surface-hover border border-line rounded-control/g)?.length).toBe(2)
    expect(read('views/shield.stx')).toContain('text-sm hover:bg-surface-hover border border-tone')
    expect(read('views/cli/connect.stx')).toContain('text-sm hover:bg-surface-hover border border-tone')
  })

  it('gives the public coral buttons the accent hover', () => {
    for (const page of ['pricing', 'shield', 'abuse', 'tools/email-domain-checker'])
      expect(read(`views/${page}.stx`)).toContain('bg-coral hover:bg-accent-solid-hover rounded-md')
  })

  it('underlines the inline links in empty states', () => {
    const plain = components.flatMap(src => src.match(/<a href="\/dashboard\/commshq\/[a-z-]+" class="font-bold text-accent">/g) ?? [])
    expect(plain).toEqual([])
  })
})
