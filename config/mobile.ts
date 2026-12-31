import type { MobileConfig } from '@stacksjs/types'
import process from 'node:process'

const envVars = typeof Bun !== 'undefined' ? Bun.env : process.env
const mobileUrl = (envVars.MOBILE_URL || '').trim() || 'https://commshq.org'

const nativeScreens = {
  '/': 'Overview',
  '/domains': 'Domains',
  '/quotas': 'Quotas',
  '/settings': 'Settings',
} as const

const tabs = [
  { id: '/', title: 'Overview', symbol: 'paperplane.fill' },
  { id: '/domains', title: 'Domains', symbol: 'checkmark.shield.fill' },
  { id: '/quotas', title: 'Quotas', symbol: 'gauge.with.dots.needle.67percent' },
  { id: '/settings', title: 'Settings', symbol: 'gearshape.fill' },
]

// The system launches on the same backdrop as the native wordmark.
const launchSplash = {
  logo: 'public/brand-mark.svg',
  accent: '#0f7a70',
  size: 82,
  shape: 'none',
} as const

export default {
  ios: {
    appName: 'CommsHQ',
    bundleId: envVars.IOS_BUNDLE_ID || 'org.commshq.app',
    version: envVars.IOS_APP_VERSION || '1.0.0',
    buildNumber: envVars.IOS_BUILD_NUMBER || '3',
    deploymentTarget: '16.0',
    teamId: envVars.APPLE_TEAM_ID || '3JJRNQW6B7',
    testFlightGroups: ['Team'],
    renderer: 'native',
    nativeScreensDir: 'resources/native/mobile',
    nativeScreens,
    tabs,
    url: mobileUrl,
    appearance: 'system',
    darkMode: true,
    backgroundColor: '#f8f2e3',
    backgroundColorDark: '#0b1016',
    // The launch backdrop is the default pair's canvas (Sunlit Parchment, Polar
    // Aurora; resources/native/brand.ts), so nothing flashes before the first
    // screen paints. The tab tint is the icon's teal at the one shade that
    // reads 3:1 on both canvases (3.8:1 cream, 4.5:1 near-black).
    tintColor: '#16897d',
    appIcon: 'resources/desktop/icon-phone.png',
    splash: launchSplash,
    orientations: ['portrait', 'portrait-upside-down', 'landscape-left', 'landscape-right'],
    urlSchemes: ['commshq'],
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
    capabilities: {
      haptics: true,
      share: true,
      secureStorage: true,
      clipboard: true,
      deepLinks: true,
    },
  },
  android: {
    appName: 'CommsHQ',
    packageName: envVars.ANDROID_PACKAGE_NAME || 'org.commshq.app',
    version: envVars.ANDROID_APP_VERSION || '1.0.0',
    versionCode: Number(envVars.ANDROID_VERSION_CODE || '3') || 3,
    minSdk: 26,
    targetSdk: 35,
    renderer: 'native',
    nativeScreensDir: 'resources/native/mobile',
    nativeScreens,
    tabs,
    url: mobileUrl,
    appearance: 'system',
    darkMode: true,
    backgroundColor: '#f8f2e3',
    backgroundColorDark: '#0b1016',
    appIcon: 'resources/desktop/icon-phone.png',
    splash: launchSplash,
    urlSchemes: ['commshq'],
    capabilities: {
      haptics: true,
      share: true,
      secureStorage: true,
      clipboard: true,
      deepLinks: true,
    },
  },
} satisfies MobileConfig
