import { Action } from '@stacksjs/actions/runtime'

/** The files the native Mac app's update feed points to. Public, as the feed is. */
export default new Action({
  name: 'NativeUpdateArtifactAction',
  description: 'Streams a published release file of the native Mac app.',
  method: 'GET',

  async handle(request: RequestInstance) {
    const { answerUpdateArtifact } = await import('@stacksjs/desktop-build/update-feed')
    return answerUpdateArtifact({
      app: 'macos',
      channel: String(request.getParam('channel') ?? ''),
      target: String(request.getParam('target') ?? ''),
      version: String(request.getParam('version') ?? ''),
      file: String(request.getParam('file') ?? ''),
      range: request.headers?.get('range') ?? null,
      method: request.method,
    })
  },
})
