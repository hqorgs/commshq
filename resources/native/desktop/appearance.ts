import type {
  DesktopAppearanceMode,
  DesktopScheme,
  DesktopShortcutHintMode,
  DesktopSidebarIconMode,
  RexDesktopPalette,
} from '@stacksjs/stx/native/desktop'
import {
  createDesktopAppearance,
  sidebarIconColor,
  sidebarIconFrameStyle as stxSidebarIconFrameStyle,
  sidebarIconScreenStyle as stxSidebarIconScreenStyle,
  sidebarIconTile as stxSidebarIconTile,
} from '@stacksjs/stx/native/desktop'
import { BRAND_ACCENT, BRAND_BADGE, BRAND_TINT_HEX, DEFAULT_DARK_ID, DEFAULT_LIGHT_ID, isBrandDefault } from '../brand'
import { notifyOtherWindows, readCraftStorage, setNativeAppearance, writeCraftStorage } from '../desktop-sync'
import type { StatusTone } from './dashboard-view'

export type Scheme = DesktopScheme

/**
 * CommsHQ's default pair and its teal live in ../brand.ts, shared with the web
 * dashboard (app/Support/webTheme.ts). A saved choice always wins, and an ID
 * the catalog no longer has falls back to the pair rather than to the first
 * theme in the list.
 */
export { BRAND_TINT_HEX, DEFAULT_DARK_ID, DEFAULT_LIGHT_ID }

const appearanceListeners = new Set<() => void>()

function emitAppearanceChange(): void {
  for (const listener of appearanceListeners) {
    try {
      listener()
    }
    catch {}
  }
}

/** Screens in this window that redraw when a choice changes here or in another window. */
export function onAppearanceChange(listener: () => void): () => void {
  appearanceListeners.add(listener)
  return () => appearanceListeners.delete(listener)
}

function brandColors(scheme: DesktopScheme): { accent: string, accentSolid: string, accentOnSolid: string, accentContainer: string, accentBorder: string } {
  const { accent, accentSolid, accentOnSolid, accentContainer, accentBorder } = BRAND_ACCENT[scheme]
  return { accent, accentSolid, accentOnSolid, accentContainer, accentBorder }
}

const appearance = createDesktopAppearance({
  storagePrefix: 'commshq',
  defaults: { light: DEFAULT_LIGHT_ID, dark: DEFAULT_DARK_ID },
  // The icon's teal over the two defaults, on the Mac's own surfaces.
  brand: {
    badge: BRAND_BADGE,
    colors: {
      light: brandColors('light'),
      dark: brandColors('dark'),
    },
  },
  hostAppearance: { set: mode => setNativeAppearance(mode) },
  readStorage: readCraftStorage,
  writeStorage: writeCraftStorage,
  notifyOtherWindows: (payload) => {
    notifyOtherWindows(payload)
    emitAppearanceChange()
  },
})

export const defaultThemes = appearance.defaults
export const themeOptions = appearance.themeOptions

/**
 * A catalog palette, with the teal drawn over it when it is a CommsHQ
 * default. The phone and every colour read here; stx's `desktopTheme`
 * already applies the same teal to the Mac surfaces.
 */
export function paletteFor(scheme: DesktopScheme, id?: string | null): RexDesktopPalette {
  const palette = appearance.paletteFor(scheme, id)
  if (!isBrandDefault(scheme, palette.id))
    return palette
  const brand = BRAND_ACCENT[scheme]
  return {
    ...palette,
    accent: brand.accent,
    accentSolid: brand.accentSolid,
    accentOnSolid: brand.accentOnSolid,
    accentContainer: brand.accentContainer,
    accentRing: brand.accentBorder,
  }
}

