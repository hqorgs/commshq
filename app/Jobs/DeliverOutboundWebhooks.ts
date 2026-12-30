import { Job } from '@stacksjs/queue'
import { deliverPendingWebhooks } from '../Infra/observability'

export default new Job({
  name: 'DeliverOutboundWebhooks',
  description: 'Delivers pending outbound email event webhooks with 35h exponential backoff and 8-failure canary circuit breaker',
  queue: 'webhooks',
  tries: 3,
  backoff: [30, 120],

  async handle() {
    return deliverPendingWebhooks(100)
  },
})
