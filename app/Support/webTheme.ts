import type { DesktopScheme, DesktopThemeSwatch, RexDesktopPalette } from '@stacksjs/stx/native/desktop'
import { paletteFor as catalogPalette, themeOptions, themeSwatches } from '@stacksjs/stx/native/desktop'
import { BRAND_ACCENT, DEFAULT_DARK_ID, DEFAULT_LIGHT_ID, isBrandDefault } from '../../resources/native/brand'

/**
 * The Rex theme catalog on the web dashboard (hqorgs/commshq#54, ported from
 * hqorgs/loghq#68 and hqorgs/statushq#78).
 *
 * stx ships the 41 Rex palettes (14 light, 27 dark). Every HQ app offers the
 * same catalog and differs only in its default. commshq's default is the pair
 * its macOS app opens with (resources/native/desktop/appearance.ts), and a unit
 * test keeps the two from drifting.
 *
 * The choice lives in two cookies, one per scheme, so the server themes the
 * very first paint. Every dashboard page pushes `THEME_STYLE` into
 * the dashboard layout's head. Light or dark mode still decides which of
 * the two is showing, because the overrides follow the same light and dark
 * selectors as config/css.ts (`:root` and `:root.dark`).
 */
export const THEME_DEFAULTS = { light: DEFAULT_LIGHT_ID, dark: DEFAULT_DARK_ID } as const

/**
 * A catalog palette, with the app icon's teal drawn over the two defaults
 * (resources/native/brand.ts), the same way the Mac and phone apps do.
 */
export function paletteFor(scheme: DesktopScheme, id: string | null | undefined, defaults: Record<DesktopScheme, string> = THEME_DEFAULTS): RexDesktopPalette {
  const palette = catalogPalette(scheme, id, defaults)
  if (!isBrandDefault(scheme, palette.id))
    return palette
  const brand = BRAND_ACCENT[scheme]
  return { ...palette, accent: brand.accent, accentSolid: brand.accentSolid, accentOnSolid: brand.accentOnSolid, accentContainer: brand.accentContainer, accentRing: brand.accentBorder }
}

export const THEME_COOKIES: Record<DesktopScheme, string> = {
  light: 'commshq_theme_light',
  dark: 'commshq_theme_dark',
}

/** One year, in seconds. The choice is a preference, not a session. */
export const THEME_COOKIE_MAX_AGE = 60 * 60 * 24 * 365

/**
 * Only the dashboard is themed. The marketing and auth layouts read the same
 * token names, so the overrides are keyed to the dashboard layout's group.
 */
export const THEMED_ROOT = ':root:has(meta[name="stx-layout-group"][content="dashboard"])'

type Cookies = Record<string, string | undefined> | null | undefined

const KNOWN: Record<DesktopScheme, Set<string>> = {
  light: new Set(themeOptions('light').map(o => o.value)),
  dark: new Set(themeOptions('dark').map(o => o.value)),
}

/** True when `id` is a catalog theme for `scheme`. */
export function isThemeId(scheme: DesktopScheme, id: unknown): id is string {
  return typeof id === 'string' && KNOWN[scheme].has(id)
}

/** The theme ids to render, from a cookie map. Anything unknown is the default. */
export function resolveThemeIds(cookies: Cookies): Record<DesktopScheme, string> {
  const light = cookies?.[THEME_COOKIES.light]
  const dark = cookies?.[THEME_COOKIES.dark]
  return {
    light: isThemeId('light', light) ? light : THEME_DEFAULTS.light,
    dark: isThemeId('dark', dark) ? dark : THEME_DEFAULTS.dark,
  }
}

/**
 * A palette mapped onto the web dashboard's tokens (config/css.ts `LIGHT` and
 * `DARK`). Every utility the dashboard uses (`bg-page`, `bg-panel`,
 * `text-fg`, `text-accent`, `border-line` ...) reads its color through these.
 *
 * The desktop views' own set (`--bg`, `--fg-2` ...) is not touched: the Mac
 * app themes itself from resources/native/desktop/appearance.ts.
 */
export function themeTokens(p: RexDesktopPalette): Record<string, string> {
  return {
    'color-scheme': p.appearance,
    '--paper': p.terminalBackground,
    '--panel': p.surfaceRaised,
    '--ink': p.content,
    '--muted': p.contentSecondary,
    '--line': p.strokeSubtle,
    '--coral': p.accentSolid,
    '--coral-ink': p.accentOnSolid,
    '--comms-success': p.success,
    '--comms-danger': p.danger,
  }
}

