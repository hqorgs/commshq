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
  accent: '#4338ca',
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
    backgroundColor: '#fdf3ec',
    backgroundColorDark: '#171210',
    // The launch backdrop is the default pair's canvas (Peach Veranda, Ember
    // Hollow; resources/native/desktop/appearance.ts), so nothing flashes
    // before the first screen paints, and the tab tint is the brand tint the
    // Mac sidebar uses on that pair.
    tintColor: '#d97706',
    appIcon: 'resources/desktop/icon.png',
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
    backgroundColor: '#fdf3ec',
    backgroundColorDark: '#171210',
    appIcon: 'resources/desktop/icon.png',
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
