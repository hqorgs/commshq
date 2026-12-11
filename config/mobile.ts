import type { MobileConfig } from '@stacksjs/types'

export default {
  ios: {
    appName: 'CommsHQ',
    bundleId: 'org.commshq.app',
    version: '1.0.0',
    buildNumber: '1',
    deploymentTarget: '16.0',
    // Reuse the deployed application and its persistent, httpOnly session.
    // Keep release builds independent of the local development APP_URL.
    renderer: 'web',
    url: 'https://commshq.org/login',
    teamId: process.env.APPLE_TEAM_ID || '3JJRNQW6B7',
    testFlightDelivery: 'upload',
    testFlightGroups: ['Team'],
    appIcon: 'resources/app-icons/commshq-ios.png',
    appearance: 'system',
    backgroundColor: '#faf8f5',
    backgroundColorDark: '#171614',
    tintColor: '#bd3e2e',
    trustedOrigins: ['https://commshq.org'],
    urlSchemes: ['commshq'],
    swipeBack: 'router',
    requestTimeoutSeconds: 15,
    deviceFamilies: ['iphone'],
    orientations: ['portrait'],
    capabilities: {
      // Enable native services when the product actually calls them.
    },
  },
} satisfies MobileConfig