/** The picker's swatches, the default's in the teal it opens with. */
export function themeSwatches(scheme: DesktopScheme): ReturnType<typeof appearance.themeSwatches> {
  return appearance.themeSwatches(scheme).map(sw => sw.isDefault
    ? { ...sw, accentSolid: BRAND_ACCENT[scheme].accentSolid, accentRing: BRAND_ACCENT[scheme].accentBorder, cursorHex: BRAND_ACCENT[scheme].hex.accentSolid }
    : sw)
}
export const selectedTheme = appearance.selectedTheme
export const selectTheme = appearance.selectTheme
export const desktopTheme = appearance.desktopTheme
export const desktopThemeCss = appearance.cssVariables

export const interfaceOptions = appearance.interfaceOptions
export const sidebarIconModeOptions = appearance.sidebarIconModeOptions
export const selectedSidebarIconMode = appearance.selectedSidebarIconMode
export const selectSidebarIconMode = appearance.selectSidebarIconMode
export const selectedAppearanceMode = appearance.selectedAppearanceMode
export const selectAppearanceMode = appearance.selectAppearanceMode
export const selectedShortcutHintMode = appearance.selectedShortcutHintMode
export const selectShortcutHintMode = appearance.selectShortcutHintMode
export const selectedTintWindow = appearance.selectedTintWindow
export const selectTintWindow = appearance.selectTintWindow
export const selectedCompactSidebar = appearance.selectedCompactSidebar
export const selectCompactSidebar = appearance.selectCompactSidebar
export const sidebarIconUri = appearance.sidebarIconUri

export type {
  DesktopAppearanceMode,
  DesktopShortcutHintMode,
  DesktopSidebarIconMode,
}

export function resolveScheme(mode: DesktopAppearanceMode, systemScheme: DesktopScheme): DesktopScheme {
  if (mode === 'light' || mode === 'dark')
    return mode
  return systemScheme
}

type Rgba = [number, number, number, number]

function parseColor(raw: string): Rgba | null {
  const s = String(raw || '').trim()
  const hex = s.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/i)
  if (hex) {
    const n = Number.parseInt(hex[1] ?? '0', 16)
    const a = hex[2] ? Number.parseInt(hex[2], 16) / 255 : 1
    return [((n >> 16) & 0xFF) / 255, ((n >> 8) & 0xFF) / 255, (n & 0xFF) / 255, a]
  }
  const p3 = s.match(/^color\(display-p3\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\)$/i)
  if (p3) {
    const aRaw = p3[4]
    const a = !aRaw ? 1 : (aRaw.endsWith('%') ? Number.parseFloat(aRaw) / 100 : Number.parseFloat(aRaw))
    return [Number.parseFloat(p3[1] ?? '0'), Number.parseFloat(p3[2] ?? '0'), Number.parseFloat(p3[3] ?? '0'), a]
  }
  const rgba = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i)
  if (rgba) {
    return [
      Number.parseFloat(rgba[1] ?? '0') / 255,
      Number.parseFloat(rgba[2] ?? '0') / 255,
      Number.parseFloat(rgba[3] ?? '0') / 255,
      rgba[4] != null ? Number.parseFloat(rgba[4]) : 1,
    ]
  }
  return null
}

function toHex([r, g, b]: Rgba): string {
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, '0')
  return `#${ch(r)}${ch(g)}${ch(b)}`
}

function compositeOver(fg: Rgba, bg: Rgba): Rgba {
  const a = Math.max(0, Math.min(1, fg[3]))
  return [
    fg[0] * a + bg[0] * (1 - a),
    fg[1] * a + bg[1] * (1 - a),
    fg[2] * a + bg[2] * (1 - a),
    1,
  ]
}

function linearize(c: number): number {
  const clamped = Math.max(0, Math.min(1, c))
  return clamped <= 0.04045 ? clamped / 12.92 : ((clamped + 0.055) / 1.055) ** 2.4
}

function luminance(rgb: Rgba): number {
  return 0.2126 * linearize(rgb[0]) + 0.7152 * linearize(rgb[1]) + 0.0722 * linearize(rgb[2])
}

