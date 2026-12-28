import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { log } from '@stacksjs/logging'
import { isUniqueViolation } from '@stacksjs/orm'
import { job } from '@stacksjs/queue'
import { response } from '@stacksjs/router'
import { verifyTwilioWebhook } from '@stacksjs/sms'
import WebhookEndpoint from '../../Models/WebhookEndpoint'
import WebhookEvent from '../../Models/WebhookEvent'
import { providerSignatureHeader, verifyHmac, verifyStripeSignature } from '../../Support/webhookSignatures'
import { signedUrl, twilioComplianceXml } from '../../Support/twilioCompliance'
import { woocommerceEventId } from '../../Support/webhookPayload'

const SUPPORTED_PROVIDERS = ['twilio', 'stripe', 'shopify', 'woocommerce', 'mail', 'generic'] as const
type WebhookProvider = typeof SUPPORTED_PROVIDERS[number]

function isWebhookProvider(value: string): value is WebhookProvider {
  return (SUPPORTED_PROVIDERS as readonly string[]).includes(value)
}

function eventId(provider: string, headers: Headers, payload: Record<string, any>): string {
  if (provider === 'shopify') return headers.get('x-shopify-webhook-id') || String(payload.id || '')
  if (provider === 'woocommerce') return woocommerceEventId(headers.get('x-wc-webhook-source'), headers.get('x-wc-webhook-topic'), payload, headers.get('x-wc-webhook-delivery-id'))
  if (provider === 'mail') return headers.get('x-mail-event-id') || String(payload.id || payload.messageId || '')
  if (provider === 'twilio') return [payload.MessageSid || payload.SmsSid || '', payload.MessageStatus].filter(Boolean).join(':')
  return String(payload.id || headers.get('x-commshq-event-id') || '')
}

function eventType(provider: string, headers: Headers, payload: Record<string, any>): string {
  if (provider === 'shopify') return headers.get('x-shopify-topic') || 'unknown'
  if (provider === 'woocommerce') return headers.get('x-wc-webhook-topic') || 'unknown'
  if (provider === 'twilio') return String(payload.MessageStatus ? `sms.${payload.MessageStatus}` : 'sms.inbound')
  return String(payload.type || headers.get('x-mail-event-type') || 'unknown')
}

function parsedBody(raw: string, contentType: string): Record<string, any> {
  if (contentType.includes('application/x-www-form-urlencoded'))
    return Object.fromEntries(new URLSearchParams(raw))
  const value = JSON.parse(raw)
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError('Webhook body must be an object')
  return value
}

function signatureIsValid(provider: string, requestUrl: string, raw: string, body: Record<string, any>, headers: Headers, secret: string): boolean {
  const signature = providerSignatureHeader(provider, headers)
  if (provider === 'stripe') return verifyStripeSignature(raw, signature, secret)
  if (provider === 'twilio') return verifyTwilioWebhook(signedUrl(requestUrl), body, signature, secret)
  if (provider === 'shopify' || provider === 'woocommerce') return verifyHmac(raw, signature, secret, 'base64')
  return verifyHmac(raw, signature, secret)
}

function accepted(provider: string, payload: Record<string, any>, duplicate: boolean): Response {
  if (provider === 'twilio' && !payload.MessageStatus) {
    return response.xml(twilioComplianceXml(String(payload.Body || ''), !!payload.OptOutType), 200, {
      'Cache-Control': 'no-store',
    })
  }

  return response.json({ accepted: true, duplicate }, 202)
}

export default new Action({
  name: 'Ingest Webhook',
  description: 'Verifies, deduplicates, stores, and queues provider events',
  method: 'POST',
  async handle(request: RequestInstance) {
    const provider = String(request.getParam('provider') || '').toLowerCase()
    const endpointKey = String(request.getParam('endpoint') || '')
    if (!isWebhookProvider(provider) || !endpointKey)
      return response.json({ error: 'Webhook endpoint not found' }, 404)

    const endpoint = await WebhookEndpoint.where('uuid', endpointKey).where('provider', provider).first()
    if (!endpoint || endpoint.status !== 'active' || endpoint.direction !== 'inbound')
      return response.json({ error: 'Webhook endpoint not found' }, 404)

    const MAX_WEBHOOK_BYTES = 1024 * 1024
    const declaredLen = Number(request.headers.get('content-length') || 0)
    if (declaredLen > MAX_WEBHOOK_BYTES)
      return response.json({ error: 'Webhook payload too large' }, 413)

    let raw = ''
    let payload: Record<string, any>
    try {
      const source = (request as any).bodyUsed && typeof (request as any).clone === 'function' ? (request as any).clone() : request
      raw = await source.text()
      if (Buffer.byteLength(raw, 'utf8') > MAX_WEBHOOK_BYTES)
        return response.json({ error: 'Webhook payload too large' }, 413)
      payload = parsedBody(raw, request.headers.get('content-type') || '')
    }
    catch {
      return response.json({ error: 'Invalid webhook payload' }, 400)
    }

    if (!signatureIsValid(provider, request.url, raw, payload, request.headers, String(endpoint.encryptedSecret || '')))
      return response.json({ error: 'Invalid webhook signature' }, 401)

    const providerEventId = eventId(provider, request.headers, payload)
    if (!providerEventId) return response.json({ error: 'Provider event id is required' }, 422)

    // Per endpoint, since an id is only unique to whoever sent it.
    const existing = await WebhookEvent.where('webhook_endpoint_id', endpoint.id).where('providerEventId', providerEventId).first()
    if (existing) return accepted(provider, payload, true)

    let stored: { id: number }
    try {
      stored = await WebhookEvent.forceCreate({
        team_id: Number(endpoint.team_id),
        webhook_endpoint_id: endpoint.id,
        provider,
        providerEventId,
        type: eventType(provider, request.headers, payload),
        status: 'received',
        payload: JSON.stringify(payload),
        signatureVerified: true,
        attempts: 0,
      }) as { id: number }
    }
    catch (error) {
      // Two deliveries of one event at the same moment: the other is stored.
      if (isUniqueViolation(error)) return accepted(provider, payload, true)
      throw error
    }

    try {
      await job('ProcessWebhookEvent', { eventId: Number(stored.id), teamId: Number(endpoint.team_id) })
        .onQueue('integrations')
        .dispatch()
    }
    catch (error) {
      // It is stored, so it is accepted: RetryFailedWebhooks queues what was
      // received and never picked up. Failing here would have the provider send
      // it again, only to be told it is a duplicate.
      log.error(`[webhook] event ${stored.id} is stored but could not be queued: ${error instanceof Error ? error.message : String(error)}`)
    }

    return accepted(provider, payload, false)
  },
})
