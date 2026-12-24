import { Action } from '@stacksjs/actions/runtime'

/**
 * The update feed of the native Mac app (`macos.updates` in config/desktop.ts).
 *
 * The framework's own feed answers for the web view app. The manifest here is
 * signed by the releaser, so nothing this server says can make an app accept
 * an update that was not.
 */
export default new Action({
  name: 'NativeUpdateFeedAction',
  description: 'Serves the signed update manifest of the native Mac app.',
  method: 'GET',

  async handle(request: RequestInstance) {
    const { answerUpdateFeed } = await import('@stacksjs/desktop-build/update-feed')
    const channel = request.get('channel')
    const current = request.get('current')
    return answerUpdateFeed({
      app: 'macos',
      platform: String(request.getParam('platform') ?? ''),
      architecture: String(request.getParam('arch') ?? ''),
      channel: typeof channel === 'string' ? channel : null,
      currentVersion: typeof current === 'string' ? current : null,
    })
  },
})
