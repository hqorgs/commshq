import type { NativeNode, NativeScreen, NativeScreenOptions } from '@stacksjs/stx/native/testing'
import { compileNativeBundle } from '@stacksjs/stx/native'
import { mountNativeScreen, status } from '@stacksjs/stx/native/testing'
import { afterEach, beforeAll, describe, expect, it } from 'bun:test'
import { resolve } from 'node:path'
import { mobileAppearance, paletteFor, themeOptions } from '../../resources/native/desktop/appearance'

const root = resolve(import.meta.dir, '../..')
const files = {
  Main: 'resources/native/desktop/Main.stx',
  Settings: 'resources/native/desktop/Settings.stx',
  Overview: 'resources/native/mobile/Overview.stx',
  Quotas: 'resources/native/mobile/Quotas.stx',
  Domains: 'resources/native/mobile/Domains.stx',
  MobileSettings: 'resources/native/mobile/Settings.stx',
}
const code: Record<string, string> = {}

beforeAll(async () => {
  for (const [name, file] of Object.entries(files))
    code[name] = (await compileNativeBundle({ root, screens: { [name]: resolve(root, file) }, initialScreen: name, minify: true })).code
}, 30_000)

let screen: NativeScreen | null = null
afterEach(() => {
  screen?.unmount()
  screen = null
})

const PROFILES = 'commshq.native.profiles.v1'
const two = {
  storage: {
    [PROFILES]: JSON.stringify({
      activeId: 'a',
      profiles: [
        { id: 'a', name: 'Shop', url: 'https://commshq.org', source: 'saved', createdAt: '' },
        { id: 'b', name: 'Studio', url: 'https://commshq.org', source: 'saved', createdAt: '' },
      ],
    }),
  },
  secureStorage: { 'commshq.readKey.a': 'chq_read_a', 'commshq.readKey.b': 'chq_read_b' },
}
const report = {
  workspace: { id: '1', name: 'Shop' },
  sent: 400,
  delivered: 380,
  bounced: 20,
  suppressed: 0,
  contacts: 12,
  activeContacts: 11,
  deliveryRate: 95,
  bounceRate: 5,
  domains: [{ domain: 'shop.test', status: 'verified', verifiedAt: '2026-12-01T10:00:00.000Z', lastCheckedAt: null }],
  recentSends: [{ id: '1', from: 'hi@shop.test', subject: 'Welcome', status: 'bounced', recipientCount: 1, authenticated: true, createdAt: '2026-12-01T10:00:00.000Z' }],
}
const usage = [{ meter: 'emails', used: 400, limit: 1000 }]

function open(name: string, options: NativeScreenOptions = {}): NativeScreen {
  screen = mountNativeScreen(code[name]!, name, {
    platform: name === 'Main' || name === 'Settings' ? 'macos' : 'ios',
    capabilities: ['desktop', 'storage', 'secureStorage'],
    reducedMotion: true,
    native: () => ({}),
    api: path => (path.includes('/usage') ? usage : report),
    ...two,
    ...options,
  })
  return screen
}
const has = (text: string): boolean => screen!.texts().some(t => t.includes(text))
const labelled = (label: string): NativeNode | undefined => screen!.all().find(n => String(n.props.accessibilityLabel ?? '').startsWith(label))

describe('the Mac window', () => {
  it('shows what the server reported', async () => {
    open('Main')
    await screen!.waitFor(() => has('95%'), 'the delivery rate')
    expect(has('HEALTHY')).toBe(true)
    expect(has('400 / 1.0k')).toBe(true)
  })

  it('shows no figures, and no praise, when the summary fails', async () => {
    open('Main', { api: path => (path.includes('/usage') ? usage : status(500, {})) })
    await screen!.waitFor(() => has('HTTP 500'), 'the failure')
    expect(has('NOT LOADED')).toBe(true)
    expect(has('100%')).toBe(false)
    expect(has('EXCELLENT')).toBe(false)
  })

  it('drops the last workspace\'s figures when another is opened', async () => {
    let answer = true
    open('Main', { api: path => (answer ? (path.includes('/usage') ? usage : report) : new Promise(() => {})) })
    await screen!.waitFor(() => has('95%'), 'the first workspace')
    answer = false
    screen!.press(screen!.byTestID('project-switcher')!)
    await screen!.waitFor(() => !!labelled('Studio'), 'the switcher')
    screen!.press(labelled('Studio')!)
    await screen!.waitFor(() => has('LOADING'), 'the switch')
    expect(has('95%')).toBe(false)
  })
})

describe('the interface settings', () => {
  it('change the window: hints, row height, tint and appearance', async () => {
    open('Main')
    await screen!.waitFor(() => has('95%'), 'the window')
    const nav = (): NativeNode => screen!.byTestID('nav-overview')!
    const before = nav().style.height
    expect(has('⌘1')).toBe(false)
    const tell = (change: object): void => screen!.craftEvent('craftDesktopMessage', { from: 'settings', message: { type: 'commshq:theme', scheme: 'light', id: 'sunlit-parchment', ...change } })
    tell({ shortcutHintMode: 'always', compactSidebar: true })
    await screen!.waitFor(() => has('⌘1'), 'the hints')
    expect(nav().style.height).toBeLessThan(before)
    const color = nav().style.backgroundColor
    tell({ appearanceMode: 'dark' })
    await screen!.waitFor(() => nav().style.backgroundColor !== color, 'the dark theme')
  })
})

