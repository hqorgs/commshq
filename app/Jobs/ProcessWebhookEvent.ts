import { log } from '@stacksjs/logging'
import { Job } from '@stacksjs/queue'
import CommerceConnection from '../Models/CommerceConnection'
import CommerceEvent from '../Models/CommerceEvent'
import WebhookEvent from '../Models/WebhookEvent'
import { recordPurchase } from '../Support/commerceAttribution'
import { closeCartForOrder, recordCheckout } from '../Support/commerceCarts'
import type { StoreProvider } from '../Support/commerceStores'
import { ensureSuppressed } from '../Support/consentLedger'
import { normalizePhone } from '../Support/deliveryPolicy'
import { smsIntent, smsOptIn, smsOptOut } from '../Support/smsConsent'
import { commerceAmount, commerceEventType, objectPayload, webhookRecipient } from '../Support/webhookPayload'
import { claimWebhookEvent, WEBHOOK_MAX_ATTEMPTS } from '../Support/webhookQueue'

interface ProcessWebhookPayload {
  eventId: number
  teamId: number
}

export default new Job({
  name: 'ProcessWebhookEvent',
  description: 'Normalizes verified provider events and applies compliance state',
  queue: 'integrations',
  tries: WEBHOOK_MAX_ATTEMPTS,
  backoff: [15, 60, 300, 900],

  async handle(input: ProcessWebhookPayload) {
    const attempt = await claimWebhookEvent(input.eventId, input.teamId)
    const event = attempt === null ? undefined : await WebhookEvent.where('id', input.eventId).where('team_id', input.teamId).first()
    if (attempt === null || !event) return { skipped: true }

    try {
      const payload = objectPayload(event.payload)
      const recipient = webhookRecipient(payload)

      if (event.provider === 'twilio' && !payload.MessageStatus) {
        const { intent, keyword } = smsIntent(String(payload.Body || ''))
        const phone = normalizePhone(payload.From)
        if (phone && intent === 'opt-out')
          await smsOptOut(input.teamId, phone, String(event.providerEventId), String(keyword))
        else if (phone && intent === 'opt-in')
          await smsOptIn(input.teamId, phone, String(event.providerEventId), String(keyword))
      }

      if (event.provider === 'mail' && ['bounce', 'complaint'].some(kind => String(event.type).includes(kind))) {
        await ensureSuppressed({
          teamId: input.teamId,
          channel: 'email',
          recipient,
          reason: String(event.type).includes('complaint') ? 'complaint' : 'bounce',
          source: 'owned_mail',
        })
      }

      if (['shopify', 'woocommerce'].includes(String(event.provider))) {
        // The guard above is pinned word for word by tests/Unit/CommerceQuery.test.ts,
        // so the narrowing to the column's type happens here.
        const storeProvider = String(event.provider) as StoreProvider
        const connection = await CommerceConnection.where('team_id', input.teamId).where('provider', storeProvider).where('status', 'active').first()
        if (!connection) throw new Error(`No active ${event.provider} connection for team ${input.teamId}`)
        const type = commerceEventType(event.provider, event.type, payload)
        if (type === 'cart') {
          await recordCheckout(input.teamId, Number(connection.id), payload)
        }
        else if (type) {
          const existing = await CommerceEvent.where('commerce_connection_id', connection.id).where('externalId', event.providerEventId).first()
          const recorded = existing ?? await CommerceEvent.forceCreate({
            team_id: input.teamId,
            commerce_connection_id: connection.id,
            externalId: event.providerEventId,
            type,
            ...commerceAmount(event.provider, type, payload),
            payload: JSON.stringify(payload),
            occurredAt: String(payload.created_at || new Date().toISOString()),
          })
          // On a retry too: matching, crediting and closing the cart are
          // idempotent, and a pass that died part way would otherwise skip them.
          if (type === 'order_created')
            await closeCartForOrder(input.teamId, Number(connection.id), payload)
          await recordPurchase(input.teamId, Number(recorded.id))
        }
        // Any other topic is accepted and left alone: see `commerceEventType`.
      }

      await WebhookEvent.forceUpdate(event.id, { status: 'processed', processedAt: new Date().toISOString(), error: null })
      return { processed: true }
    }
    catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      await WebhookEvent.forceUpdate(event.id, { status: attempt >= WEBHOOK_MAX_ATTEMPTS ? 'dead_lettered' : 'failed', error: message })
      log.error(`[webhook] event ${event.id} failed: ${message}`)
      throw error
    }
  },
})