export function colorContrastRatio(foreground: string, background: string, solidBackdrop?: string): number {
  const fg = parseColor(foreground)
  const bg = parseColor(background)
  if (!fg || !bg)
    return 1
  const backdrop = (solidBackdrop ? parseColor(solidBackdrop) : null) ?? [0, 0, 0, 1]
  const resolvedBg = bg[3] < 1 ? compositeOver(bg, backdrop) : bg
  const resolvedFg = fg[3] < 1 ? compositeOver(fg, resolvedBg) : fg
  const l1 = luminance(resolvedFg)
  const l2 = luminance(resolvedBg)
  const hi = Math.max(l1, l2)
  const lo = Math.min(l1, l2)
  return (hi + 0.05) / (lo + 0.05)
}

/**
 * Nudge a semantic foreground color toward body ink in 2% steps until it reaches
 * >= 4.6:1 contrast over every provided surface and optional translucent pill container.
 */
export function ensureReadableStatusColor(
  color: string,
  ink: string,
  solidBases: readonly string[],
  containerColor?: string,
  minRatio = 4.6,
): string {
  const c = parseColor(color)
  const t = parseColor(ink)
  if (!c || !t)
    return color
  const parsedBases = solidBases.map(b => parseColor(b)).filter((b): b is Rgba => Boolean(b))
  if (parsedBases.length === 0)
    return color
  const parsedContainer = containerColor ? parseColor(containerColor) : null
  const backgrounds: Rgba[] = [...parsedBases]
  if (parsedContainer) {
    for (const base of parsedBases)
      backgrounds.push(parsedContainer[3] < 1 ? compositeOver(parsedContainer, base) : parsedContainer)
  }

  const meets = (candidate: Rgba) => {
    const lc = luminance(candidate)
    return backgrounds.every((bg) => {
      const lb = luminance(bg)
      return (Math.max(lc, lb) + 0.05) / (Math.min(lc, lb) + 0.05) >= minRatio
    })
  }
  if (meets(c))
    return color
  for (let step = 2; step <= 100; step += 2) {
    const w = step / 100
    const mixed: Rgba = [
      c[0] + (t[0] - c[0]) * w,
      c[1] + (t[1] - c[1]) * w,
      c[2] + (t[2] - c[2]) * w,
      1,
    ]
    if (meets(mixed))
      return toHex(mixed)
  }
  return toHex(t)
}


export interface MobileAppearance {
  scheme: DesktopScheme
  palette: RexDesktopPalette
  backgroundHex: string
  accentHex: string
  canvas: { backgroundColor: string }
  header: { backgroundColor: string, borderBottomColor: string }
  card: { backgroundColor: string, borderColor: string }
  surface: { backgroundColor: string, borderColor: string }
  line: { borderColor: string }
  text: { color: string }
  secondary: { color: string }
  accentText: { color: string }
  primaryBtn: { backgroundColor: string }
  onPrimary: { color: string }
  field: { backgroundColor: string, borderColor: string, color: string }
  chip: { backgroundColor: string, borderColor: string }
  chipActive: { backgroundColor: string, borderColor: string }
  accentChip: { backgroundColor: string, borderColor: string }
  matchChip: { backgroundColor: string, borderColor: string }
  matchText: { color: string }
  selectedRow: { backgroundColor: string, borderColor: string }
  selectedText: { color: string }
  goodChip: { backgroundColor: string, borderColor: string }
  goodText: { color: string }
  warnChip: { backgroundColor: string, borderColor: string }
  warnText: { color: string }
  dangerChip: { backgroundColor: string, borderColor: string }
  dangerText: { color: string }
  infoChip: { backgroundColor: string, borderColor: string }
  infoText: { color: string }
  dotSuccess: { backgroundColor: string }
  dotWarning: { backgroundColor: string }
  dotDanger: { backgroundColor: string }
  dotInfo: { backgroundColor: string }
  dotMuted: { backgroundColor: string }
}

