import type { DesktopConfig } from '@stacksjs/types'
import process from 'node:process'

const envVars = typeof Bun !== 'undefined' ? Bun.env : process.env

/**
 * CommsHQ native desktop application (Craft + STX).
 *
 * - `macos`: Pure native Craft AppKit host (`resources/native/desktop/Main.stx`)
 *   for Mac App Store & TestFlight (`org.commshq.app`).
 * - `webview`: Cross-platform Craft WKWebView / WebView2 / WebKitGTK desktop
 *   agent for Pantry & direct distribution.
 */
const config: DesktopConfig = {
  macos: {
    appName: 'CommsHQ',
    bundleId: 'org.commshq.app',
    teamId: envVars.APPLE_TEAM_ID || '3JJRNQW6B7',
    version: envVars.MACOS_APP_VERSION || '1.0.0',
    buildNumber: envVars.APPLE_BUILD_NUMBER || '4',
    minimumSystemVersion: '13.0',
    category: 'public.app-category.developer-tools',
    url: envVars.COMMSHQ_URL || 'https://commshq.org',
    nativeScreens: ['Main', 'Settings'],
    nativeScreensDir: 'resources/native/desktop',
    initialScreen: 'Main',
    ...(envVars.DESKTOP_DISTRIBUTION === 'app-store' || envVars.MACOS_NATIVE_AGENT === '0'
      ? {}
      : {
          agent: {
            entry: 'app/Desktop/NativeAgent.ts',
            appRoutes: false,
            port: 47902,
          },
        }),
    urlSchemes: ['commshq'],
    updates: {
      feedUrl: 'https://commshq.org/api/updates',
      publicKeys: {
        main: 'ed25519-public:MCowBQYDK2VwAyEA4fHKlPkqhRApiA9SzsyO3W3Y2nzvuq_rY4QoVTECTvc',
      },
      channel: 'stable',
      disk: 'local',
      checkEveryHours: 12,
    },
    window: { width: 1220, height: 780, minWidth: 920, minHeight: 580, titlebarStyle: 'transparent', trafficLights: [16, 16] },
    icon: 'resources/desktop/icon.png',
    // @stacksjs/types declares macos.assets only from 0.75.883; this app still
    // installs 0.75.832. Delete this line when Stacks is upgraded.
    // @ts-expect-error not in MacosDesktopConfig before 0.75.883
    assets: { sidebar: 'resources/desktop/sidebar', 'launch-lockup.png': 'resources/desktop/launch-lockup.png' },
    sandbox: true,
    privacy: {
      tracking: false,
      collectedDataTypes: [],
      accessedApiTypes: [
        {
          type: 'NSPrivacyAccessedAPICategoryUserDefaults',
          reasons: ['CA92.1'],
        },
      ],
    },
  },
  webview: {
    appName: 'CommsHQ',
    appId: 'org.commshq.desktop',
    version: '1.0.0',
    description: 'Native email deliverability, sender domain trust, and audience quota dashboard for CommsHQ.',
    homepage: 'https://commshq.org',
    icon: 'resources/desktop/icon.png',
    window: {
      title: 'CommsHQ',
      width: 1280,
      height: 820,
      titlebarHidden: true,
      arguments: [
        '--frame-autosave', 'commshq-main',
        '--persistent-storage',
        '--no-web-chrome-controls',
        '--web-sidebar-material',
        '--web-sidebar-width', '224',
      ],
    },
    agent: {
      entry: 'app/Desktop/Agent.ts',
      views: 'resources/desktop',
    },
    urlSchemes: ['commshq'],
    updates: {
      feedUrl: 'https://commshq.org/api/updates',
      publicKeys: {
        main: 'ed25519-public:MCowBQYDK2VwAyEA4fHKlPkqhRApiA9SzsyO3W3Y2nzvuq_rY4QoVTECTvc',
      },
      channel: 'stable',
      disk: 'local',
      checkEveryHours: 12,
    },
    macos: {
      bundleId: 'org.commshq.desktop',
      minimumSystemVersion: '15.0',
      category: 'public.app-category.developer-tools',
    },
    linux: {
      categories: ['Development', 'Network'],
    },
  },
}

export default config
