import { Job } from '@stacksjs/queue'
import { drainPendingBulkSends } from '../Infra/sending'

export default new Job({
  name: 'DrainBulkSends',
  description: 'Releases queued bulk send items paced by each sending cluster rolling capacity',
  queue: 'mail',
  tries: 3,
  backoff: [15, 60],

  async handle() {
    return drainPendingBulkSends(250)
  },
})