describe('the settings window', () => {
  it('shows the code the approval page asks for', async () => {
    open('Settings', {
      params: { pane: 'connect' },
      api: () => ({ code: 'request-code', confirmCode: '4821', approveUrl: 'https://commshq.org/cli/connect?code=request-code' }),
    })
    await screen!.waitFor(() => !!labelled('Sign In with Browser'), 'the button')
    screen!.press(labelled('Sign In with Browser')!)
    await screen!.waitFor(() => has('4821'), 'the code')
    expect(has('request-code')).toBe(false)
  })
})

describe('the phone screens', () => {
  it('show a failed report as not loaded', async () => {
    open('Overview', { api: () => status(500, {}) })
    await screen!.waitFor(() => has('HTTP 500'), 'the failure')
    expect(has('Recent sends are not loaded.')).toBe(true)
  })
  it('list meters and domains', async () => {
    open('Quotas')
    await screen!.waitFor(() => has('Emails'), 'the meters')
    screen!.unmount()
    open('Domains')
    await screen!.waitFor(() => has('shop.test'), 'the domains')
    expect(has('Verified')).toBe(true)
  })
})

describe('the phone appearance', () => {
  const canvas = (id: string): string | undefined => screen!.byTestID(id)?.style.backgroundColor as string | undefined
  const bg = (scheme: 'light' | 'dark', id: string): string => paletteFor(scheme, id).backgroundHex
  const darkTheme = themeOptions('dark').find(o => o.value !== 'polar-aurora')!.value
  const otherDark = themeOptions('dark').find(o => o.value !== 'polar-aurora' && o.value !== darkTheme)!.value

  it('offers all 41 themes and marks the CommsHQ pair', async () => {
    open('MobileSettings')
    await screen!.waitFor(() => !!screen!.byTestID('mobile-swatch-sunlit-parchment'), 'the swatches')
    const swatches = screen!.all().filter(n => String(n.props.testID ?? '').startsWith('mobile-swatch-'))
    expect(swatches).toHaveLength(41)
    expect(labelled('Sunlit Parchment, CommsHQ default')).toBeDefined()
    expect(labelled('Polar Aurora, CommsHQ default')).toBeDefined()
    expect(canvas('mobile-settings-root')).toBe(bg('light', 'sunlit-parchment'))
  })

  it('repaints and saves a chosen mode and theme', async () => {
    open('MobileSettings')
    await screen!.waitFor(() => !!screen!.byTestID('mobile-appearance-dark'), 'the modes')
    screen!.press(screen!.byTestID('mobile-appearance-dark')!)
    await screen!.waitFor(() => canvas('mobile-settings-root') === bg('dark', 'polar-aurora'), 'the dark default')
    screen!.press(screen!.byTestID(`mobile-swatch-${darkTheme}`)!)
    await screen!.waitFor(() => canvas('mobile-settings-root') === bg('dark', darkTheme), 'the chosen theme')
    expect(String(screen!.stored['commshq.desktop.appearanceMode'])).toBe('dark')
    expect(String(screen!.stored['commshq.desktop.theme.dark'])).toBe(darkTheme)
  })

  it('opens another tab on the saved look and reads it again when shown', async () => {
    open('Overview', { storage: { ...two.storage, 'commshq.desktop.appearanceMode': 'dark', 'commshq.desktop.theme.dark': darkTheme } })
    await screen!.waitFor(() => canvas('mobile-overview-root') === bg('dark', darkTheme), 'the saved theme')
    screen!.stored['commshq.desktop.theme.dark'] = otherDark
    screen!.appear()
    await screen!.waitFor(() => canvas('mobile-overview-root') === bg('dark', otherDark), 'the theme picked elsewhere')
  })

  it('falls back to the CommsHQ default for a theme the catalog no longer has', async () => {
    open('Overview', { storage: { ...two.storage, 'commshq.desktop.theme.light': 'retired-theme' } })
    await screen!.waitFor(() => !!screen!.byTestID('mobile-overview-root'), 'the screen')
    expect(canvas('mobile-overview-root')).toBe(bg('light', 'sunlit-parchment'))
  })

  it('names a status in words and tints it to match', async () => {
    open('Overview')
    await screen!.waitFor(() => has('Bounced'), 'the send')
    const word = screen!.find(n => n.props.text === 'Bounced' || n.children.includes('Bounced'))
    expect(word?.style.color).toBe(mobileAppearance(false).dangerText.color)
  })
})

// AppKit offers a control to VoiceOver only when it is named.
describe('every control of the Mac windows has a name', () => {
  for (const name of ['Main', 'Settings'] as const) {
    it(name, async () => {
      const source = (await Bun.file(resolve(root, files[name])).text()).split('</script>')[1]!
      const controls = source.match(/<(?:Pressable|DesktopSidebarItem|TextInput|Switch|Picker)\b(?:[^>"]|"[^"]*")*>/g) ?? []
      expect(controls.length).toBeGreaterThan(20)
      expect(controls.filter(tag => !tag.includes('ccessibilityLabel='))).toEqual([])
    })
  }
})

it('the desktop apps open pages the dashboard has', async () => {
  const sources = await Promise.all(['resources/native/desktop/Main.stx', 'resources/native/desktop/Settings.stx', 'resources/desktop/index.stx', 'resources/desktop/settings.stx'].map(file => Bun.file(resolve(root, file)).text()))
  for (const source of sources) {
    const links = (source.match(/[}'"]\/dashboard[\w/]*/g) ?? []).map(link => link.slice(1))
    expect(links.length).toBeGreaterThan(0)
    expect(links.filter(link => link !== '/dashboard/commshq')).toEqual([])
  }
  for (const [, page] of sources.join('').matchAll(/ashboardUrl\(\) \+ '\/(\w+)'/g))
    expect(await Bun.file(resolve(root, `resources/views/dashboard/commshq/${page}.stx`)).exists()).toBe(true)
})
