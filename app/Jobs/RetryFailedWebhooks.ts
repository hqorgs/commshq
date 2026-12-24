import { job, Job } from '@stacksjs/queue'
import { buryDeadWebhookEvents, strandedWebhookEvents } from '../Support/webhookQueue'

export default new Job({
  name: 'RetryFailedWebhooks',
  description: 'Queues verified webhook events that were never picked up, or whose worker died or gave up',
  queue: 'scheduler',
  tries: 3,
  backoff: [30, 120],
  async handle() {
    const buried = await buryDeadWebhookEvents()
    const events = await strandedWebhookEvents()
    for (const event of events)
      await job('ProcessWebhookEvent', event).onQueue('integrations').dispatch()
    return { queued: events.length, buried }
  },
})