function block(selector: string, tokens: Record<string, string>): string {
  const body = Object.entries(tokens).map(([k, v]) => `${k}: ${v};`).join(' ')
  return `${selector} { ${body} }`
}

/**
 * The stylesheet for one light/dark pair, under the dashboard root and the
 * same two cases as config/css.ts: light by default, dark under `.dark`,
 * which the appearance bootstrap sets from the stored mode or the system.
 */
export function themeCss(ids: Record<DesktopScheme, string>): string {
  const light = themeTokens(paletteFor('light', ids.light, THEME_DEFAULTS))
  const dark = themeTokens(paletteFor('dark', ids.dark, THEME_DEFAULTS))
  return [
    block(THEMED_ROOT, light),
    block(`${THEMED_ROOT}.dark`, dark),
  ].join('\n')
}

export interface ThemeHead {
  meta: { 'name': string, 'content': string, 'media'?: string, 'data-stx-theme-meta': '1' }[]
}

/**
 * The `useHead()` part: a `theme-color` per scheme, so a phone's browser bar
 * matches the theme.
 *
 * stx prints its own `color-scheme` and `theme-color` metas unless the page
 * already has one marked `data-stx-theme-meta`, so ours carry that mark.
 * Call this BEFORE any other useHead or useSeoMeta on the page: stx merges
 * metas by name, and a later call's merge drops the second `theme-color`
 * (stacksjs/stx#2364).
 *
 * The token overrides do NOT go through useHead, whose `style` entries never
 * reach the page (found in loghq#68). They are printed raw instead.
 */
export function themeHead(cookies: Cookies): ThemeHead {
  const ids = resolveThemeIds(cookies)
  return {
    meta: [
      { 'name': 'color-scheme', 'content': 'light dark', 'data-stx-theme-meta': '1' },
      { 'name': 'theme-color', 'content': paletteFor('light', ids.light, THEME_DEFAULTS).backgroundHex, 'media': '(prefers-color-scheme: light)', 'data-stx-theme-meta': '1' },
      { 'name': 'theme-color', 'content': paletteFor('dark', ids.dark, THEME_DEFAULTS).backgroundHex, 'media': '(prefers-color-scheme: dark)', 'data-stx-theme-meta': '1' },
    ],
  }
}

/** The token overrides as a <style> tag, for a dashboard page to push into the head. */
export function themeStyleTag(cookies: Cookies): string {
  return `<style data-commshq-theme>${themeCss(resolveThemeIds(cookies))}</style>`
}

export interface ThemeCard {
  id: string
  name: string
  scheme: DesktopScheme
  isDefault: boolean
  /** Precomputed for the template, which should not branch inside attributes. */
  cls: string
  pressed: 'true' | 'false'
  /** Inline custom properties for the swatch: background, ink, accent, three ANSI hues. */
  style: string
}

/** The picker's cards for one scheme, the default first. */
export function themeCards(scheme: DesktopScheme, selected: string): ThemeCard[] {
  return themeSwatches(scheme, THEME_DEFAULTS).map((s: DesktopThemeSwatch) => ({
    id: s.id,
    name: s.name,
    scheme,
    isDefault: s.isDefault,
    cls: s.id === selected ? 'theme-card is-on' : 'theme-card',
    pressed: s.id === selected ? 'true' : 'false',
    style: `--sw-bg: ${s.backgroundHex}; --sw-ink: ${s.foregroundHex}; --sw-accent: ${s.isDefault ? BRAND_ACCENT[scheme].accentSolid : s.accentSolid}; --sw-a: ${s.ansi[1] ?? s.accentSolid}; --sw-b: ${s.ansi[2] ?? s.accentSolid}; --sw-c: ${s.ansi[4] ?? s.accentSolid};`,
  }))
}

/** The display name of a catalog theme. */
export function themeName(scheme: DesktopScheme, id: string): string {
  return themeOptions(scheme).find(o => o.value === id)?.label ?? id
}

/** The Set-Cookie value that stores `id` for `scheme`. */
export function themeCookie(scheme: DesktopScheme, id: string, secure: boolean): string {
  return `${THEME_COOKIES[scheme]}=${encodeURIComponent(id)}; path=/; max-age=${THEME_COOKIE_MAX_AGE}; samesite=lax${secure ? '; secure' : ''}`
}
