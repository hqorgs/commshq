import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { paletteFor, themeOptions } from '@stacksjs/stx/native/desktop'
import {
  isThemeId,
  resolveThemeIds,
  THEME_COOKIES,
  THEME_DEFAULTS,
  themeCards,
  themeCookie,
  themeCss,
  THEMED_ROOT,
  themeHead,
  themeStyleTag,
  themeTokens,
} from '../../app/Support/webTheme'
import { BRAND_ACCENT } from '../../resources/native/brand'

const ROOT = join(import.meta.dir, '../..')
const VIEWS = join(ROOT, 'resources/views')

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : path.endsWith('.stx') ? [path] : []
  })
}

// Every color token config/css.ts `LIGHT` and `DARK` declare for the web dashboard.
const TOKENS = ['--paper', '--panel', '--ink', '--muted', '--line', '--coral', '--coral-ink', '--comms-success', '--comms-danger']

describe('Rex theme catalog on the web dashboard (#54)', () => {
  test('the defaults are the pair the Mac app opens with', () => {
    const native = readFileSync(join(ROOT, 'resources/native/brand.ts'), 'utf8')
    expect(native).toContain(`const DEFAULT_LIGHT_ID = '${THEME_DEFAULTS.light}'`)
    expect(native).toContain(`const DEFAULT_DARK_ID = '${THEME_DEFAULTS.dark}'`)
    expect(isThemeId('light', THEME_DEFAULTS.light)).toBe(true)
    expect(isThemeId('dark', THEME_DEFAULTS.dark)).toBe(true)
  })

  test('the defaults carry the app icon teal, and no other theme does', () => {
    const css = themeCss(THEME_DEFAULTS)
    expect(css).toContain(`--coral: ${BRAND_ACCENT.light.accentSolid};`)
    expect(css).toContain(`--coral: ${BRAND_ACCENT.dark.accentSolid};`)
    const other = themeOptions('light').map(o => o.value).find(id => id !== THEME_DEFAULTS.light)!
    expect(themeCss({ light: other, dark: THEME_DEFAULTS.dark })).toContain(`--coral: ${paletteFor('light', other).accentSolid};`)
    expect(themeCards('light', THEME_DEFAULTS.light)[0]!.style).toContain(`--sw-accent: ${BRAND_ACCENT.light.accentSolid};`)
  })

  test('a fresh browser gets the defaults, and tampered cookies fall back to them', () => {
    expect(resolveThemeIds(undefined)).toEqual({ ...THEME_DEFAULTS })
    expect(resolveThemeIds({})).toEqual({ ...THEME_DEFAULTS })
    expect(resolveThemeIds({ [THEME_COOKIES.light]: 'nope', [THEME_COOKIES.dark]: '</style><script>' })).toEqual({ ...THEME_DEFAULTS })
    // A dark id in the light cookie is not a light theme.
    expect(resolveThemeIds({ [THEME_COOKIES.light]: THEME_DEFAULTS.dark }).light).toBe(THEME_DEFAULTS.light)
    const light = themeOptions('light').map(o => o.value).find(id => id !== THEME_DEFAULTS.light)!
    expect(resolveThemeIds({ [THEME_COOKIES.light]: light }).light).toBe(light)
  })

  test('every catalog theme produces every token', () => {
    expect(themeOptions('light')).toHaveLength(14)
    expect(themeOptions('dark')).toHaveLength(27)
    for (const scheme of ['light', 'dark'] as const) {
      for (const { value } of themeOptions(scheme)) {
        const tokens = themeTokens(paletteFor(scheme, value, THEME_DEFAULTS))
        expect(tokens['color-scheme']).toBe(scheme)
        for (const token of TOKENS) {
          expect(typeof tokens[token]).toBe('string')
          expect(tokens[token].length).toBeGreaterThan(0)
        }
      }
    }
  })

  test('only the dashboard is themed, and the color mode still picks light or dark', () => {
    const css = themeCss({ ...THEME_DEFAULTS })
    const selectors = [...css.matchAll(/([^{}]+)\{/g)].map(m => m[1].trim())
    expect(selectors).toEqual([THEMED_ROOT, `${THEMED_ROOT}.dark`])
    // Every token config/css.ts declares for both modes is overridden in both.
    const declared = (name: string): string[] => [...(new RegExp(`const ${name} = ([\\s\\S]*?)\\n(?:\\n|const )`).exec(readFileSync(join(ROOT, 'config/css.ts'), 'utf8'))?.[1] ?? '').matchAll(/(--[\w-]+):/g)].map(m => m[1]).sort()
    expect(declared('LIGHT')).toEqual([...TOKENS].sort())
    expect(declared('DARK')).toEqual([...TOKENS].sort())
    expect(themeStyleTag(null)).toStartWith('<style data-commshq-theme>')
  })

  test('the theme-color metas follow the picked themes and replace stx\'s own', () => {
    const head = themeHead({ [THEME_COOKIES.dark]: themeOptions('dark')[3].value })
    expect(head.meta.every(m => m['data-stx-theme-meta'] === '1')).toBe(true)
    expect(head.meta.filter(m => m.name === 'theme-color').map(m => m.content)).toEqual([
      paletteFor('light', THEME_DEFAULTS.light, THEME_DEFAULTS).backgroundHex,
      paletteFor('dark', themeOptions('dark')[3].value, THEME_DEFAULTS).backgroundHex,
    ])
  })

  test('the picker lists the default first and marks the theme in force', () => {
    const cards = themeCards('dark', THEME_DEFAULTS.dark)
    expect(cards).toHaveLength(27)
    expect(cards[0]).toMatchObject({ id: THEME_DEFAULTS.dark, isDefault: true, pressed: 'true', cls: 'theme-card is-on' })
    expect(cards.filter(c => c.pressed === 'true')).toHaveLength(1)
  })

  test('the cookie is a year long, lax, and secure over https', () => {
    expect(themeCookie('light', 'sunlit-parchment', true)).toBe(`${THEME_COOKIES.light}=sunlit-parchment; path=/; max-age=31536000; samesite=lax; secure`)
    expect(themeCookie('dark', 'polar-aurora', false)).not.toContain('secure')
  })

  test('every dashboard page pushes the theme into the head, its useHead first', () => {
    const pages = walk(join(VIEWS, 'dashboard'))
    expect(pages.length).toBeGreaterThanOrEqual(20)
    const wrong: string[] = []
    for (const file of pages) {
      const source = readFileSync(file, 'utf8')
      const server = /<script server>([\s\S]*?)<\/script>/.exec(source)?.[1] ?? ''
      const calls = [...server.matchAll(/^\s*(useHead|useSeoMeta)\((.*)$/gm)]
      if (!server.includes('const THEME_STYLE = themeStyleTag(') || !calls[0]?.[2].startsWith('themeHead(') || !/@push\('head'\)\s*\{!! THEME_STYLE !!\}\s*@endpush/.test(source))
        wrong.push(relative(VIEWS, file))
    }
    expect(wrong).toEqual([])
    // The layout no longer pins one theme-color over the picked pair.
    expect(readFileSync(join(VIEWS, 'layouts/dashboard.stx'), 'utf8')).not.toMatch(/<meta name="theme-color"/)
  })
})
