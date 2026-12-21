import { describe, expect, it } from 'bun:test'
import { defaultThemes, desktopTheme, paletteFor, themeOptions } from '../../resources/native/desktop/appearance'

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
})
