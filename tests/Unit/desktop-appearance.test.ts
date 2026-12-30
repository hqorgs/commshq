import { describe, expect, it } from 'bun:test'
import { colorContrastRatio, defaultThemes, desktopTheme, ensureReadableStatusColor, mobileAppearance, mobileToneChip, mobileToneText, paletteFor, themeOptions } from '../../resources/native/desktop/appearance'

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

  it('defaults to CommsHQ distinct Peach Veranda / Ember Hollow pair', () => {
    expect(defaultThemes).toEqual({ light: 'peach-veranda', dark: 'ember-hollow' })
    expect(paletteFor('light', null).id).toBe('peach-veranda')
    expect(paletteFor('dark', 'missing').id).toBe('ember-hollow')
    expect(paletteFor('light', 'ember-hollow').id).toBe('peach-veranda')
    expect(paletteFor('dark', 'peach-veranda').id).toBe('ember-hollow')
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
    expect(mobileAppearance(false, null).palette.id).toBe('peach-veranda')
    expect(mobileAppearance(true, 'retired-theme').palette.id).toBe('ember-hollow')
  })

  it('moves a status colour toward the text colour only as far as it must', () => {
    expect(ensureReadableStatusColor('#000000', '#000000', ['#ffffff'])).toBe('#000000')
    const nudged = ensureReadableStatusColor('#ffdd00', '#111111', ['#ffffff'])
    expect(nudged).not.toBe('#ffdd00')
    expect(colorContrastRatio(nudged, '#ffffff')).toBeGreaterThanOrEqual(4.6)
  })
})
