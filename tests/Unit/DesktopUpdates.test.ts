import { describe, expect, it } from 'bun:test'
import desktop from '../../config/desktop'

describe('desktop updates', () => {
  it('gives each Mac app a feed and a folder of its own', () => {
    const web = desktop.webview!.updates!
    const native = desktop.macos!.updates!
    expect(native.feedUrl).not.toBe(web.feedUrl)
    expect(native.prefix ?? 'desktop-updates').not.toBe(web.prefix ?? 'desktop-updates')
  })
})