export function mobileAppearance(dark: boolean, themeId?: string | null): MobileAppearance {
  const scheme: DesktopScheme = dark ? 'dark' : 'light'
  const resolvedId = themeId ?? selectedTheme(scheme)
  const base = desktopTheme(scheme, resolvedId)
  const palette = paletteFor(scheme, resolvedId)
  const solidBases = [palette.backgroundHex, palette.surfaceRaised, palette.terminalBackground]
  const goodColor = ensureReadableStatusColor(palette.success, palette.content, solidBases, base.successTint.backgroundColor)
  const warningColor = ensureReadableStatusColor(palette.warning, palette.content, solidBases, base.warningTint.backgroundColor)
  const dangerColor = ensureReadableStatusColor(palette.danger, palette.content, solidBases, base.dangerTint.backgroundColor)
  const infoColor = ensureReadableStatusColor(palette.info, palette.content, solidBases, base.infoTint.backgroundColor)
  const accentTextColor = ensureReadableStatusColor(palette.accent, palette.content, solidBases, palette.accentContainer)
  const selectedTextColor = ensureReadableStatusColor(palette.content, palette.foregroundHex, solidBases, base.selected.backgroundColor)

  return {
    scheme,
    palette,
    backgroundHex: palette.backgroundHex,
    accentHex: palette.accentSolid,
    canvas: { backgroundColor: palette.backgroundHex },
    header: { backgroundColor: palette.backgroundHex, borderBottomColor: palette.strokeSubtle },
    card: { backgroundColor: palette.surfaceRaised, borderColor: palette.strokeSubtle },
    surface: { backgroundColor: palette.terminalBackground, borderColor: palette.strokeSubtle },
    line: { borderColor: palette.strokeSubtle },
    text: { color: palette.content },
    secondary: { color: palette.contentSecondary },
    accentText: { color: accentTextColor },
    primaryBtn: { backgroundColor: palette.accentSolid },
    onPrimary: { color: palette.accentOnSolid },
    field: { backgroundColor: palette.terminalBackground, borderColor: palette.strokeSubtle, color: palette.content },
    chip: { backgroundColor: palette.surfaceRaised, borderColor: palette.strokeSubtle },
    chipActive: { backgroundColor: palette.accentSolid, borderColor: palette.accentSolid },
    accentChip: { backgroundColor: palette.accentContainer, borderColor: base.selected.borderColor },
    matchChip: { backgroundColor: palette.accentContainer, borderColor: base.selected.borderColor },
    matchText: { color: accentTextColor },
    selectedRow: base.selected,
    selectedText: { color: selectedTextColor },
    goodChip: base.successTint,
    goodText: { color: goodColor },
    warnChip: base.warningTint,
    warnText: { color: warningColor },
    dangerChip: base.dangerTint,
    dangerText: { color: dangerColor },
    infoChip: base.infoTint,
    infoText: { color: infoColor },
    dotSuccess: { backgroundColor: palette.success },
    dotWarning: { backgroundColor: palette.warning },
    dotDanger: { backgroundColor: palette.danger },
    dotInfo: { backgroundColor: palette.info },
    dotMuted: { backgroundColor: palette.contentSecondary },
  }
}

export interface MobileLookState {
  appearanceMode: DesktopAppearanceMode
  light: string
  dark: string
}

export function selectedMobileLook(): MobileLookState {
  return {
    appearanceMode: selectedAppearanceMode(),
    light: selectedTheme('light'),
    dark: selectedTheme('dark'),
  }
}

export function selectMobileAppearanceMode(mode: DesktopAppearanceMode): MobileLookState {
  // hostAppearance pins the native chrome (tab bar, status bar, sheets) to it.
  selectAppearanceMode(mode)
  emitAppearanceChange()
  return selectedMobileLook()
}

export function selectMobileTheme(scheme: DesktopScheme, id: string): MobileLookState {
  selectTheme(scheme, id)
  emitAppearanceChange()
  return selectedMobileLook()
}


