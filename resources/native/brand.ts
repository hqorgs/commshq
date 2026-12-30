/**
 * CommsHQ's brand: the teal of the app icon (resources/desktop/icon.png), and
 * the pair of Rex themes every surface opens on.
 *
 * Plain data with no imports, so the Mac and phone apps
 * (resources/native/desktop/appearance.ts) and the web dashboard
 * (app/Support/webTheme.ts) read one copy.
 *
 * No HQ app's default pair has a teal accent to spare, so CommsHQ takes two
 * themes no other app opens on (hqorgs/bughq#65 lists the claimed pairs) and
 * draws its teal over them, the way BugHQ draws its crimson over Ivory
 * Gallery. Sunlit Parchment is a warm cream by day; Polar Aurora is a cool
 * near-black by night. A person who picks any other theme gets that theme as
 * it is.
 */

export const DEFAULT_LIGHT_ID = 'sunlit-parchment'
export const DEFAULT_DARK_ID = 'polar-aurora'

/** The icon's teal, for a solid tile with white on it (5.2:1). */
export const BRAND_TINT_HEX = '#0f7a70'

export interface BrandAccent {
  /** Accent text and links. */
  accent: string
  /** Filled buttons and the selected swatch ring. */
  accentSolid: string
  /** Text on a filled button. */
  accentOnSolid: string
  /** A soft accent fill, behind accent text. */
  accentContainer: string
  /** The hairline around an accent container. */
  accentBorder: string
  /** The same colours as hex, for the web tokens and mail. */
  hex: { accent: string, accentSolid: string, accentOnSolid: string, accentContainer: string }
}

/**
 * The teal on each default. Contrast, checked in tests/Unit/desktop-appearance.test.ts:
 * light #0b6b63 reads 5.7:1 on the cream canvas and takes white at 6.4:1;
 * dark #5fd3c5 reads 10.6:1 on the near-black canvas and takes #06302c at 7.9:1.
 */
export const BRAND_ACCENT: Readonly<Record<'light' | 'dark', BrandAccent>> = {
  light: {
    accent: 'color(display-p3 0.1858 0.4131 0.3875)',
    accentSolid: 'color(display-p3 0.1858 0.4131 0.3875)',
    accentOnSolid: 'color(display-p3 1 1 1)',
    accentContainer: 'color(display-p3 0.8988 0.9357 0.9151)',
    accentBorder: 'color(display-p3 0.1858 0.4131 0.3875 / 0.24)',
    hex: { accent: '#0b6b63', accentSolid: '#0b6b63', accentOnSolid: '#ffffff', accentContainer: '#e3efe9' },
  },
  dark: {
    accent: 'color(display-p3 0.4954 0.8173 0.772)',
    accentSolid: 'color(display-p3 0.4954 0.8173 0.772)',
    accentOnSolid: 'color(display-p3 0.0764 0.185 0.1722)',
    accentContainer: 'color(display-p3 0.1052 0.1971 0.1877)',
    accentBorder: 'color(display-p3 0.4954 0.8173 0.772 / 0.28)',
    hex: { accent: '#5fd3c5', accentSolid: '#5fd3c5', accentOnSolid: '#06302c', accentContainer: '#123330' },
  },
}

/** The sidebar badge gradient on the defaults, cut from the icon's tile. */
export const BRAND_BADGE = {
  light: { top: '#3dbcae', middle: '#1a9a8c', bottom: '#0f7a70', edge: '#084a44' },
  dark: { top: '#3dbcae', middle: '#1a9a8c', bottom: '#0f7a70', edge: '#084a44' },
} as const

/** True when `id` is the CommsHQ default for its scheme, so the teal applies. */
export function isBrandDefault(scheme: 'light' | 'dark', id: string): boolean {
  return id === (scheme === 'light' ? DEFAULT_LIGHT_ID : DEFAULT_DARK_ID)
}
