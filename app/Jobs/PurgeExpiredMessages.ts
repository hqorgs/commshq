import { Job } from '@stacksjs/queue'
import { sqlRun } from '../Support/sqlRun'

export default new Job({
  name: 'PurgeExpiredMessages',
  description: 'Purges expired outbound archive messages, expired inbound messages, and stale idempotency records',
  queue: 'scheduler',
  tries: 2,
  backoff: [60],

  async handle() {
    const now = new Date().toISOString()
    await sqlRun('DELETE FROM outbound_messages WHERE expires_at IS NOT NULL AND expires_at <= ?', [now])
    const expiredInbound = await sqlRun('SELECT id FROM inbound_messages WHERE expires_at <= ? LIMIT 500', [now])
    for (const row of expiredInbound) {
      await sqlRun('DELETE FROM inbound_attachments WHERE inbound_message_id = ?', [row.id])
      await sqlRun('DELETE FROM inbound_messages WHERE id = ?', [row.id])
    }
    await sqlRun('DELETE FROM idempotency_records WHERE expires_at <= ?', [now])
    return { purgedInbound: expiredInbound.length }
  },
})