export const SIDEBAR_ICON_PATHS: Readonly<Record<string, string>> = {
  "domains": "M20 9a8 8 0 1 0 0 16 8 8 0 1 0 0-16z M12 17h16 M20 9c2.5 2.3 3.5 5 3.5 8s-1 5.7-3.5 8c-2.5-2.3-3.5-5-3.5-8s1-5.7 3.5-8z",
  "overview": "M12 10h6v5h-6z M22 10h6v5h-6z M12 19h6v5h-6z M22 19h6v5h-6z",
  "quotas": "M13 23a9 9 0 1 1 14 0 M20 11v1 M13 17h1 M26 17h1 M20 19l4-6 M21 19a1 1 0 1 1-2 0 1 1 0 1 1 2 0",
  "sends": "M11 17l17-7-5 15-4-5-8-3z M19 20l9-10"
}

export function sidebarIcon(
  id: string,
  scheme: DesktopScheme,
  themeId: string,
  mode?: DesktopSidebarIconMode,
  active = false,
): string {
  const path = SIDEBAR_ICON_PATHS[id]
  return path
    ? appearance.sidebarIconUri(path, scheme, themeId, { mode, active })
    : `bundle://sidebar/${id}.svg`
}

export function sidebarIconPath(id: string): string {
  return SIDEBAR_ICON_PATHS[id] ?? ''
}

export function sidebarIconFrameStyle(
  scheme: DesktopScheme,
  _themeId?: string,
  _mode?: DesktopSidebarIconMode,
  active = false,
): Record<string, unknown> {
  return stxSidebarIconFrameStyle(scheme, active)
}

export function sidebarIconScreenStyle(
  scheme: DesktopScheme,
  themeId: string,
  mode?: DesktopSidebarIconMode,
  active = false,
): Record<string, unknown> {
  const resolvedMode = mode ?? appearance.selectedSidebarIconMode()
  const palette = paletteFor(scheme, themeId)
  const isDefault = isBrandDefault(scheme, palette.id)
  return stxSidebarIconScreenStyle(scheme, palette, {
    mode: resolvedMode,
    active,
    tintHex: resolvedMode === 'theme' && isDefault ? BRAND_TINT_HEX : undefined,
  })
}

export function sidebarIconStroke(
  scheme: DesktopScheme,
  themeId: string,
  mode?: DesktopSidebarIconMode,
  _active = false,
): string {
  const resolvedMode = mode ?? appearance.selectedSidebarIconMode()
  if (resolvedMode === 'rex-green')
    return '#a3efa1'
  if (resolvedMode === 'monochrome')
    return '#f1f5f9'
  const palette = paletteFor(scheme, themeId)
  if (isBrandDefault(scheme, palette.id))
    return '#ffffff'
  return sidebarIconColor(palette, resolvedMode)
}

export function sidebarIconTile(scheme: DesktopScheme, themeId?: string): string {
  const resolvedMode = appearance.selectedSidebarIconMode()
  if (resolvedMode === 'rex-green' || resolvedMode === 'monochrome')
    return '#3b3e45'
  const palette = themeId ? paletteFor(scheme, themeId) : undefined
  if (palette && isBrandDefault(scheme, palette.id))
    return BRAND_TINT_HEX
  return stxSidebarIconTile(scheme, palette)
}

/**
 * A send or domain status on the phone: its words always carry the meaning,
 * and the tint only repeats it, so nothing depends on telling colours apart.
 */
export function mobileToneText(theme: MobileAppearance, tone: StatusTone): { color: string } {
  return tone === 'good' ? theme.goodText : tone === 'alert' ? theme.dangerText : tone === 'waiting' ? theme.warnText : theme.secondary
}

export function mobileToneChip(theme: MobileAppearance, tone: StatusTone): { backgroundColor: string, borderColor: string } {
  return tone === 'good' ? theme.goodChip : tone === 'alert' ? theme.dangerChip : tone === 'waiting' ? theme.warnChip : theme.chip
}
