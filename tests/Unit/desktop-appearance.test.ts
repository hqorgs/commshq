import { describe, expect, it } from 'bun:test'
import { paletteFor as catalogPalette } from '@stacksjs/stx/native/desktop'
import { BRAND_ACCENT, BRAND_TINT_HEX } from '../../resources/native/brand'
import { colorContrastRatio, defaultThemes, desktopTheme, ensureReadableStatusColor, mobileAppearance, mobileToneChip, mobileToneText, paletteFor, themeOptions, themeSwatches } from '../../resources/native/desktop/appearance'

describe('CommsHQ native desktop appearance', () => {
  it('provides all 41 Rex themes (14 light, 27 dark) with Display P3 chrome', () => {
    const light = themeOptions('light')
    const dark = themeOptions('dark')
    expect(light).toHaveLength(14)
    expect(dark).toHaveLength(27)
    expect(new Set([...light, ...dark].map(o => o.value)).size).toBe(41)
    for (const scheme of ['light', 'dark'] as const) {
      for (const option of themeOptions(scheme)) {
        const theme = desktopTheme(scheme, option.value)
        expect(theme.id).toBe(option.value)
        expect(theme.appearance).toBe(scheme)
        expect(theme.canvas.backgroundColor).toMatch(/^color\(display-p3 /)
        expect(theme.pane.backgroundColor).toMatch(/^color\(display-p3 /)
      }
    }
  })

  it('defaults to the CommsHQ pair, Sunlit Parchment / Polar Aurora', () => {
    expect(defaultThemes).toEqual({ light: 'sunlit-parchment', dark: 'polar-aurora' })
    expect(paletteFor('light', null).id).toBe('sunlit-parchment')
    expect(paletteFor('dark', 'missing').id).toBe('polar-aurora')
    expect(paletteFor('light', 'polar-aurora').id).toBe('sunlit-parchment')
    expect(paletteFor('dark', 'sunlit-parchment').id).toBe('polar-aurora')
  })

  it('draws the icon teal over the two defaults only', () => {
    for (const scheme of ['light', 'dark'] as const) {
      const id = scheme === 'light' ? 'sunlit-parchment' : 'polar-aurora'
      const brand = BRAND_ACCENT[scheme]
      expect(paletteFor(scheme, id).accentSolid).toBe(brand.accentSolid)
      expect(desktopTheme(scheme, id).accentSolid).toBe(brand.accentSolid)
      expect(mobileAppearance(scheme === 'dark', id).primaryBtn.backgroundColor).toBe(brand.accentSolid)
      expect(themeSwatches(scheme)[0]).toMatchObject({ id, isDefault: true, accentSolid: brand.accentSolid, cursorHex: brand.hex.accentSolid })
      const other = themeOptions(scheme).find(o => o.value !== id)!.value
      expect(paletteFor(scheme, other).accentSolid).toBe(catalogPalette(scheme, other).accentSolid)
      expect(themeSwatches(scheme).find(sw => sw.id === other)!.accentSolid).toBe(catalogPalette(scheme, other).accentSolid)
    }
  })

  it('keeps the teal readable: accent text, and the ink on a filled button', () => {
    for (const scheme of ['light', 'dark'] as const) {
      const p = paletteFor(scheme, null)
      for (const surface of [p.backgroundHex, p.surfaceRaised, p.terminalBackground])
        expect(colorContrastRatio(p.accent, surface)).toBeGreaterThanOrEqual(4.5)
      expect(colorContrastRatio(p.accentOnSolid, p.accentSolid)).toBeGreaterThanOrEqual(4.5)
    }
    expect(colorContrastRatio('#ffffff', BRAND_TINT_HEX)).toBeGreaterThanOrEqual(4.5)
  })

  it('keeps every status word on the phone readable in all 41 themes', () => {
    const tones = ['good', 'alert', 'waiting'] as const
    for (const scheme of ['light', 'dark'] as const) {
      for (const option of themeOptions(scheme)) {
        const theme = mobileAppearance(scheme === 'dark', option.value)
        const surfaces = [theme.canvas.backgroundColor, theme.card.backgroundColor]
        for (const tone of tones) {
          const color = mobileToneText(theme, tone).color
          const chip = mobileToneChip(theme, tone).backgroundColor
          for (const surface of surfaces)
            expect(colorContrastRatio(color, chip, surface)).toBeGreaterThanOrEqual(4.5)
        }
        for (const surface of surfaces) {
          expect(colorContrastRatio(theme.accentText.color, surface)).toBeGreaterThanOrEqual(4.5)
          expect(colorContrastRatio(theme.text.color, surface)).toBeGreaterThanOrEqual(4.5)
        }
      }
    }
  })

  it('opens the phone on the CommsHQ pair, whatever the saved ID', () => {
    expect(mobileAppearance(false, null).palette.id).toBe('sunlit-parchment')
    expect(mobileAppearance(true, 'retired-theme').palette.id).toBe('polar-aurora')
  })

  it('moves a status colour toward the text colour only as far as it must', () => {
    expect(ensureReadableStatusColor('#000000', '#000000', ['#ffffff'])).toBe('#000000')
    const nudged = ensureReadableStatusColor('#ffdd00', '#111111', ['#ffffff'])
    expect(nudged).not.toBe('#ffdd00')
    expect(colorContrastRatio(nudged, '#ffffff')).toBeGreaterThanOrEqual(4.6)
  })
})
