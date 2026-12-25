/* eslint-disable */
/**
 * Stacks API client, generated from OpenAPI.
 * Do not edit; run buddy generate:openapi.
 * No imports or dependencies.
 */


export type ApiResult<T> =
  | { ok: true, status: number, data: T, headers: Headers }
  | { ok: false, status: number, error: unknown, headers: Headers }

export interface ClientConfig {
  baseUrl: string
  token?: string
  headers?: Record<string, string>
  fetch?: typeof fetch
}
export interface RequestOptions {
  signal?: AbortSignal
  headers?: Record<string, string>
  /** Select one of the operation's declared request media types. */
  contentType?: string
}
interface Parameter {
  name: string
  in: string
  required: boolean
  group?: string
  style?: string
  explode?: boolean
}
interface BodyDescription { required: boolean, content: string[] }

function parameterValue(input: Record<string, unknown>, parameter: Parameter): unknown {
  const fields = parameter.group ? input[parameter.group] : input
  if (parameter.in === 'header' && fields && typeof fields === 'object') {
    const entries = Object.entries(fields).filter(([key]) => key.toLowerCase() === parameter.name.toLowerCase())
    return entries.at(-1)?.[1]
  }
  return fields && typeof fields === 'object' && Object.hasOwn(fields, parameter.name)
    ? (fields as Record<string, unknown>)[parameter.name] : undefined
}
function scalar(value: unknown): string {
  if (typeof value === 'object' && value !== null) throw new TypeError('Nested parameter values require an explicit supported serialization')
  return String(value)
}
function queryParameter(url: URL, parameter: Parameter, value: unknown): void {
  const style = parameter.style ?? 'form'
  const explode = parameter.explode ?? style === 'form'
  if (style === 'deepObject') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError('deepObject requires an object')
    for (const [key, item] of Object.entries(value)) url.searchParams.append(parameter.name + '[' + key + ']', scalar(item))
  }
  else if (Array.isArray(value)) {
    if (style === 'form' && explode) {
      for (const item of value) url.searchParams.append(parameter.name, scalar(item))
    }
    else url.searchParams.append(parameter.name, value.map(scalar).join(style === 'spaceDelimited' ? ' ' : style === 'pipeDelimited' ? '|' : ','))
  }
  else if (value && typeof value === 'object') {
    if (style !== 'form') throw new TypeError('Object queries require form or deepObject style')
    if (explode) for (const [key, item] of Object.entries(value)) url.searchParams.append(key, scalar(item))
    else url.searchParams.append(parameter.name, Object.entries(value).flatMap(([key, item]) => [key, scalar(item)]).join(','))
  }
  else url.searchParams.append(parameter.name, scalar(value))
}
function simpleParameter(value: unknown, explode: boolean, encode: (value: string) => string): string {
  if (Array.isArray(value)) return value.map(item => encode(scalar(item))).join(',')
  if (value && typeof value === 'object') return Object.entries(value).map(([key, item]) => encode(key) + (explode ? '=' : ',') + encode(scalar(item))).join(',')
  return encode(scalar(value))
}
function buildUrl(config: ClientConfig, route: string, input: Record<string, unknown>, parameters: Parameter[], headers: Headers): string {
  const path = new Map<string, string>()
  for (const parameter of parameters) {
    const value = parameterValue(input, parameter)
    if (value === undefined || value === null) {
      if (parameter.required) throw new TypeError('Missing required ' + parameter.in + ' parameter: ' + parameter.name)
      continue
    }
    if (parameter.in === 'path') {
      const segment = simpleParameter(value, parameter.explode ?? false, encodeURIComponent)
      if (segment === '.' || segment === '..') throw new TypeError('Dot-only path parameters are not allowed')
      path.set(parameter.name, segment)
    }
    else if (parameter.in === 'header') headers.set(parameter.name, simpleParameter(value, parameter.explode ?? false, value => value))
  }
  const filled = route.replace(/\{([^{}]+)\}/g, (_, key: string) => {
    const value = path.get(key)
    if (value === undefined) throw new TypeError('Missing path parameter: ' + key)
    return value
  })
  const url = new URL(filled.replace(/^\/+/, ''), config.baseUrl.endsWith('/') ? config.baseUrl : config.baseUrl + '/')
  for (const parameter of parameters) {
    const value = parameterValue(input, parameter)
    if (parameter.in === 'query' && value !== undefined && value !== null) queryParameter(url, parameter, value)
  }
  return url.toString()
}
function isJson(type: string): boolean { return type === 'application/json' || type.endsWith('+json') }
function mediaType(type: string): string { return type.split(';')[0]!.trim().toLowerCase() }
function requestBody(value: unknown, description: BodyDescription | null, headers: Headers, options?: RequestOptions): BodyInit | undefined {
  if (!description) return undefined
  if (value === undefined) {
    if (description.required) throw new TypeError('Missing required request body')
    return undefined
  }
  const declared = description.content
  const selected = options?.contentType ?? headers.get('content-type') ?? declared.find(isJson) ?? declared[0]
  if (!selected || !declared.some(type => mediaType(type) === mediaType(selected))) throw new TypeError('Request media type is not declared by this operation')
  const type = mediaType(selected)
  headers.set('content-type', selected)
  if (isJson(type)) return JSON.stringify(value)
  if (type === 'application/x-www-form-urlencoded' || type === 'multipart/form-data') {
    if (type === 'multipart/form-data' && value instanceof FormData) { headers.delete('content-type'); return value }
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError('Form bodies require an object')
    if (type === 'application/x-www-form-urlencoded') {
      const form = new URLSearchParams()
      for (const [name, field] of Object.entries(value)) {
        for (const item of Array.isArray(field) ? field : [field]) if (item != null) form.append(name, scalar(item))
      }
      return form.toString()
    }
    const form = new FormData()
    for (const [name, field] of Object.entries(value)) {
      for (const item of Array.isArray(field) ? field : [field]) {
        if (item == null) continue
        form.append(name, item instanceof Blob ? item : typeof item === 'object' ? JSON.stringify(item) : String(item))
      }
    }
    headers.delete('content-type')
    return form
  }
  if (value instanceof Blob || value instanceof ArrayBuffer || ArrayBuffer.isView(value)) return value as BodyInit
  if (typeof value === 'string') return value
  throw new TypeError('Non-JSON request bodies require text or binary data')
}
async function request<T>(config: ClientConfig, method: string, route: string, input: Record<string, unknown>, parameters: Parameter[], description: BodyDescription | null, accept: string, binary: string[], options?: RequestOptions): Promise<ApiResult<T>> {
  const headers = new Headers({ Accept: accept })
  for (const [name, value] of Object.entries(config.headers ?? {})) headers.set(name, value)
  if (config.token) headers.set('authorization', 'Bearer ' + config.token)
  for (const [name, value] of Object.entries(options?.headers ?? {})) headers.set(name, value)
  const url = buildUrl(config, route, input, parameters, headers)
  const body = requestBody(input.body, description, headers, options)
  const response = await (config.fetch ?? fetch)(url, { method, headers, body, signal: options?.signal })
  const type = mediaType(response.headers.get('content-type') ?? '')
  let parsed: unknown
  if (method === 'HEAD' || response.status === 204 || response.status === 205) parsed = null
  else if (binary.includes(type)) parsed = await response.blob()
  else {
    const text = await response.text()
    // Keep malformed JSON available as evidence, without parsing other media as JSON.
    if (!text.length) parsed = type.startsWith('text/') ? '' : null
    else if (isJson(type)) { try { parsed = JSON.parse(text) } catch { parsed = text } }
    else parsed = text
  }
  return response.ok
    ? { ok: true, status: response.status, data: parsed as T, headers: response.headers }
    : { ok: false, status: response.status, error: parsed, headers: response.headers }
}

export interface components {
  schemas: {
    "AdInventory": { "id": number; "uuid": string; "name": string; "format": "newsletter" | "web" | "podcast" | "recommendation"; "position": string; "rate": number; "currency": string; "capacity": number; "status": "active" | "paused" | "sold_out" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AdPlacement": { "id": number; "uuid": string; "slot_key": string; "rate": number; "impressions": number; "clicks": number; "status": "reserved" | "approved" | "delivered" | "cancelled"; "team_id"?: number; "advertiser_offer_id"?: number; "campaign_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AdvertiserOffer": { "id": number; "uuid": string; "name": string; "creative": string; "budget": number; "currency": string; "starts_at"?: string; "ends_at"?: string; "status": "draft" | "offered" | "accepted" | "active" | "completed" | "cancelled"; "team_id"?: number; "sponsor_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AiGeneration": { "id": number; "uuid": string; "purpose": "writing" | "segmentation" | "summary" | "optimization" | "recommendation"; "idempotency_key": string; "model": string; "prompt_hash": string; "provenance": string; "output": string; "input_tokens": number; "output_tokens": number; "cost": number; "status": "generating" | "draft" | "approved" | "rejected" | "published" | "failed"; "failure_reason"?: string; "approved_by"?: number; "approved_at"?: string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AppKey": { "id": number; "uuid": string; "kind": "send" | "read"; "hint": string; "created_by"?: number; "last_used_at"?: string; "revoked_at"?: string; "team_id"?: number; "connected_app_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AppSend": { "id": number; "uuid": string; "idempotency_key"?: string; "from_address": string; "authenticated": "domain" | "fallback"; "status": "sent" | "failed" | "sending"; "recipients": string; "suppressed": string; "recipient_count"?: number; "subject": string; "team_id"?: number; "connected_app_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AttributionEvent": { "id": number; "uuid": string; "kind": "visit" | "signup" | "conversion" | "purchase" | "renewal" | "churn"; "source": string; "medium"?: string; "campaign_key"?: string; "revenue"?: number; "currency"?: string; "occurred_at": string; "team_id"?: number; "contact_id"?: number; "commerce_event_id"?: number; "campaign_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Audience": { "id": number; "uuid": string; "name": string; "description"?: string; "channel": "all" | "email" | "sms"; "member_count": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AudienceExport": { "id": number; "uuid": string; "status": "pending" | "processing" | "completed" | "expired" | "failed"; "filters": string; "row_count": number; "completed_at"?: string; "team_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AudienceImport": { "id": number; "uuid": string; "filename": string; "status": "pending" | "validating" | "processing" | "completed" | "failed"; "mapping": string; "total_rows": number; "imported_rows": number; "rejected_rows": number; "completed_at"?: string; "team_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AudienceMembership": { "id": number; "uuid": string; "status": "active" | "pending" | "unsubscribed"; "joined_at": string; "left_at"?: string; "team_id"?: number; "audience_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AudienceTag": { "id": number; "uuid": string; "name": string; "color": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AuditEvent": { "id": number; "uuid": string; "action": string; "subject_type"?: string; "subject_id"?: string; "metadata": string; "ip_address"?: string; "occurred_at": string; "team_id"?: number; "user_id"?: number }
    "Automation": { "id": number; "uuid": string; "name": string; "status": "draft" | "active" | "paused" | "archived"; "version": number; "trigger": string; "graph": string; "published_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AutomationApproval": { "id": number; "uuid": string; "action": string; "payload": string; "status": "pending" | "approved" | "rejected" | "expired" | "cancelled"; "requested_by": number; "decided_by"?: number; "reason"?: string; "expires_at"?: string; "decided_at"?: string; "team_id"?: number; "automation_id"?: number; "automation_run_id"?: number; "automation_step_run_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AutomationDeadLetter": { "id": number; "uuid": string; "node_id": string; "payload": string; "error_class": string; "error_message": string; "attempts": number; "status": "open" | "replaying" | "recovered" | "discarded"; "recovered_by"?: number; "recovered_at"?: string; "team_id"?: number; "automation_id"?: number; "automation_run_id"?: number; "automation_step_run_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AutomationStepRun": { "id": number; "uuid": string; "node_id": string; "type": string; "status": "queued" | "running" | "waiting" | "completed" | "failed" | "dead_lettered" | "cancelled"; "attempt": number; "idempotency_key": string; "input"?: string; "output"?: string; "error"?: string; "available_at"?: string; "started_at"?: string; "completed_at"?: string; "team_id"?: number; "automation_run_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AutomationVersion": { "id": number; "uuid": string; "version": number; "graph": string; "checksum": string; "published_by": number; "published_at": string; "team_id"?: number; "automation_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Campaign": { "id": number; "uuid": string; "name": string; "description"?: string; "type": "email" | "sms" | "push" | "social" | "multi-channel"; "status": "draft" | "scheduled" | "sending" | "sent" | "paused" | "cancelled" | "failed" | "active" | "completed" | "archived"; "status_reason"?: string; "snapshot_at"?: string; "resume_at"?: string; "subject"?: string; "template"?: string; "text"?: string; "content"?: string; "channel_settings"?: string; "segment_definition"?: string; "from_name"?: string; "from_address"?: string; "reply_to"?: string; "timezone": string; "recurrence"?: string; "experiment_metric"?: "open_rate" | "click_rate" | "conversion_rate"; "email_list_id"?: number; "scheduled_at"?: string; "sent_at"?: string; "audience_size"?: number; "sent_count"?: number; "open_rate"?: number; "click_rate"?: number; "conversion_rate"?: number; "budget"?: number; "spent"?: number; "currency": string; "start_date"?: string; "end_date"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CampaignExperiment": { "id": number; "uuid": string; "kind": "subject" | "sender" | "content" | "send_time"; "allocation": string; "winning_metric": "open_rate" | "click_rate" | "conversion_rate" | "revenue"; "status": "draft" | "running" | "evaluating" | "completed" | "cancelled"; "winner_variant_id"?: number; "evaluate_at"?: string; "completed_at"?: string; "team_id"?: number; "campaign_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CampaignRecipient": { "id": number; "uuid": string; "channel": "email" | "sms"; "status": "queued" | "sent" | "delivered" | "failed" | "suppressed" | "cancelled"; "snapshot": string; "scheduled_at"?: string; "team_id"?: number; "campaign_id"?: number; "contact_id"?: number; "campaign_variant_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CommerceCart": { "id": number; "uuid": string; "external_id": string; "status": string; "amount"?: number; "currency"?: string; "item_count"?: number; "last_activity_at": string; "abandoned_at"?: string; "closed_at"?: string; "team_id"?: number; "commerce_connection_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CommerceConnection": { "id": number; "uuid": string; "provider": "stacks" | "shopify" | "woocommerce" | "stripe" | "csv" | "api"; "name": string; "external_account_id"?: string; "status": "pending" | "active" | "error" | "disabled"; "last_synced_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CommerceEvent": { "id": number; "uuid": string; "external_id": string; "type": "product_viewed" | "cart_updated" | "checkout_started" | "order_created" | "order_paid" | "order_fulfilled" | "order_refunded" | "subscription_changed"; "amount"?: number; "currency"?: string; "payload": string; "occurred_at": string; "team_id"?: number; "commerce_connection_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Commission": { "id": number; "uuid": string; "kind": "referral" | "recommendation" | "sponsorship" | "affiliate"; "gross_amount": number; "fee_basis_points": number; "fee_amount": number; "net_amount": number; "currency": string; "status": "pending" | "approved" | "payable" | "paid" | "reversed"; "payable_at"?: string; "paid_at"?: string; "team_id"?: number; "earning_id"?: number; "referral_id"?: number; "recommendation_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ConnectedApp": { "id": number; "uuid": string; "name": string; "name_key": string; "sending_paused_at"?: string; "sending_paused_reason"?: string; "sending_resumed_at"?: string; "from_address"?: string; "created_by"?: number; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Contact": { "id": number; "uuid": string; "email"?: string; "phone"?: string; "first_name"?: string; "last_name"?: string; "status": "active" | "pending" | "unsubscribed" | "suppressed" | "archived"; "source": string; "properties"?: string; "last_engaged_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ContactFieldValue": { "id": number; "uuid": string; "value"?: string; "team_id"?: number; "contact_id"?: number; "custom_field_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ContactIdentity": { "id": number; "uuid": string; "channel": "email" | "sms" | "push" | "external"; "value": string; "verified_at"?: string; "is_primary": boolean; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ContactMerge": { "id": number; "uuid": string; "source_contact_uuid": string; "snapshot": string; "merged_by_user_id": number; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ContactTag": { "id": number; "uuid": string; "source": string; "applied_by"?: number; "team_id"?: number; "contact_id"?: number; "audience_tag_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CustomField": { "id": number; "uuid": string; "name": string; "key": string; "type": "text" | "number" | "boolean" | "date" | "select" | "json"; "options"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "DataRequest": { "id": number; "uuid": string; "type": "access" | "export" | "erasure" | "restriction" | "correction"; "status": "pending" | "verifying" | "processing" | "completed" | "rejected"; "jurisdiction"?: string; "requested_at": string; "completed_at"?: string; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "DataRetentionPolicy": { "id": number; "uuid": string; "kind": "contacts" | "events" | "deliveries" | "analytics" | "audit" | "integrations"; "retention_days": number; "legal_hold": boolean; "jurisdiction"?: string; "status": "active" | "paused"; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "DeliveryAttempt": { "id": number; "uuid": string; "channel": "email" | "sms"; "provider": string; "provider_message_id"?: string; "idempotency_key": string; "attempt": number; "status": "pending" | "sending" | "deferred" | "sent" | "failed" | "dead_lettered"; "retry_class"?: "transient" | "rate_limited" | "permanent" | "suppressed"; "error_code"?: string; "error_message"?: string; "retry_at"?: string; "attempted_at": string; "team_id"?: number; "campaign_recipient_id"?: number; "campaign_send_id"?: number; "created_at"?: string; "updated_at"?: string }
    "DeliveryEvent": { "id": number; "uuid": string; "channel": "email" | "sms" | "push"; "type": "queued" | "sent" | "delivered" | "opened" | "clicked" | "failed" | "bounced" | "complained" | "unsubscribed"; "provider": string; "provider_event_id": string; "delivery_key": string; "payload": string; "occurred_at": string; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Earning": { "id": number; "uuid": string; "source_type": "paid_publication" | "sponsorship" | "recommendation" | "digital_product" | "referral"; "source_id": string; "gross_amount": number; "fee_amount": number; "net_amount": number; "currency": string; "occurred_at": string; "team_id"?: number; "ad_placement_id"?: number; "created_at"?: string; "updated_at"?: string }
    "EmailMessage": { "id": number; "uuid": string; "subject": string; "preheader"?: string; "from_name": string; "from_address": string; "reply_to"?: string; "document": string; "html"?: string; "text"?: string; "revision": number; "team_id"?: number; "campaign_id"?: number; "message_template_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Entitlement": { "id": number; "uuid": string; "key": string; "value": string; "source": "plan" | "override" | "promotion"; "expires_at"?: string; "team_id"?: number; "subscription_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Episode": { "id": number; "uuid": string; "title": string; "slug": string; "summary"?: string; "audio_url": string; "duration_seconds"?: number; "published_at"?: string; "status": "draft" | "scheduled" | "published" | "archived"; "team_id"?: number; "podcast_id"?: number; "created_at"?: string; "updated_at"?: string }
    "FormDefinition": { "id": number; "uuid": string; "name": string; "slug": string; "kind": "inline" | "popup" | "landing_page" | "gated_resource"; "schema_document": string; "double_opt_in": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "site_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string }
    "FormSubmission": { "id": number; "uuid": string; "payload": string; "dedupe_key": string; "source_url"?: string; "status": "accepted" | "confirmed" | "rejected" | "spam"; "team_id"?: number; "form_definition_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "GatedResource": { "id": number; "uuid": string; "name": string; "slug": string; "access": "subscriber" | "paid" | "product" | "segment"; "segment_id"?: number; "content": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "publication_id"?: number; "product_id"?: number; "created_at"?: string; "updated_at"?: string }
    "HqConnectCode": { "id": number; "uuid": string; "app": string; "status": string; "failed_attempts": number; "expires_at": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "IntegrationCredential": { "id": number; "uuid": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "bedrock" | "yelp" | "google_business" | "generic"; "name": string; "last_four"?: string; "rotated_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "LandingPage": { "id": number; "uuid": string; "name": string; "slug": string; "status": "draft" | "scheduled" | "published" | "archived"; "document": string; "seo": string; "published_at"?: string; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "LinkPage": { "id": number; "uuid": string; "title": string; "slug": string; "bio"?: string; "links": string; "theme": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "MessageBlock": { "id": number; "uuid": string; "type": "heading" | "text" | "image" | "button" | "divider" | "product" | "columns" | "footer"; "content": string; "styles"?: string; "position": number; "reusable": boolean; "team_id"?: number; "message_template_id"?: number; "created_at"?: string; "updated_at"?: string }
    "MessageTemplate": { "id": number; "uuid": string; "name": string; "channel": "email" | "sms" | "landing_page"; "subject"?: string; "document": string; "plain_text"?: string; "revision": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "MonitoredProfile": { "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "business_listing" | "social_handle"; "display_name": string; "handle"?: string; "external_id": string; "location_label"?: string; "profile_url"?: string; "status": "active" | "paused" | "unconfigured" | "error"; "poll_interval_minutes": number; "next_poll_at"?: string; "last_polled_at"?: string; "last_mention_at"?: string; "cursor"?: string; "consecutive_failures": number; "last_error"?: string; "team_id"?: number; "integration_credential_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Payout": { "id": number; "uuid": string; "provider_id"?: string; "amount": number; "currency": string; "status": "pending" | "processing" | "paid" | "failed" | "cancelled"; "scheduled_at"?: string; "paid_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Podcast": { "id": number; "uuid": string; "title": string; "slug": string; "description"?: string; "author": string; "explicit": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Publication": { "id": number; "uuid": string; "name": string; "slug": string; "description"?: string; "status": "draft" | "active" | "paused" | "archived"; "access": "free" | "paid" | "mixed"; "settings"?: string; "team_id"?: number; "site_id"?: number; "created_at"?: string; "updated_at"?: string }
    "PublicationMember": { "id": number; "uuid": string; "status": "pending" | "active" | "cancelled" | "past_due"; "tier": string; "started_at"?: string; "ended_at"?: string; "team_id"?: number; "publication_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Recommendation": { "id": number; "uuid": string; "partner_publication_id": number; "direction": "outbound" | "inbound" | "exchange"; "status": "pending" | "active" | "paused" | "declined" | "ended"; "reward_amount": number; "currency": string; "terms": string; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Referral": { "id": number; "uuid": string; "code": string; "status": "clicked" | "pending" | "qualified" | "rewarded" | "rejected"; "reward"?: string; "qualified_at"?: string; "team_id"?: number; "publication_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ReputationAlert": { "id": number; "uuid": string; "fingerprint": string; "metric": "negative_mention_count" | "mention_volume" | "average_rating" | "average_sentiment" | "unanswered_negative_count"; "severity": "info" | "warning" | "critical"; "observed_value": number; "threshold_value": number; "sample_size": number; "window_start": string; "window_end": string; "status": "open" | "acknowledged" | "resolved"; "context": string; "notified_channels": string; "acknowledged_by"?: number; "acknowledged_at"?: string; "resolved_at"?: string; "team_id"?: number; "reputation_alert_rule_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ReputationAlertRule": { "id": number; "uuid": string; "name": string; "metric": "negative_mention_count" | "mention_volume" | "average_rating" | "average_sentiment" | "unanswered_negative_count"; "comparator": "gte" | "lte"; "threshold": number; "window_minutes": number; "minimum_sample_size": number; "platforms": string; "severity": "info" | "warning" | "critical"; "channels": string; "cooldown_minutes": number; "status": "active" | "paused"; "next_evaluation_at"?: string; "last_evaluated_at"?: string; "last_triggered_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ReputationMention": { "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "review" | "comment" | "mention" | "question"; "external_id": string; "author_name"?: string; "author_handle"?: string; "body": string; "rating"?: number; "sentiment": "positive" | "neutral" | "negative" | "unknown"; "sentiment_score": number; "language"?: string; "url"?: string; "status": "new" | "triaged" | "responded" | "ignored"; "responded_at"?: string; "responded_by"?: number; "raw": string; "posted_at": string; "fetched_at": string; "team_id"?: number; "monitored_profile_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Segment": { "id": number; "uuid": string; "name": string; "description"?: string; "match_type": "all" | "any"; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SegmentRule": { "id": number; "uuid": string; "field": string; "operator": "equals" | "not_equals" | "contains" | "greater_than" | "less_than" | "before" | "after" | "exists" | "not_exists" | "in"; "value"?: string; "position": number; "team_id"?: number; "segment_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SegmentSnapshot": { "id": number; "uuid": string; "rule_checksum": string; "contact_ids": string; "contact_count": number; "source": "campaign" | "automation" | "export" | "preview"; "created_by": number; "team_id"?: number; "segment_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SenderDomainKey": { "id": number; "uuid": string; "selector": string; "public_key": string; "dkim_verified_at"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SenderIdentity": { "id": number; "uuid": string; "channel": "email" | "sms"; "name": string; "address": string; "reply_to"?: string; "status": "pending" | "verified" | "disabled" | "failed"; "verification"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SmsMessage": { "id": number; "uuid": string; "body": string; "encoding": "gsm7" | "ucs2"; "segment_count": number; "stop_language_included": boolean; "quiet_hours_timezone": string; "revision": number; "team_id"?: number; "campaign_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Sponsor": { "id": number; "uuid": string; "name": string; "contact_email": string; "website"?: string; "status": "prospect" | "active" | "paused" | "blocked"; "notes"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Subscription": { "id": number; "uuid": string; "type": string; "plan": string; "provider_id": string; "provider_status": string; "unit_price": number; "provider_type": string; "provider_price_id"?: string; "provider_customer_id"?: string; "quantity": number; "cancel_at_period_end": boolean; "trial_ends_at"?: string; "ends_at"?: string; "last_used_at"?: string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Team": { "id": number; "uuid": string; "name"?: string; "description"?: string; "mailing_address"?: string; "member_count"?: number; "status"?: string; "created_at"?: string; "updated_at"?: string }
    "UsageEvent": { "id": number; "uuid": string; "meter": string; "quantity": number; "source_type": string; "source_id"?: string; "idempotency_key": string; "provider_cost": number; "metadata": string; "occurred_at": string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string }
    "UsageMeter": { "id": number; "uuid": string; "key": "contacts" | "emails" | "sms_segments" | "ai_generations" | "custom_domains"; "quantity": number; "included_quantity"?: number; "period_start": string; "period_end": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "WebhookEndpoint": { "id": number; "uuid": string; "name": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "generic"; "direction": "inbound" | "outbound"; "url"?: string; "events": string; "status": "active" | "paused" | "failing"; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "WebhookEvent": { "id": number; "uuid": string; "provider": string; "provider_event_id": string; "type": string; "status": "received" | "processing" | "processed" | "failed" | "dead_lettered"; "signature_verified": boolean; "attempts": number; "error"?: string; "processed_at"?: string; "team_id"?: number; "webhook_endpoint_id"?: number; "created_at"?: string; "updated_at"?: string }
  }
  requestSchemas: {
    "AdInventory": { "id": number; "uuid": string; "name": string; "format": "newsletter" | "web" | "podcast" | "recommendation"; "position": string; "rate": number; "currency": string; "capacity": number; "status": "active" | "paused" | "sold_out" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AdPlacement": { "id": number; "uuid": string; "slot_key": string; "rate": number; "impressions": number; "clicks": number; "status": "reserved" | "approved" | "delivered" | "cancelled"; "team_id"?: number; "advertiser_offer_id"?: number; "campaign_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AdvertiserOffer": { "id": number; "uuid": string; "name": string; "creative": string; "budget": number; "currency": string; "starts_at"?: string; "ends_at"?: string; "status": "draft" | "offered" | "accepted" | "active" | "completed" | "cancelled"; "team_id"?: number; "sponsor_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AiGeneration": { "id": number; "uuid": string; "purpose": "writing" | "segmentation" | "summary" | "optimization" | "recommendation"; "idempotency_key": string; "model": string; "prompt_hash": string; "provenance": string; "output": string; "input_tokens": number; "output_tokens": number; "cost": number; "status": "generating" | "draft" | "approved" | "rejected" | "published" | "failed"; "failure_reason"?: string; "approved_by"?: number; "approved_at"?: string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AppKey": { "id": number; "uuid": string; "kind": "send" | "read"; "hint": string; "created_by"?: number; "last_used_at"?: string; "revoked_at"?: string; "team_id"?: number; "connected_app_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AppSend": { "id": number; "uuid": string; "idempotency_key"?: string; "from_address": string; "authenticated": "domain" | "fallback"; "status": "sent" | "failed" | "sending"; "recipients": string; "suppressed": string; "recipient_count"?: number; "subject": string; "team_id"?: number; "connected_app_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AttributionEvent": { "id": number; "uuid": string; "kind": "visit" | "signup" | "conversion" | "purchase" | "renewal" | "churn"; "source": string; "medium"?: string; "campaign_key"?: string; "revenue"?: number; "currency"?: string; "occurred_at": string; "team_id"?: number; "contact_id"?: number; "commerce_event_id"?: number; "campaign_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Audience": { "id": number; "uuid": string; "name": string; "description"?: string; "channel": "all" | "email" | "sms"; "member_count": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AudienceExport": { "id": number; "uuid": string; "status": "pending" | "processing" | "completed" | "expired" | "failed"; "filters": string; "row_count": number; "completed_at"?: string; "team_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AudienceImport": { "id": number; "uuid": string; "filename": string; "status": "pending" | "validating" | "processing" | "completed" | "failed"; "mapping": string; "total_rows": number; "imported_rows": number; "rejected_rows": number; "completed_at"?: string; "team_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AudienceMembership": { "id": number; "uuid": string; "status": "active" | "pending" | "unsubscribed"; "joined_at": string; "left_at"?: string; "team_id"?: number; "audience_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AudienceTag": { "id": number; "uuid": string; "name": string; "color": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AuditEvent": { "id": number; "uuid": string; "action": string; "subject_type"?: string; "subject_id"?: string; "metadata": string; "ip_address"?: string; "occurred_at": string; "team_id"?: number; "user_id"?: number }
    "Automation": { "id": number; "uuid": string; "name": string; "status": "draft" | "active" | "paused" | "archived"; "version": number; "trigger": string; "graph": string; "published_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AutomationApproval": { "id": number; "uuid": string; "action": string; "payload": string; "status": "pending" | "approved" | "rejected" | "expired" | "cancelled"; "requested_by": number; "decided_by"?: number; "reason"?: string; "expires_at"?: string; "decided_at"?: string; "team_id"?: number; "automation_id"?: number; "automation_run_id"?: number; "automation_step_run_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AutomationDeadLetter": { "id": number; "uuid": string; "node_id": string; "payload": string; "error_class": string; "error_message": string; "attempts": number; "status": "open" | "replaying" | "recovered" | "discarded"; "recovered_by"?: number; "recovered_at"?: string; "team_id"?: number; "automation_id"?: number; "automation_run_id"?: number; "automation_step_run_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AutomationStepRun": { "id": number; "uuid": string; "node_id": string; "type": string; "status": "queued" | "running" | "waiting" | "completed" | "failed" | "dead_lettered" | "cancelled"; "attempt": number; "idempotency_key": string; "input"?: string; "output"?: string; "error"?: string; "available_at"?: string; "started_at"?: string; "completed_at"?: string; "team_id"?: number; "automation_run_id"?: number; "created_at"?: string; "updated_at"?: string }
    "AutomationVersion": { "id": number; "uuid": string; "version": number; "graph": string; "checksum": string; "published_by": number; "published_at": string; "team_id"?: number; "automation_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Campaign": { "id": number; "uuid": string; "name": string; "description"?: string; "type": "email" | "sms" | "push" | "social" | "multi-channel"; "status": "draft" | "scheduled" | "sending" | "sent" | "paused" | "cancelled" | "failed" | "active" | "completed" | "archived"; "status_reason"?: string; "snapshot_at"?: string; "resume_at"?: string; "subject"?: string; "template"?: string; "text"?: string; "content"?: string; "channel_settings"?: string; "segment_definition"?: string; "from_name"?: string; "from_address"?: string; "reply_to"?: string; "timezone": string; "recurrence"?: string; "experiment_metric"?: "open_rate" | "click_rate" | "conversion_rate"; "email_list_id"?: number; "scheduled_at"?: string; "sent_at"?: string; "audience_size"?: number; "sent_count"?: number; "open_rate"?: number; "click_rate"?: number; "conversion_rate"?: number; "budget"?: number; "spent"?: number; "currency": string; "start_date"?: string; "end_date"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CampaignExperiment": { "id": number; "uuid": string; "kind": "subject" | "sender" | "content" | "send_time"; "allocation": string; "winning_metric": "open_rate" | "click_rate" | "conversion_rate" | "revenue"; "status": "draft" | "running" | "evaluating" | "completed" | "cancelled"; "winner_variant_id"?: number; "evaluate_at"?: string; "completed_at"?: string; "team_id"?: number; "campaign_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CampaignRecipient": { "id": number; "uuid": string; "channel": "email" | "sms"; "status": "queued" | "sent" | "delivered" | "failed" | "suppressed" | "cancelled"; "snapshot": string; "scheduled_at"?: string; "team_id"?: number; "campaign_id"?: number; "contact_id"?: number; "campaign_variant_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CommerceCart": { "id": number; "uuid": string; "external_id": string; "status": string; "amount"?: number; "currency"?: string; "item_count"?: number; "last_activity_at": string; "abandoned_at"?: string; "closed_at"?: string; "team_id"?: number; "commerce_connection_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CommerceConnection": { "id": number; "uuid": string; "provider": "stacks" | "shopify" | "woocommerce" | "stripe" | "csv" | "api"; "name": string; "external_account_id"?: string; "status": "pending" | "active" | "error" | "disabled"; "last_synced_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CommerceEvent": { "id": number; "uuid": string; "external_id": string; "type": "product_viewed" | "cart_updated" | "checkout_started" | "order_created" | "order_paid" | "order_fulfilled" | "order_refunded" | "subscription_changed"; "amount"?: number; "currency"?: string; "payload": string; "occurred_at": string; "team_id"?: number; "commerce_connection_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Commission": { "id": number; "uuid": string; "kind": "referral" | "recommendation" | "sponsorship" | "affiliate"; "gross_amount": number; "fee_basis_points": number; "fee_amount": number; "net_amount": number; "currency": string; "status": "pending" | "approved" | "payable" | "paid" | "reversed"; "payable_at"?: string; "paid_at"?: string; "team_id"?: number; "earning_id"?: number; "referral_id"?: number; "recommendation_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ConnectedApp": { "id": number; "uuid": string; "name": string; "name_key": string; "sending_paused_at"?: string; "sending_paused_reason"?: string; "sending_resumed_at"?: string; "from_address"?: string; "created_by"?: number; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Contact": { "id": number; "uuid": string; "email"?: string; "phone"?: string; "first_name"?: string; "last_name"?: string; "status": "active" | "pending" | "unsubscribed" | "suppressed" | "archived"; "source": string; "properties"?: string; "last_engaged_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ContactFieldValue": { "id": number; "uuid": string; "value"?: string; "team_id"?: number; "contact_id"?: number; "custom_field_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ContactIdentity": { "id": number; "uuid": string; "channel": "email" | "sms" | "push" | "external"; "value": string; "verified_at"?: string; "is_primary": boolean; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ContactMerge": { "id": number; "uuid": string; "source_contact_uuid": string; "snapshot": string; "merged_by_user_id": number; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ContactTag": { "id": number; "uuid": string; "source": string; "applied_by"?: number; "team_id"?: number; "contact_id"?: number; "audience_tag_id"?: number; "created_at"?: string; "updated_at"?: string }
    "CustomField": { "id": number; "uuid": string; "name": string; "key": string; "type": "text" | "number" | "boolean" | "date" | "select" | "json"; "options"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "DataRequest": { "id": number; "uuid": string; "type": "access" | "export" | "erasure" | "restriction" | "correction"; "status": "pending" | "verifying" | "processing" | "completed" | "rejected"; "jurisdiction"?: string; "requested_at": string; "completed_at"?: string; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "DataRetentionPolicy": { "id": number; "uuid": string; "kind": "contacts" | "events" | "deliveries" | "analytics" | "audit" | "integrations"; "retention_days": number; "legal_hold": boolean; "jurisdiction"?: string; "status": "active" | "paused"; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "DeliveryAttempt": { "id": number; "uuid": string; "channel": "email" | "sms"; "provider": string; "provider_message_id"?: string; "idempotency_key": string; "attempt": number; "status": "pending" | "sending" | "deferred" | "sent" | "failed" | "dead_lettered"; "retry_class"?: "transient" | "rate_limited" | "permanent" | "suppressed"; "error_code"?: string; "error_message"?: string; "retry_at"?: string; "attempted_at": string; "team_id"?: number; "campaign_recipient_id"?: number; "campaign_send_id"?: number; "created_at"?: string; "updated_at"?: string }
    "DeliveryEvent": { "id": number; "uuid": string; "channel": "email" | "sms" | "push"; "type": "queued" | "sent" | "delivered" | "opened" | "clicked" | "failed" | "bounced" | "complained" | "unsubscribed"; "provider": string; "provider_event_id": string; "delivery_key": string; "payload": string; "occurred_at": string; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Earning": { "id": number; "uuid": string; "source_type": "paid_publication" | "sponsorship" | "recommendation" | "digital_product" | "referral"; "source_id": string; "gross_amount": number; "fee_amount": number; "net_amount": number; "currency": string; "occurred_at": string; "team_id"?: number; "ad_placement_id"?: number; "created_at"?: string; "updated_at"?: string }
    "EmailMessage": { "id": number; "uuid": string; "subject": string; "preheader"?: string; "from_name": string; "from_address": string; "reply_to"?: string; "document": string; "html"?: string; "text"?: string; "revision": number; "team_id"?: number; "campaign_id"?: number; "message_template_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Entitlement": { "id": number; "uuid": string; "key": string; "value": string; "source": "plan" | "override" | "promotion"; "expires_at"?: string; "team_id"?: number; "subscription_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Episode": { "id": number; "uuid": string; "title": string; "slug": string; "summary"?: string; "audio_url": string; "duration_seconds"?: number; "published_at"?: string; "status": "draft" | "scheduled" | "published" | "archived"; "team_id"?: number; "podcast_id"?: number; "created_at"?: string; "updated_at"?: string }
    "FormDefinition": { "id": number; "uuid": string; "name": string; "slug": string; "kind": "inline" | "popup" | "landing_page" | "gated_resource"; "schema_document": string; "double_opt_in": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "site_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string }
    "FormSubmission": { "id": number; "uuid": string; "payload": string; "dedupe_key": string; "source_url"?: string; "status": "accepted" | "confirmed" | "rejected" | "spam"; "team_id"?: number; "form_definition_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "GatedResource": { "id": number; "uuid": string; "name": string; "slug": string; "access": "subscriber" | "paid" | "product" | "segment"; "segment_id"?: number; "content": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "publication_id"?: number; "product_id"?: number; "created_at"?: string; "updated_at"?: string }
    "HqConnectCode": { "id": number; "uuid": string; "app": string; "status": string; "failed_attempts": number; "expires_at": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "IntegrationCredential": { "id": number; "uuid": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "bedrock" | "yelp" | "google_business" | "generic"; "name": string; "last_four"?: string; "rotated_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "LandingPage": { "id": number; "uuid": string; "name": string; "slug": string; "status": "draft" | "scheduled" | "published" | "archived"; "document": string; "seo": string; "published_at"?: string; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "LinkPage": { "id": number; "uuid": string; "title": string; "slug": string; "bio"?: string; "links": string; "theme": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "MessageBlock": { "id": number; "uuid": string; "type": "heading" | "text" | "image" | "button" | "divider" | "product" | "columns" | "footer"; "content": string; "styles"?: string; "position": number; "reusable": boolean; "team_id"?: number; "message_template_id"?: number; "created_at"?: string; "updated_at"?: string }
    "MessageTemplate": { "id": number; "uuid": string; "name": string; "channel": "email" | "sms" | "landing_page"; "subject"?: string; "document": string; "plain_text"?: string; "revision": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "MonitoredProfile": { "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "business_listing" | "social_handle"; "display_name": string; "handle"?: string; "external_id": string; "location_label"?: string; "profile_url"?: string; "status": "active" | "paused" | "unconfigured" | "error"; "poll_interval_minutes": number; "next_poll_at"?: string; "last_polled_at"?: string; "last_mention_at"?: string; "cursor"?: string; "consecutive_failures": number; "last_error"?: string; "team_id"?: number; "integration_credential_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Payout": { "id": number; "uuid": string; "provider_id"?: string; "amount": number; "currency": string; "status": "pending" | "processing" | "paid" | "failed" | "cancelled"; "scheduled_at"?: string; "paid_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Podcast": { "id": number; "uuid": string; "title": string; "slug": string; "description"?: string; "author": string; "explicit": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Publication": { "id": number; "uuid": string; "name": string; "slug": string; "description"?: string; "status": "draft" | "active" | "paused" | "archived"; "access": "free" | "paid" | "mixed"; "settings"?: string; "team_id"?: number; "site_id"?: number; "created_at"?: string; "updated_at"?: string }
    "PublicationMember": { "id": number; "uuid": string; "status": "pending" | "active" | "cancelled" | "past_due"; "tier": string; "started_at"?: string; "ended_at"?: string; "team_id"?: number; "publication_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Recommendation": { "id": number; "uuid": string; "partner_publication_id": number; "direction": "outbound" | "inbound" | "exchange"; "status": "pending" | "active" | "paused" | "declined" | "ended"; "reward_amount": number; "currency": string; "terms": string; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Referral": { "id": number; "uuid": string; "code": string; "status": "clicked" | "pending" | "qualified" | "rewarded" | "rejected"; "reward"?: string; "qualified_at"?: string; "team_id"?: number; "publication_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ReputationAlert": { "id": number; "uuid": string; "fingerprint": string; "metric": "negative_mention_count" | "mention_volume" | "average_rating" | "average_sentiment" | "unanswered_negative_count"; "severity": "info" | "warning" | "critical"; "observed_value": number; "threshold_value": number; "sample_size": number; "window_start": string; "window_end": string; "status": "open" | "acknowledged" | "resolved"; "context": string; "notified_channels": string; "acknowledged_by"?: number; "acknowledged_at"?: string; "resolved_at"?: string; "team_id"?: number; "reputation_alert_rule_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ReputationAlertRule": { "id": number; "uuid": string; "name": string; "metric": "negative_mention_count" | "mention_volume" | "average_rating" | "average_sentiment" | "unanswered_negative_count"; "comparator": "gte" | "lte"; "threshold": number; "window_minutes": number; "minimum_sample_size": number; "platforms": string; "severity": "info" | "warning" | "critical"; "channels": string; "cooldown_minutes": number; "status": "active" | "paused"; "next_evaluation_at"?: string; "last_evaluated_at"?: string; "last_triggered_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "ReputationMention": { "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "review" | "comment" | "mention" | "question"; "external_id": string; "author_name"?: string; "author_handle"?: string; "body": string; "rating"?: number; "sentiment": "positive" | "neutral" | "negative" | "unknown"; "sentiment_score": number; "language"?: string; "url"?: string; "status": "new" | "triaged" | "responded" | "ignored"; "responded_at"?: string; "responded_by"?: number; "raw": string; "posted_at": string; "fetched_at": string; "team_id"?: number; "monitored_profile_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Segment": { "id": number; "uuid": string; "name": string; "description"?: string; "match_type": "all" | "any"; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SegmentRule": { "id": number; "uuid": string; "field": string; "operator": "equals" | "not_equals" | "contains" | "greater_than" | "less_than" | "before" | "after" | "exists" | "not_exists" | "in"; "value"?: string; "position": number; "team_id"?: number; "segment_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SegmentSnapshot": { "id": number; "uuid": string; "rule_checksum": string; "contact_ids": string; "contact_count": number; "source": "campaign" | "automation" | "export" | "preview"; "created_by": number; "team_id"?: number; "segment_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SenderDomainKey": { "id": number; "uuid": string; "selector": string; "public_key": string; "dkim_verified_at"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SenderIdentity": { "id": number; "uuid": string; "channel": "email" | "sms"; "name": string; "address": string; "reply_to"?: string; "status": "pending" | "verified" | "disabled" | "failed"; "verification"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string }
    "SmsMessage": { "id": number; "uuid": string; "body": string; "encoding": "gsm7" | "ucs2"; "segment_count": number; "stop_language_included": boolean; "quiet_hours_timezone": string; "revision": number; "team_id"?: number; "campaign_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Sponsor": { "id": number; "uuid": string; "name": string; "contact_email": string; "website"?: string; "status": "prospect" | "active" | "paused" | "blocked"; "notes"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Subscription": { "id": number; "uuid": string; "type": string; "plan": string; "provider_id": string; "provider_status": string; "unit_price": number; "provider_type": string; "provider_price_id"?: string; "provider_customer_id"?: string; "quantity": number; "cancel_at_period_end": boolean; "trial_ends_at"?: string; "ends_at"?: string; "last_used_at"?: string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string }
    "Team": { "id": number; "uuid": string; "name"?: string; "description"?: string; "mailing_address"?: string; "member_count"?: number; "status"?: string; "created_at"?: string; "updated_at"?: string }
    "UsageEvent": { "id": number; "uuid": string; "meter": string; "quantity": number; "source_type": string; "source_id"?: string; "idempotency_key": string; "provider_cost": number; "metadata": string; "occurred_at": string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string }
    "UsageMeter": { "id": number; "uuid": string; "key": "contacts" | "emails" | "sms_segments" | "ai_generations" | "custom_domains"; "quantity": number; "included_quantity"?: number; "period_start": string; "period_end": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "WebhookEndpoint": { "id": number; "uuid": string; "name": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "generic"; "direction": "inbound" | "outbound"; "url"?: string; "events": string; "status": "active" | "paused" | "failing"; "team_id"?: number; "created_at"?: string; "updated_at"?: string }
    "WebhookEvent": { "id": number; "uuid": string; "provider": string; "provider_event_id": string; "type": string; "status": "received" | "processing" | "processed" | "failed" | "dead_lettered"; "signature_verified": boolean; "attempts": number; "error"?: string; "processed_at"?: string; "team_id"?: number; "webhook_endpoint_id"?: number; "created_at"?: string; "updated_at"?: string }
  }
}

export function createClient(config: ClientConfig) {
  return {
    config,
  /**
   * GET /.well-known/jwks.json
   */
  getWellKnownJwksJson(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/.well-known/jwks.json", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /.well-known/oauth-authorization-server
   */
  getWellKnownOauthAuthorizationServer(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/.well-known/oauth-authorization-server", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /.well-known/openid-configuration
   */
  getWellKnownOpenidConfiguration(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/.well-known/openid-configuration", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /_stacks/email/unsubscribe/{token}
   */
  getStacksEmailUnsubscribeToken(input: { "token": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/_stacks/email/unsubscribe/{token}", input ?? {}, [{"name":"token","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /_stacks/email/unsubscribe/{token}
   */
  postStacksEmailUnsubscribeToken(input: { "token": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/_stacks/email/unsubscribe/{token}", input ?? {}, [{"name":"token","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /_stacks/mail/preview
   */
  getStacksMailPreview(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/_stacks/mail/preview", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /_stacks/mail/preview/{name}
   */
  getStacksMailPreviewName(input: { "name": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/_stacks/mail/preview/{name}", input ?? {}, [{"name":"name","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /_stacks/mail/preview/{name}/raw
   */
  getStacksMailPreviewNameRaw(input: { "name": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/_stacks/mail/preview/{name}/raw", input ?? {}, [{"name":"name","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /ai/ask
   */
  postAiAsk(input: { body: { "question": string } }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/ai/ask", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * POST /ai/complete
   */
  postAiComplete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/ai/complete", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /ai/summary
   */
  postAiSummary(input: { body: { "text": string } }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/ai/summary", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * GET /api/analytics/blog
   */
  getAnalyticsBlog(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/analytics/blog", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/analytics/browsers
   */
  getAnalyticsBrowsers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/analytics/browsers", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/analytics/commerce
   */
  getAnalyticsCommerce(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/analytics/commerce", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/analytics/countries
   */
  getAnalyticsCountries(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/analytics/countries", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/analytics/devices
   */
  getAnalyticsDevices(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/analytics/devices", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/analytics/events
   */
  getAnalyticsEvents(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/analytics/events", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/analytics/marketing
   */
  getAnalyticsMarketing(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/analytics/marketing", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/analytics/pages
   */
  getAnalyticsPages(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/analytics/pages", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/analytics/referrers
   */
  getAnalyticsReferrers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/analytics/referrers", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/analytics/sales
   */
  getAnalyticsSales(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/analytics/sales", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/analytics/web
   */
  getAnalyticsWeb(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/analytics/web", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/auth/impersonation/status
   */
  getAuthImpersonationStatus(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/auth/impersonation/status", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/auth/impersonation/stop
   */
  postAuthImpersonationStop(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/auth/impersonation/stop", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/automations
   */
  getAutomations(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "name": string; "status": "draft" | "active" | "paused" | "archived"; "version": number; "trigger": string; "graph": string; "published_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/automations", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/automations
   */
  postAutomations(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "status": "draft" | "active" | "paused" | "archived"; "version": number; "trigger": string; "graph": string; "published_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/automations", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/automations/bulk-delete
   */
  postAutomationsBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/automations/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/automations/{id}
   */
  getAutomationsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "status": "draft" | "active" | "paused" | "archived"; "version": number; "trigger": string; "graph": string; "published_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/automations/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/automations/{id}
   */
  putAutomationsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "status": "draft" | "active" | "paused" | "archived"; "version": number; "trigger": string; "graph": string; "published_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/automations/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/automations/{id}
   */
  deleteAutomationsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "status": "draft" | "active" | "paused" | "archived"; "version": number; "trigger": string; "graph": string; "published_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/automations/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/automations/{id}
   */
  patchAutomationsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "status": "draft" | "active" | "paused" | "archived"; "version": number; "trigger": string; "graph": string; "published_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/automations/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/campaigns
   */
  getCampaigns(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "name": string; "description"?: string; "type": "email" | "sms" | "push" | "social" | "multi-channel"; "status": "draft" | "scheduled" | "sending" | "sent" | "paused" | "cancelled" | "failed" | "active" | "completed" | "archived"; "status_reason"?: string; "snapshot_at"?: string; "resume_at"?: string; "subject"?: string; "template"?: string; "text"?: string; "content"?: string; "channel_settings"?: string; "segment_definition"?: string; "from_name"?: string; "from_address"?: string; "reply_to"?: string; "timezone": string; "recurrence"?: string; "experiment_metric"?: "open_rate" | "click_rate" | "conversion_rate"; "email_list_id"?: number; "scheduled_at"?: string; "sent_at"?: string; "audience_size"?: number; "sent_count"?: number; "open_rate"?: number; "click_rate"?: number; "conversion_rate"?: number; "budget"?: number; "spent"?: number; "currency": string; "start_date"?: string; "end_date"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/campaigns", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/campaigns
   */
  postCampaigns(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "description"?: string; "type": "email" | "sms" | "push" | "social" | "multi-channel"; "status": "draft" | "scheduled" | "sending" | "sent" | "paused" | "cancelled" | "failed" | "active" | "completed" | "archived"; "status_reason"?: string; "snapshot_at"?: string; "resume_at"?: string; "subject"?: string; "template"?: string; "text"?: string; "content"?: string; "channel_settings"?: string; "segment_definition"?: string; "from_name"?: string; "from_address"?: string; "reply_to"?: string; "timezone": string; "recurrence"?: string; "experiment_metric"?: "open_rate" | "click_rate" | "conversion_rate"; "email_list_id"?: number; "scheduled_at"?: string; "sent_at"?: string; "audience_size"?: number; "sent_count"?: number; "open_rate"?: number; "click_rate"?: number; "conversion_rate"?: number; "budget"?: number; "spent"?: number; "currency": string; "start_date"?: string; "end_date"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/campaigns", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/campaigns/{id}
   */
  getCampaignsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "description"?: string; "type": "email" | "sms" | "push" | "social" | "multi-channel"; "status": "draft" | "scheduled" | "sending" | "sent" | "paused" | "cancelled" | "failed" | "active" | "completed" | "archived"; "status_reason"?: string; "snapshot_at"?: string; "resume_at"?: string; "subject"?: string; "template"?: string; "text"?: string; "content"?: string; "channel_settings"?: string; "segment_definition"?: string; "from_name"?: string; "from_address"?: string; "reply_to"?: string; "timezone": string; "recurrence"?: string; "experiment_metric"?: "open_rate" | "click_rate" | "conversion_rate"; "email_list_id"?: number; "scheduled_at"?: string; "sent_at"?: string; "audience_size"?: number; "sent_count"?: number; "open_rate"?: number; "click_rate"?: number; "conversion_rate"?: number; "budget"?: number; "spent"?: number; "currency": string; "start_date"?: string; "end_date"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/campaigns/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/campaigns/{id}
   */
  deleteCampaignsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "description"?: string; "type": "email" | "sms" | "push" | "social" | "multi-channel"; "status": "draft" | "scheduled" | "sending" | "sent" | "paused" | "cancelled" | "failed" | "active" | "completed" | "archived"; "status_reason"?: string; "snapshot_at"?: string; "resume_at"?: string; "subject"?: string; "template"?: string; "text"?: string; "content"?: string; "channel_settings"?: string; "segment_definition"?: string; "from_name"?: string; "from_address"?: string; "reply_to"?: string; "timezone": string; "recurrence"?: string; "experiment_metric"?: "open_rate" | "click_rate" | "conversion_rate"; "email_list_id"?: number; "scheduled_at"?: string; "sent_at"?: string; "audience_size"?: number; "sent_count"?: number; "open_rate"?: number; "click_rate"?: number; "conversion_rate"?: number; "budget"?: number; "spent"?: number; "currency": string; "start_date"?: string; "end_date"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/campaigns/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/campaigns/{id}
   */
  patchCampaignsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "description"?: string; "type": "email" | "sms" | "push" | "social" | "multi-channel"; "status": "draft" | "scheduled" | "sending" | "sent" | "paused" | "cancelled" | "failed" | "active" | "completed" | "archived"; "status_reason"?: string; "snapshot_at"?: string; "resume_at"?: string; "subject"?: string; "template"?: string; "text"?: string; "content"?: string; "channel_settings"?: string; "segment_definition"?: string; "from_name"?: string; "from_address"?: string; "reply_to"?: string; "timezone": string; "recurrence"?: string; "experiment_metric"?: "open_rate" | "click_rate" | "conversion_rate"; "email_list_id"?: number; "scheduled_at"?: string; "sent_at"?: string; "audience_size"?: number; "sent_count"?: number; "open_rate"?: number; "click_rate"?: number; "conversion_rate"?: number; "budget"?: number; "spent"?: number; "currency": string; "start_date"?: string; "end_date"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/campaigns/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/cart
   */
  getCart(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/cart", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/cart/add
   */
  postCartAdd(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/cart/add", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/cart/discount
   */
  postCartDiscount(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/cart/discount", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/cart/update
   */
  postCartUpdate(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/cart/update", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/checkout/contact
   */
  postCheckoutContact(input: { body: { "email": string } }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/checkout/contact", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * POST /api/checkout/place
   */
  postCheckoutPlace(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/checkout/place", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/checkout/shipping
   */
  postCheckoutShipping(input: { body: { "shipping_name": string; "shipping_address": string; "shipping_city": string; "shipping_state": string; "shipping_zip": string } }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/checkout/shipping", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * POST /api/cli/connect
   */
  postCliConnect(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/cli/connect", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/cli/connect/{code}
   */
  getCliConnectCode(input: { "code": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/cli/connect/{code}", input ?? {}, [{"name":"code","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/cli/connect/{code}/approve
   */
  postCliConnectCodeApprove(input: { "code": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/cli/connect/{code}/approve", input ?? {}, [{"name":"code","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/coupons
   */
  getCommerceCoupons(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/coupons", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/coupons
   */
  postCommerceCoupons(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/coupons", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/coupons/{id}
   */
  getCommerceCouponsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/coupons/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/coupons/{id}
   */
  deleteCommerceCouponsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/coupons/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/coupons/{id}
   */
  patchCommerceCouponsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/coupons/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/couriers
   */
  getCommerceCouriers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/couriers", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/couriers
   */
  postCommerceCouriers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/couriers", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/couriers/{id}
   */
  getCommerceCouriersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/couriers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/couriers/{id}
   */
  deleteCommerceCouriersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/couriers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/couriers/{id}
   */
  patchCommerceCouriersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/couriers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/customers
   */
  getCommerceCustomers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/customers", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/customers
   */
  postCommerceCustomers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/customers", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/customers/{id}
   */
  getCommerceCustomersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/customers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/customers/{id}
   */
  deleteCommerceCustomersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/customers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/customers/{id}
   */
  patchCommerceCustomersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/customers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/dashboard
   */
  getCommerceDashboard(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/dashboard", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/delivery-routes
   */
  getCommerceDeliveryRoutes(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/delivery-routes", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/delivery-routes
   */
  postCommerceDeliveryRoutes(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/delivery-routes", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/delivery-routes/{id}
   */
  getCommerceDeliveryRoutesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/delivery-routes/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/delivery-routes/{id}
   */
  deleteCommerceDeliveryRoutesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/delivery-routes/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/delivery-routes/{id}
   */
  patchCommerceDeliveryRoutesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/delivery-routes/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/digital-deliveries
   */
  getCommerceDigitalDeliveries(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/digital-deliveries", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/digital-deliveries
   */
  postCommerceDigitalDeliveries(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/digital-deliveries", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/digital-deliveries/{id}
   */
  getCommerceDigitalDeliveriesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/digital-deliveries/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/digital-deliveries/{id}
   */
  deleteCommerceDigitalDeliveriesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/digital-deliveries/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/digital-deliveries/{id}
   */
  patchCommerceDigitalDeliveriesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/digital-deliveries/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/gift-cards
   */
  getCommerceGiftCards(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/gift-cards", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/gift-cards
   */
  postCommerceGiftCards(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/gift-cards", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/gift-cards/stats
   */
  getCommerceGiftCardsStats(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/gift-cards/stats", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/gift-cards/{id}
   */
  getCommerceGiftCardsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/gift-cards/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/gift-cards/{id}
   */
  deleteCommerceGiftCardsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/gift-cards/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/gift-cards/{id}
   */
  patchCommerceGiftCardsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/gift-cards/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/gift-cards/{id}/balance
   */
  patchCommerceGiftCardsIdBalance(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/gift-cards/{id}/balance", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/license-keys
   */
  getCommerceLicenseKeys(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/license-keys", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/license-keys
   */
  postCommerceLicenseKeys(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/license-keys", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/license-keys/{id}
   */
  getCommerceLicenseKeysId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/license-keys/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/license-keys/{id}
   */
  deleteCommerceLicenseKeysId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/license-keys/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/license-keys/{id}
   */
  patchCommerceLicenseKeysId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/license-keys/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/orders
   */
  getCommerceOrders(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/orders", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/orders
   */
  postCommerceOrders(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/orders", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/orders/export
   */
  getCommerceOrdersExport(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/orders/export", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/orders/{id}
   */
  getCommerceOrdersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/orders/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/orders/{id}
   */
  deleteCommerceOrdersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/orders/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/orders/{id}
   */
  patchCommerceOrdersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/orders/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/payment-stats
   */
  getCommercePaymentStats(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/payment-stats", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/payment-trends
   */
  getCommercePaymentTrends(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/payment-trends", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/payments
   */
  getCommercePayments(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/payments", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/payments
   */
  postCommercePayments(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/payments", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/payments/{id}
   */
  getCommercePaymentsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/payments/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/payments/{id}
   */
  deleteCommercePaymentsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/payments/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/payments/{id}
   */
  patchCommercePaymentsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/payments/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/pos
   */
  getCommercePos(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/pos", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/print-devices
   */
  getCommercePrintDevices(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/print-devices", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/print-devices
   */
  postCommercePrintDevices(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/print-devices", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/print-devices/{id}
   */
  getCommercePrintDevicesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/print-devices/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/print-devices/{id}
   */
  deleteCommercePrintDevicesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/print-devices/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/print-devices/{id}
   */
  patchCommercePrintDevicesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/print-devices/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/product-categories
   */
  getCommerceProductCategories(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/product-categories", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/product-categories
   */
  postCommerceProductCategories(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/product-categories", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/product-categories/{id}
   */
  getCommerceProductCategoriesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/product-categories/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/product-categories/{id}
   */
  deleteCommerceProductCategoriesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/product-categories/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/product-categories/{id}
   */
  patchCommerceProductCategoriesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/product-categories/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/product-manufacturers
   */
  getCommerceProductManufacturers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/product-manufacturers", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/product-manufacturers
   */
  postCommerceProductManufacturers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/product-manufacturers", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/product-manufacturers/{id}
   */
  getCommerceProductManufacturersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/product-manufacturers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/product-manufacturers/{id}
   */
  deleteCommerceProductManufacturersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/product-manufacturers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/product-manufacturers/{id}
   */
  patchCommerceProductManufacturersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/product-manufacturers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/products
   */
  getCommerceProducts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/products", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/products
   */
  postCommerceProducts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/products", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/products/reviews
   */
  getCommerceProductsReviews(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/products/reviews", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/products/reviews
   */
  postCommerceProductsReviews(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/products/reviews", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/products/reviews/{id}
   */
  getCommerceProductsReviewsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/products/reviews/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/products/reviews/{id}
   */
  deleteCommerceProductsReviewsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/products/reviews/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/products/reviews/{id}
   */
  patchCommerceProductsReviewsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/products/reviews/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/products/units
   */
  getCommerceProductsUnits(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/products/units", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/products/units
   */
  postCommerceProductsUnits(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/products/units", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/products/units/{id}
   */
  getCommerceProductsUnitsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/products/units/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/products/units/{id}
   */
  deleteCommerceProductsUnitsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/products/units/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/products/units/{id}
   */
  patchCommerceProductsUnitsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/products/units/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/products/variants
   */
  getCommerceProductsVariants(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/products/variants", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/products/variants
   */
  postCommerceProductsVariants(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/products/variants", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/products/variants/{id}
   */
  getCommerceProductsVariantsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/products/variants/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/products/variants/{id}
   */
  deleteCommerceProductsVariantsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/products/variants/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/products/variants/{id}
   */
  patchCommerceProductsVariantsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/products/variants/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/products/{id}
   */
  getCommerceProductsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/products/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/products/{id}
   */
  deleteCommerceProductsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/products/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/products/{id}
   */
  patchCommerceProductsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/products/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/products/{productId}/variants
   */
  getCommerceProductsProductIdVariants(input: { "productId": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/products/{productId}/variants", input ?? {}, [{"name":"productId","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/receipts
   */
  getCommerceReceipts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/receipts", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/receipts
   */
  postCommerceReceipts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/receipts", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/receipts/{id}
   */
  getCommerceReceiptsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/receipts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/receipts/{id}
   */
  deleteCommerceReceiptsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/receipts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/receipts/{id}
   */
  patchCommerceReceiptsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/receipts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/shipping-methods
   */
  getCommerceShippingMethods(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/shipping-methods", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/shipping-methods
   */
  postCommerceShippingMethods(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/shipping-methods", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/shipping-methods/{id}
   */
  getCommerceShippingMethodsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/shipping-methods/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/shipping-methods/{id}
   */
  deleteCommerceShippingMethodsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/shipping-methods/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/shipping-methods/{id}
   */
  patchCommerceShippingMethodsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/shipping-methods/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/shipping-rates
   */
  getCommerceShippingRates(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/shipping-rates", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/shipping-rates
   */
  postCommerceShippingRates(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/shipping-rates", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/shipping-rates/{id}
   */
  getCommerceShippingRatesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/shipping-rates/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/shipping-rates/{id}
   */
  deleteCommerceShippingRatesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/shipping-rates/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/shipping-rates/{id}
   */
  patchCommerceShippingRatesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/shipping-rates/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/shipping-zones
   */
  getCommerceShippingZones(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/shipping-zones", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/shipping-zones
   */
  postCommerceShippingZones(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/shipping-zones", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/shipping-zones/{id}
   */
  getCommerceShippingZonesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/shipping-zones/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/shipping-zones/{id}
   */
  deleteCommerceShippingZonesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/shipping-zones/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/shipping-zones/{id}
   */
  patchCommerceShippingZonesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/shipping-zones/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/tax-rates
   */
  getCommerceTaxRates(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/tax-rates", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/tax-rates
   */
  postCommerceTaxRates(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/tax-rates", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/tax-rates/{id}
   */
  getCommerceTaxRatesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/tax-rates/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/tax-rates/{id}
   */
  deleteCommerceTaxRatesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/tax-rates/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/tax-rates/{id}
   */
  patchCommerceTaxRatesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/tax-rates/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/waitlist/products
   */
  getCommerceWaitlistProducts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/waitlist/products", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/waitlist/products
   */
  postCommerceWaitlistProducts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/waitlist/products", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/waitlist/products/analytics
   */
  getCommerceWaitlistProductsAnalytics(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/waitlist/products/analytics", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/waitlist/products/quantity-distribution
   */
  getCommerceWaitlistProductsQuantityDistribution(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/waitlist/products/quantity-distribution", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/waitlist/products/status
   */
  getCommerceWaitlistProductsStatus(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/waitlist/products/status", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/waitlist/products/time-series
   */
  getCommerceWaitlistProductsTimeSeries(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/waitlist/products/time-series", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/waitlist/products/{id}
   */
  getCommerceWaitlistProductsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/waitlist/products/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/waitlist/products/{id}
   */
  deleteCommerceWaitlistProductsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/waitlist/products/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/waitlist/products/{id}
   */
  patchCommerceWaitlistProductsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/waitlist/products/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/waitlist/restaurants
   */
  getCommerceWaitlistRestaurants(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/waitlist/restaurants", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/commerce/waitlist/restaurants
   */
  postCommerceWaitlistRestaurants(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/commerce/waitlist/restaurants", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/waitlist/restaurants/dashboard
   */
  getCommerceWaitlistRestaurantsDashboard(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/waitlist/restaurants/dashboard", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/commerce/waitlist/restaurants/{id}
   */
  getCommerceWaitlistRestaurantsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/commerce/waitlist/restaurants/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/commerce/waitlist/restaurants/{id}
   */
  deleteCommerceWaitlistRestaurantsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/commerce/waitlist/restaurants/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/commerce/waitlist/restaurants/{id}
   */
  patchCommerceWaitlistRestaurantsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/commerce/waitlist/restaurants/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * contact.send
   */
  contactSend(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/contact", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/activity
   */
  getDashboardActivity(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/activity", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/analytics/marketing
   */
  getDashboardAnalyticsMarketing(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/analytics/marketing", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/analytics/sales
   */
  getDashboardAnalyticsSales(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/analytics/sales", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/analytics/web
   */
  getDashboardAnalyticsWeb(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/analytics/web", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/auth/me
   */
  getDashboardAuthMe(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/auth/me", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/authors
   */
  getDashboardAuthors(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/authors", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/authors
   */
  postDashboardAuthors(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/authors", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/authors/{id}
   */
  deleteDashboardAuthorsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/authors/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/authors/{id}
   */
  patchDashboardAuthorsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/authors/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/billing
   */
  getDashboardBilling(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/billing", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/blog
   */
  getDashboardBlog(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/blog", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/blog
   */
  postDashboardBlog(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/blog", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/blog/{slug}
   */
  getDashboardBlogSlug(input: { "slug": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/blog/{slug}", input ?? {}, [{"name":"slug","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/blog/{slug}
   */
  deleteDashboardBlogSlug(input: { "slug": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/blog/{slug}", input ?? {}, [{"name":"slug","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/blog/{slug}
   */
  patchDashboardBlogSlug(input: { "slug": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/blog/{slug}", input ?? {}, [{"name":"slug","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/buddy/chat
   */
  getDashboardBuddyChat(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/buddy/chat", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/buddy/chat
   */
  postDashboardBuddyChat(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/buddy/chat", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/buddy/chat/clear
   */
  postDashboardBuddyChatClear(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/buddy/chat/clear", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/categories
   */
  getDashboardCategories(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/categories", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/categories
   */
  postDashboardCategories(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/categories", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/categories/{id}
   */
  deleteDashboardCategoriesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/categories/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/categories/{id}
   */
  patchDashboardCategoriesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/categories/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/ci/repos/{owner}/{name}/runs
   */
  getDashboardCiReposOwnerNameRuns(input: { "owner": string; "name": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/ci/repos/{owner}/{name}/runs", input ?? {}, [{"name":"owner","in":"path","required":true},{"name":"name","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/ci/repos/{owner}/{name}/runs/{runId}/jobs
   */
  getDashboardCiReposOwnerNameRunsRunIdJobs(input: { "owner": string; "name": string; "runId": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/ci/repos/{owner}/{name}/runs/{runId}/jobs", input ?? {}, [{"name":"owner","in":"path","required":true},{"name":"name","in":"path","required":true},{"name":"runId","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/ci/runner-history
   */
  getDashboardCiRunnerHistory(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/ci/runner-history", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/ci/status
   */
  getDashboardCiStatus(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/ci/status", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/cloud
   */
  getDashboardCloud(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/cloud", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/comments
   */
  getDashboardComments(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/comments", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/comments/{id}
   */
  deleteDashboardCommentsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/comments/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/comments/{id}
   */
  patchDashboardCommentsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/comments/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/categories
   */
  getDashboardCommerceCategories(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/categories", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/categories
   */
  postDashboardCommerceCategories(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/categories", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/categories/{id}
   */
  deleteDashboardCommerceCategoriesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/categories/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/categories/{id}
   */
  patchDashboardCommerceCategoriesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/categories/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/coupons
   */
  getDashboardCommerceCoupons(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/coupons", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/coupons
   */
  postDashboardCommerceCoupons(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/coupons", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/coupons/export
   */
  getDashboardCommerceCouponsExport(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/coupons/export", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/coupons/{id}
   */
  deleteDashboardCommerceCouponsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/coupons/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/coupons/{id}
   */
  patchDashboardCommerceCouponsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/coupons/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/couriers
   */
  getDashboardCommerceCouriers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/couriers", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/couriers
   */
  postDashboardCommerceCouriers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/couriers", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/couriers/{id}
   */
  getDashboardCommerceCouriersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/couriers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/couriers/{id}
   */
  deleteDashboardCommerceCouriersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/couriers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/couriers/{id}
   */
  patchDashboardCommerceCouriersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/couriers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/customer-choices
   */
  getDashboardCommerceCustomerChoices(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/customer-choices", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/customers
   */
  getDashboardCommerceCustomers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/customers", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/customers
   */
  postDashboardCommerceCustomers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/customers", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/customers/export
   */
  getDashboardCommerceCustomersExport(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/customers/export", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/customers/{id}
   */
  deleteDashboardCommerceCustomersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/customers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/customers/{id}
   */
  patchDashboardCommerceCustomersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/customers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/delivery
   */
  getDashboardCommerceDelivery(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/delivery", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/delivery-routes
   */
  getDashboardCommerceDeliveryRoutes(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/delivery-routes", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/delivery-routes
   */
  postDashboardCommerceDeliveryRoutes(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/delivery-routes", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/delivery-routes/{id}
   */
  getDashboardCommerceDeliveryRoutesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/delivery-routes/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/delivery-routes/{id}
   */
  deleteDashboardCommerceDeliveryRoutesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/delivery-routes/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/delivery-routes/{id}
   */
  patchDashboardCommerceDeliveryRoutesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/delivery-routes/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/digital-deliveries
   */
  getDashboardCommerceDigitalDeliveries(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/digital-deliveries", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/digital-deliveries
   */
  postDashboardCommerceDigitalDeliveries(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/digital-deliveries", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/digital-deliveries/{id}
   */
  getDashboardCommerceDigitalDeliveriesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/digital-deliveries/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/digital-deliveries/{id}
   */
  deleteDashboardCommerceDigitalDeliveriesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/digital-deliveries/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/digital-deliveries/{id}
   */
  patchDashboardCommerceDigitalDeliveriesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/digital-deliveries/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/discounts
   */
  getDashboardCommerceDiscounts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/discounts", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/discounts
   */
  postDashboardCommerceDiscounts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/discounts", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/discounts/{id}
   */
  deleteDashboardCommerceDiscountsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/discounts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/discounts/{id}
   */
  patchDashboardCommerceDiscountsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/discounts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/gift-cards
   */
  getDashboardCommerceGiftCards(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/gift-cards", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/gift-cards
   */
  postDashboardCommerceGiftCards(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/gift-cards", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/gift-cards/export
   */
  getDashboardCommerceGiftCardsExport(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/gift-cards/export", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/gift-cards/{id}
   */
  deleteDashboardCommerceGiftCardsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/gift-cards/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/gift-cards/{id}
   */
  patchDashboardCommerceGiftCardsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/gift-cards/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/gift-cards/{id}/balance
   */
  patchDashboardCommerceGiftCardsIdBalance(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/gift-cards/{id}/balance", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/license-key-options
   */
  getDashboardCommerceLicenseKeyOptions(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/license-key-options", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/license-keys
   */
  getDashboardCommerceLicenseKeys(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/license-keys", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/license-keys
   */
  postDashboardCommerceLicenseKeys(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/license-keys", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/license-keys/{id}
   */
  getDashboardCommerceLicenseKeysId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/license-keys/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/license-keys/{id}
   */
  deleteDashboardCommerceLicenseKeysId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/license-keys/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/license-keys/{id}
   */
  patchDashboardCommerceLicenseKeysId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/license-keys/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/manufacturers
   */
  getDashboardCommerceManufacturers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/manufacturers", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/manufacturers
   */
  postDashboardCommerceManufacturers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/manufacturers", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/manufacturers/{id}
   */
  deleteDashboardCommerceManufacturersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/manufacturers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/manufacturers/{id}
   */
  patchDashboardCommerceManufacturersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/manufacturers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/orders
   */
  getDashboardCommerceOrders(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/orders", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/orders
   */
  postDashboardCommerceOrders(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/orders", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/orders/customers
   */
  getDashboardCommerceOrdersCustomers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/orders/customers", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/orders/export
   */
  getDashboardCommerceOrdersExport(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/orders/export", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/orders/{id}
   */
  deleteDashboardCommerceOrdersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/orders/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/orders/{id}
   */
  patchDashboardCommerceOrdersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/orders/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/payments
   */
  getDashboardCommercePayments(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/payments", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/payments/export
   */
  getDashboardCommercePaymentsExport(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/payments/export", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/payments/{id}/refund
   */
  postDashboardCommercePaymentsIdRefund(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/payments/{id}/refund", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/pos
   */
  getDashboardCommercePos(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/pos", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/pos/checkout
   */
  postDashboardCommercePosCheckout(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/pos/checkout", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/pos/products
   */
  getDashboardCommercePosProducts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/pos/products", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/print-devices
   */
  getDashboardCommercePrintDevices(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/print-devices", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/print-devices
   */
  postDashboardCommercePrintDevices(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/print-devices", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/print-devices/{id}
   */
  deleteDashboardCommercePrintDevicesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/print-devices/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/print-devices/{id}
   */
  patchDashboardCommercePrintDevicesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/print-devices/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/print-logs
   */
  getDashboardCommercePrintLogs(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/print-logs", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/print-logs/export
   */
  getDashboardCommercePrintLogsExport(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/print-logs/export", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/print-logs/{id}
   */
  deleteDashboardCommercePrintLogsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/print-logs/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/product-choices
   */
  getDashboardCommerceProductChoices(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/product-choices", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/products
   */
  getDashboardCommerceProducts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/products", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/products
   */
  postDashboardCommerceProducts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/products", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/products/export
   */
  getDashboardCommerceProductsExport(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/products/export", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/products/{id}
   */
  getDashboardCommerceProductsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/products/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/products/{id}
   */
  deleteDashboardCommerceProductsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/products/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/products/{id}
   */
  patchDashboardCommerceProductsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/products/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/reviews
   */
  getDashboardCommerceReviews(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/reviews", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/reviews/{id}
   */
  deleteDashboardCommerceReviewsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/reviews/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/reviews/{id}
   */
  patchDashboardCommerceReviewsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/reviews/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/shipping-methods
   */
  getDashboardCommerceShippingMethods(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/shipping-methods", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/shipping-methods
   */
  postDashboardCommerceShippingMethods(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/shipping-methods", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/shipping-methods/{id}
   */
  getDashboardCommerceShippingMethodsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/shipping-methods/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/shipping-methods/{id}
   */
  deleteDashboardCommerceShippingMethodsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/shipping-methods/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/shipping-methods/{id}
   */
  patchDashboardCommerceShippingMethodsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/shipping-methods/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/shipping-rates
   */
  getDashboardCommerceShippingRates(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/shipping-rates", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/shipping-rates
   */
  postDashboardCommerceShippingRates(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/shipping-rates", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/shipping-rates/{id}
   */
  getDashboardCommerceShippingRatesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/shipping-rates/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/shipping-rates/{id}
   */
  deleteDashboardCommerceShippingRatesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/shipping-rates/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/shipping-rates/{id}
   */
  patchDashboardCommerceShippingRatesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/shipping-rates/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/shipping-zones
   */
  getDashboardCommerceShippingZones(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/shipping-zones", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/shipping-zones
   */
  postDashboardCommerceShippingZones(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/shipping-zones", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/shipping-zones/{id}
   */
  getDashboardCommerceShippingZonesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/shipping-zones/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/shipping-zones/{id}
   */
  deleteDashboardCommerceShippingZonesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/shipping-zones/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/shipping-zones/{id}
   */
  patchDashboardCommerceShippingZonesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/shipping-zones/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/stats
   */
  getDashboardCommerceStats(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/stats", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/taxes
   */
  getDashboardCommerceTaxes(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/taxes", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/taxes
   */
  postDashboardCommerceTaxes(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/taxes", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/taxes/{id}
   */
  deleteDashboardCommerceTaxesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/taxes/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/taxes/{id}
   */
  patchDashboardCommerceTaxesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/taxes/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/taxes/{id}/default
   */
  patchDashboardCommerceTaxesIdDefault(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/taxes/{id}/default", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/units
   */
  getDashboardCommerceUnits(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/units", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/units
   */
  postDashboardCommerceUnits(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/units", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/units/{id}
   */
  deleteDashboardCommerceUnitsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/units/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/units/{id}
   */
  patchDashboardCommerceUnitsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/units/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/units/{id}/default
   */
  patchDashboardCommerceUnitsIdDefault(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/units/{id}/default", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/upsells
   */
  getDashboardCommerceUpsells(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/upsells", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/upsells
   */
  postDashboardCommerceUpsells(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/upsells", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/upsells/{id}
   */
  getDashboardCommerceUpsellsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/upsells/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/upsells/{id}
   */
  deleteDashboardCommerceUpsellsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/upsells/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/upsells/{id}
   */
  patchDashboardCommerceUpsellsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/upsells/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/variants
   */
  getDashboardCommerceVariants(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/variants", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/variants
   */
  postDashboardCommerceVariants(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/variants", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/variants/{id}
   */
  deleteDashboardCommerceVariantsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/variants/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/variants/{id}
   */
  patchDashboardCommerceVariantsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/variants/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/waitlist-products
   */
  getDashboardCommerceWaitlistProducts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/waitlist-products", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/waitlist-products
   */
  postDashboardCommerceWaitlistProducts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/waitlist-products", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/waitlist-products/{id}
   */
  deleteDashboardCommerceWaitlistProductsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/waitlist-products/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/waitlist-products/{id}
   */
  patchDashboardCommerceWaitlistProductsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/waitlist-products/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/commerce/waitlist-restaurants
   */
  getDashboardCommerceWaitlistRestaurants(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/commerce/waitlist-restaurants", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/commerce/waitlist-restaurants
   */
  postDashboardCommerceWaitlistRestaurants(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/commerce/waitlist-restaurants", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/commerce/waitlist-restaurants/{id}
   */
  deleteDashboardCommerceWaitlistRestaurantsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/commerce/waitlist-restaurants/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/commerce/waitlist-restaurants/{id}
   */
  patchDashboardCommerceWaitlistRestaurantsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/commerce/waitlist-restaurants/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/content/overview
   */
  getDashboardContentOverview(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/content/overview", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/data/activity
   */
  getDashboardDataActivity(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/data/activity", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/data/subscribers
   */
  getDashboardDataSubscribers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/data/subscribers", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/data/teams
   */
  getDashboardDataTeams(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/data/teams", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/data/users
   */
  getDashboardDataUsers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/data/users", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/deployments
   */
  getDashboardDeployments(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/deployments", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/deployments
   */
  postDashboardDeployments(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/deployments", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/deployments/avg-time
   */
  getDashboardDeploymentsAvgTime(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/deployments/avg-time", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/deployments/count
   */
  getDashboardDeploymentsCount(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/deployments/count", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/deployments/preview
   */
  postDashboardDeploymentsPreview(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/deployments/preview", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/deployments/recent
   */
  getDashboardDeploymentsRecent(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/deployments/recent", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/deployments/rollback
   */
  postDashboardDeploymentsRollback(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/deployments/rollback", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/deployments/rollback/preview
   */
  postDashboardDeploymentsRollbackPreview(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/deployments/rollback/preview", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/deployments/script
   */
  getDashboardDeploymentsScript(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/deployments/script", {}, [], null, "application/json", [], options)
  },

  /**
   * PUT /api/dashboard/deployments/script
   */
  putDashboardDeploymentsScript(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PUT", "/api/dashboard/deployments/script", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/deployments/terminal
   */
  getDashboardDeploymentsTerminal(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/deployments/terminal", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/deployments/{id}
   */
  getDashboardDeploymentsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/deployments/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/dns
   */
  getDashboardDns(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/dns", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/email/activity
   */
  getDashboardEmailActivity(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/email/activity", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/email/captured
   */
  getDashboardEmailCaptured(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/email/captured", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/email/captured/{id}
   */
  getDashboardEmailCapturedId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/email/captured/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/email/inbox
   */
  getDashboardEmailInbox(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/email/inbox", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/email/inbox/{id}
   */
  getDashboardEmailInboxId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/email/inbox/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/email/inbox/{id}
   */
  deleteDashboardEmailInboxId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/email/inbox/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/email/inbox/{id}/attachments/{attachmentId}
   */
  getDashboardEmailInboxIdAttachmentsAttachmentId(input: { "id": string; "attachmentId": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/email/inbox/{id}/attachments/{attachmentId}", input ?? {}, [{"name":"id","in":"path","required":true},{"name":"attachmentId","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/email/preferences
   */
  getDashboardEmailPreferences(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/email/preferences", {}, [], null, "application/json", [], options)
  },

  /**
   * PUT /api/dashboard/email/preferences
   */
  putDashboardEmailPreferences(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PUT", "/api/dashboard/email/preferences", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/email/read
   */
  postDashboardEmailRead(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/email/read", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/email/send
   */
  postDashboardEmailSend(input: { body: { "to": string; "subject": string; "body": string } }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/email/send", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/email/stats
   */
  getDashboardEmailStats(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/email/stats", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/email/unread
   */
  postDashboardEmailUnread(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/email/unread", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/environment
   */
  getDashboardEnvironment(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/environment", {}, [], null, "application/json", [], options)
  },

  /**
   * PUT /api/dashboard/environment
   */
  putDashboardEnvironment(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PUT", "/api/dashboard/environment", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/event-metrics
   */
  getDashboardEventMetrics(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/event-metrics", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/event-metrics
   */
  postDashboardEventMetrics(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/event-metrics", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/files
   */
  getDashboardFiles(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/files", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/files
   */
  deleteDashboardFiles(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/files", {}, [], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/files
   */
  patchDashboardFiles(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/files", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/files/directories
   */
  postDashboardFilesDirectories(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/files/directories", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/files/duplicates
   */
  postDashboardFilesDuplicates(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/files/duplicates", {}, [], null, "application/json", [], options)
  },

  /**
   * PUT /api/dashboard/files/favorite
   */
  putDashboardFilesFavorite(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PUT", "/api/dashboard/files/favorite", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/files/inspect
   */
  getDashboardFilesInspect(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/files/inspect", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/files/reprocess
   */
  postDashboardFilesReprocess(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/files/reprocess", {}, [], null, "application/json", [], options)
  },

  /**
   * PUT /api/dashboard/files/tags
   */
  putDashboardFilesTags(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PUT", "/api/dashboard/files/tags", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/files/transform
   */
  postDashboardFilesTransform(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/files/transform", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/files/uploads
   */
  postDashboardFilesUploads(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/files/uploads", {}, [], null, "application/json", [], options)
  },

  /**
   * PUT /api/dashboard/files/visibility
   */
  putDashboardFilesVisibility(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PUT", "/api/dashboard/files/visibility", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/health
   */
  getDashboardHealth(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/health", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/home
   */
  getDashboardHome(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/home", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/insights
   */
  getDashboardInsights(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/insights", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/jobs
   */
  getDashboardJobs(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/jobs", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/jobs/definitions
   */
  getDashboardJobsDefinitions(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/jobs/definitions", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/jobs/stats
   */
  getDashboardJobsStats(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/jobs/stats", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/jobs/{id}
   */
  getDashboardJobsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/jobs/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/jobs/{id}/retry
   */
  postDashboardJobsIdRetry(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/jobs/{id}/retry", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/kanban/boards
   */
  getDashboardKanbanBoards(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/kanban/boards", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/kanban/boards
   */
  postDashboardKanbanBoards(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/kanban/boards", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/kanban/boards/reorder
   */
  postDashboardKanbanBoardsReorder(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/kanban/boards/reorder", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/kanban/boards/{id}
   */
  getDashboardKanbanBoardsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/kanban/boards/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/kanban/boards/{id}
   */
  deleteDashboardKanbanBoardsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/kanban/boards/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/kanban/boards/{id}
   */
  patchDashboardKanbanBoardsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/kanban/boards/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/kanban/cards
   */
  postDashboardKanbanCards(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/kanban/cards", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/kanban/cards/reorder
   */
  postDashboardKanbanCardsReorder(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/kanban/cards/reorder", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/kanban/cards/{id}
   */
  getDashboardKanbanCardsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/kanban/cards/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/kanban/cards/{id}
   */
  deleteDashboardKanbanCardsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/kanban/cards/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/kanban/cards/{id}
   */
  patchDashboardKanbanCardsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/kanban/cards/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/kanban/cards/{id}/assignees
   */
  postDashboardKanbanCardsIdAssignees(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/kanban/cards/{id}/assignees", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/kanban/cards/{id}/comments
   */
  postDashboardKanbanCardsIdComments(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/kanban/cards/{id}/comments", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/kanban/cards/{id}/labels
   */
  postDashboardKanbanCardsIdLabels(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/kanban/cards/{id}/labels", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/kanban/columns
   */
  postDashboardKanbanColumns(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/kanban/columns", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/kanban/columns/reorder
   */
  postDashboardKanbanColumnsReorder(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/kanban/columns/reorder", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/kanban/columns/{id}
   */
  deleteDashboardKanbanColumnsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/kanban/columns/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/kanban/columns/{id}
   */
  patchDashboardKanbanColumnsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/kanban/columns/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/kanban/comments/{id}
   */
  deleteDashboardKanbanCommentsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/kanban/comments/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/kanban/comments/{id}
   */
  patchDashboardKanbanCommentsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/kanban/comments/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/kanban/labels
   */
  postDashboardKanbanLabels(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/kanban/labels", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/kanban/labels/{id}
   */
  deleteDashboardKanbanLabelsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/kanban/labels/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/kanban/labels/{id}
   */
  patchDashboardKanbanLabelsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/kanban/labels/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/kanban/users
   */
  getDashboardKanbanUsers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/kanban/users", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/library/components
   */
  getDashboardLibraryComponents(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/library/components", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/library/components
   */
  postDashboardLibraryComponents(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/library/components", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/library/dependencies
   */
  getDashboardLibraryDependencies(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/library/dependencies", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/library/functions
   */
  getDashboardLibraryFunctions(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/library/functions", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/library/functions
   */
  postDashboardLibraryFunctions(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/library/functions", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/library/packages
   */
  getDashboardLibraryPackages(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/library/packages", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/logs
   */
  getDashboardLogs(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/logs", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/mail-settings
   */
  getDashboardMailSettings(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/mail-settings", {}, [], null, "application/json", [], options)
  },

  /**
   * PUT /api/dashboard/mail-settings
   */
  putDashboardMailSettings(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PUT", "/api/dashboard/mail-settings", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/mailboxes
   */
  getDashboardMailboxes(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/mailboxes", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/markdown
   */
  postDashboardMarkdown(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/markdown", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/marketing/abandoned-carts
   */
  getDashboardMarketingAbandonedCarts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/marketing/abandoned-carts", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/marketing/abandoned-carts/campaign
   */
  postDashboardMarketingAbandonedCartsCampaign(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/marketing/abandoned-carts/campaign", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/marketing/campaigns
   */
  getDashboardMarketingCampaigns(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/marketing/campaigns", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/marketing/campaigns
   */
  postDashboardMarketingCampaigns(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/marketing/campaigns", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/marketing/campaigns/{id}
   */
  deleteDashboardMarketingCampaignsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/marketing/campaigns/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/marketing/campaigns/{id}
   */
  patchDashboardMarketingCampaignsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/marketing/campaigns/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/marketing/campaigns/{id}/cancel
   */
  postDashboardMarketingCampaignsIdCancel(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/marketing/campaigns/{id}/cancel", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/marketing/campaigns/{id}/schedule
   */
  postDashboardMarketingCampaignsIdSchedule(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/marketing/campaigns/{id}/schedule", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/marketing/campaigns/{id}/send
   */
  postDashboardMarketingCampaignsIdSend(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/marketing/campaigns/{id}/send", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/marketing/lists
   */
  getDashboardMarketingLists(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/marketing/lists", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/marketing/lists
   */
  postDashboardMarketingLists(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/marketing/lists", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/marketing/lists/{id}
   */
  deleteDashboardMarketingListsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/marketing/lists/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/marketing/lists/{id}
   */
  patchDashboardMarketingListsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/marketing/lists/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/marketing/social-posts
   */
  getDashboardMarketingSocialPosts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/marketing/social-posts", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/marketing/social-posts
   */
  postDashboardMarketingSocialPosts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/marketing/social-posts", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/marketing/social-posts/{id}
   */
  deleteDashboardMarketingSocialPostsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/marketing/social-posts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/marketing/social-posts/{id}
   */
  patchDashboardMarketingSocialPostsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/marketing/social-posts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/models
   */
  getDashboardModels(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/models", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/models/{dashboardModel}/{id}/actions/{dashboardAction}
   */
  postDashboardModelsDashboardModelIdActionsDashboardAction(input: { "dashboardModel": string; "id": string; "dashboardAction": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/models/{dashboardModel}/{id}/actions/{dashboardAction}", input ?? {}, [{"name":"dashboardModel","in":"path","required":true},{"name":"id","in":"path","required":true},{"name":"dashboardAction","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/models/{slug}
   */
  getDashboardModelsSlug(input: { "slug": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/models/{slug}", input ?? {}, [{"name":"slug","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/models/{slug}
   */
  postDashboardModelsSlug(input: { "slug": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/models/{slug}", input ?? {}, [{"name":"slug","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/models/{slug}/export
   */
  getDashboardModelsSlugExport(input: { "slug": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/models/{slug}/export", input ?? {}, [{"name":"slug","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/models/{slug}/options
   */
  getDashboardModelsSlugOptions(input: { "slug": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/models/{slug}/options", input ?? {}, [{"name":"slug","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/models/{slug}/uploads
   */
  postDashboardModelsSlugUploads(input: { "slug": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/models/{slug}/uploads", input ?? {}, [{"name":"slug","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/models/{slug}/{id}
   */
  deleteDashboardModelsSlugId(input: { "slug": string; "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/models/{slug}/{id}", input ?? {}, [{"name":"slug","in":"path","required":true},{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/models/{slug}/{id}
   */
  patchDashboardModelsSlugId(input: { "slug": string; "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/models/{slug}/{id}", input ?? {}, [{"name":"slug","in":"path","required":true},{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/models/{slug}/{id}/related
   */
  getDashboardModelsSlugIdRelated(input: { "slug": string; "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/models/{slug}/{id}/related", input ?? {}, [{"name":"slug","in":"path","required":true},{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/models/{slug}/{id}/save
   */
  patchDashboardModelsSlugIdSave(input: { "slug": string; "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/models/{slug}/{id}/save", input ?? {}, [{"name":"slug","in":"path","required":true},{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/monitoring/errors
   */
  getDashboardMonitoringErrors(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/monitoring/errors", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/monitoring/errors
   */
  deleteDashboardMonitoringErrors(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/monitoring/errors", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/monitoring/errors/group
   */
  getDashboardMonitoringErrorsGroup(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/monitoring/errors/group", {}, [], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/monitoring/errors/ignore
   */
  patchDashboardMonitoringErrorsIgnore(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/monitoring/errors/ignore", {}, [], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/monitoring/errors/resolve
   */
  patchDashboardMonitoringErrorsResolve(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/monitoring/errors/resolve", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/monitoring/errors/stats
   */
  getDashboardMonitoringErrorsStats(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/monitoring/errors/stats", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/monitoring/errors/timeline
   */
  getDashboardMonitoringErrorsTimeline(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/monitoring/errors/timeline", {}, [], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/monitoring/errors/unresolve
   */
  patchDashboardMonitoringErrorsUnresolve(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/monitoring/errors/unresolve", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/monitoring/errors/{id}
   */
  getDashboardMonitoringErrorsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/monitoring/errors/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/notification-deliveries
   */
  getDashboardNotificationDeliveries(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/notification-deliveries", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/notification-deliveries/history
   */
  getDashboardNotificationDeliveriesHistory(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/notification-deliveries/history", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/notification-deliveries/overview
   */
  getDashboardNotificationDeliveriesOverview(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/notification-deliveries/overview", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/notification-deliveries/{id}/retry
   */
  postDashboardNotificationDeliveriesIdRetry(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/notification-deliveries/{id}/retry", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/onboarding/app
   */
  getDashboardOnboardingApp(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/onboarding/app", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/operations/audit
   */
  getDashboardOperationsAudit(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/operations/audit", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/operations/audit/application
   */
  getDashboardOperationsAuditApplication(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/operations/audit/application", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/operations/changes
   */
  getDashboardOperationsChanges(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/operations/changes", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/operations/changes/releases/{id}/decision
   */
  postDashboardOperationsChangesReleasesIdDecision(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/operations/changes/releases/{id}/decision", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/operations/incidents
   */
  getDashboardOperationsIncidents(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/operations/incidents", {}, [], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/operations/incidents/{id}
   */
  patchDashboardOperationsIncidentsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/operations/incidents/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/operations/migrations
   */
  getDashboardOperationsMigrations(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/operations/migrations", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/operations/migrations/apply
   */
  postDashboardOperationsMigrationsApply(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/operations/migrations/apply", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/operations/migrations/reconcile
   */
  postDashboardOperationsMigrationsReconcile(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/operations/migrations/reconcile", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/operations/recovery
   */
  getDashboardOperationsRecovery(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/operations/recovery", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/operations/recovery/destinations
   */
  postDashboardOperationsRecoveryDestinations(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/operations/recovery/destinations", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/operations/recovery/destinations/{id}/test
   */
  postDashboardOperationsRecoveryDestinationsIdTest(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/operations/recovery/destinations/{id}/test", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/operations/recovery/points/{id}/protection
   */
  patchDashboardOperationsRecoveryPointsIdProtection(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/operations/recovery/points/{id}/protection", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/operations/recovery/points/{id}/restore
   */
  postDashboardOperationsRecoveryPointsIdRestore(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/operations/recovery/points/{id}/restore", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/operations/recovery/points/{id}/verify
   */
  postDashboardOperationsRecoveryPointsIdVerify(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/operations/recovery/points/{id}/verify", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/operations/recovery/policies
   */
  postDashboardOperationsRecoveryPolicies(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/operations/recovery/policies", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/operations/recovery/policies/{id}/run
   */
  postDashboardOperationsRecoveryPoliciesIdRun(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/operations/recovery/policies/{id}/run", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/operations/recovery/retention
   */
  postDashboardOperationsRecoveryRetention(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/operations/recovery/retention", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/operations/scheduler
   */
  getDashboardOperationsScheduler(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/operations/scheduler", {}, [], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/operations/scheduler/{name}
   */
  patchDashboardOperationsSchedulerName(input: { "name": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/operations/scheduler/{name}", input ?? {}, [{"name":"name","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/operations/scheduler/{name}/run
   */
  postDashboardOperationsSchedulerNameRun(input: { "name": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/operations/scheduler/{name}/run", input ?? {}, [{"name":"name","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/page-builder
   */
  getDashboardPageBuilder(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/page-builder", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/page-builder
   */
  deleteDashboardPageBuilder(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/page-builder", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/page-builder/generate
   */
  postDashboardPageBuilderGenerate(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/page-builder/generate", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/page-builder/save
   */
  postDashboardPageBuilderSave(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/page-builder/save", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/pages
   */
  getDashboardPages(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/pages", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/pages
   */
  postDashboardPages(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/pages", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/pages/{id}
   */
  deleteDashboardPagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/pages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/pages/{id}
   */
  patchDashboardPagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/pages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/posts
   */
  getDashboardPosts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/posts", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/posts
   */
  postDashboardPosts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/posts", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/posts/{id}
   */
  getDashboardPostsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/posts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/posts/{id}
   */
  deleteDashboardPostsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/posts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/posts/{id}
   */
  patchDashboardPostsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/posts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/preferences
   */
  getDashboardPreferences(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/preferences", {}, [], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/preferences
   */
  patchDashboardPreferences(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/preferences", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/queries
   */
  getDashboardQueries(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/queries", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/queries/{id}
   */
  getDashboardQueriesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/queries/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/queue/batches
   */
  getDashboardQueueBatches(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/queue/batches", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/queue/batches/{id}
   */
  getDashboardQueueBatchesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/queue/batches/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/queue/batches/{id}/cancel
   */
  postDashboardQueueBatchesIdCancel(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/queue/batches/{id}/cancel", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/queue/dlq
   */
  getDashboardQueueDlq(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/queue/dlq", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/queue/dlq
   */
  deleteDashboardQueueDlq(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/queue/dlq", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/queue/dlq/{id}/retry
   */
  postDashboardQueueDlqIdRetry(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/queue/dlq/{id}/retry", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/queue/failed
   */
  deleteDashboardQueueFailed(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/queue/failed", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/queue/failed/{id}
   */
  deleteDashboardQueueFailedId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/queue/failed/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/queue/metrics
   */
  getDashboardQueueMetrics(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/queue/metrics", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/queue/pause
   */
  postDashboardQueuePause(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/queue/pause", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/queue/quarantine
   */
  getDashboardQueueQuarantine(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/queue/quarantine", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/queue/quarantine
   */
  postDashboardQueueQuarantine(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/queue/quarantine", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/queue/quarantine/{jobName}
   */
  deleteDashboardQueueQuarantineJobName(input: { "jobName": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/queue/quarantine/{jobName}", input ?? {}, [{"name":"jobName","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/queue/resume
   */
  postDashboardQueueResume(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/queue/resume", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/queue/retry-failed
   */
  postDashboardQueueRetryFailed(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/queue/retry-failed", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/queue/stats
   */
  getDashboardQueueStats(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/queue/stats", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/queue/workers
   */
  getDashboardQueueWorkers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/queue/workers", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/rbac/permissions
   */
  getDashboardRbacPermissions(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/rbac/permissions", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/rbac/permissions
   */
  postDashboardRbacPermissions(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/rbac/permissions", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/rbac/permissions/{name}
   */
  deleteDashboardRbacPermissionsName(input: { "name": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/rbac/permissions/{name}", input ?? {}, [{"name":"name","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/rbac/roles
   */
  getDashboardRbacRoles(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/rbac/roles", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/rbac/roles
   */
  postDashboardRbacRoles(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/rbac/roles", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/rbac/roles/{name}
   */
  deleteDashboardRbacRolesName(input: { "name": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/rbac/roles/{name}", input ?? {}, [{"name":"name","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/rbac/roles/{name}/permissions
   */
  getDashboardRbacRolesNamePermissions(input: { "name": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/rbac/roles/{name}/permissions", input ?? {}, [{"name":"name","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/rbac/roles/{name}/permissions
   */
  postDashboardRbacRolesNamePermissions(input: { "name": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/rbac/roles/{name}/permissions", input ?? {}, [{"name":"name","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/rbac/users
   */
  getDashboardRbacUsers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/rbac/users", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/rbac/users/{id}/roles
   */
  getDashboardRbacUsersIdRoles(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/rbac/users/{id}/roles", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/rbac/users/{id}/roles
   */
  postDashboardRbacUsersIdRoles(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/rbac/users/{id}/roles", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/realtime
   */
  getDashboardRealtime(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/realtime", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/releases
   */
  getDashboardReleases(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/releases", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/remote/commands
   */
  getDashboardRemoteCommands(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/remote/commands", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/remote/run
   */
  postDashboardRemoteRun(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/remote/run", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/remote/terminals
   */
  postDashboardRemoteTerminals(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/remote/terminals", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/remote/terminals/{id}
   */
  deleteDashboardRemoteTerminalsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/remote/terminals/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/remote/terminals/{id}/input
   */
  postDashboardRemoteTerminalsIdInput(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/remote/terminals/{id}/input", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/remote/terminals/{id}/resize
   */
  postDashboardRemoteTerminalsIdResize(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/remote/terminals/{id}/resize", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/remote/terminals/{id}/stream
   */
  getDashboardRemoteTerminalsIdStream(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/remote/terminals/{id}/stream", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/requests
   */
  getDashboardRequests(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/requests", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/search
   */
  getDashboardSearch(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/search", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/search-engine
   */
  getDashboardSearchEngine(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/search-engine", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/security/compliance
   */
  getDashboardSecurityCompliance(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/security/compliance", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/security/compliance/evidence
   */
  postDashboardSecurityComplianceEvidence(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/security/compliance/evidence", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/security/quarantine
   */
  getDashboardSecurityQuarantine(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/security/quarantine", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/security/quarantine/{id}
   */
  deleteDashboardSecurityQuarantineId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/security/quarantine/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/security/quarantine/{id}/restore
   */
  postDashboardSecurityQuarantineIdRestore(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/security/quarantine/{id}/restore", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/serverless
   */
  getDashboardServerless(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/serverless", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/servers
   */
  getDashboardServers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/servers", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/servers/{id}
   */
  getDashboardServersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/servers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/setup
   */
  postDashboardSetup(input: { body: { "name": string; "email": string; "password": string } }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/setup", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/setup/validate
   */
  postDashboardSetupValidate(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/setup/validate", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/sidebar-order
   */
  getDashboardSidebarOrder(options?: RequestOptions): Promise<ApiResult<{ [key: string]: unknown }>> {
    return request(config, "GET", "/api/dashboard/sidebar-order", {}, [], null, "application/json", [], options)
  },

  /**
   * PUT /api/dashboard/sidebar-order
   */
  putDashboardSidebarOrder(input: { body: { "order": Record<string, unknown>; "scope": string } }, options?: RequestOptions): Promise<ApiResult<{ [key: string]: unknown }>> {
    return request(config, "PUT", "/api/dashboard/sidebar-order", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/source/actions
   */
  getDashboardSourceActions(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/source/actions", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/source/commands
   */
  getDashboardSourceCommands(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/source/commands", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/source/commands/run
   */
  postDashboardSourceCommandsRun(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/source/commands/run", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/stats
   */
  getDashboardStats(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/stats", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/tags
   */
  getDashboardTags(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/tags", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/tags
   */
  postDashboardTags(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/tags", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/tags/{id}
   */
  deleteDashboardTagsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/tags/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/tags/{id}
   */
  patchDashboardTagsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/tags/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/teams/{id}/invitations
   */
  postDashboardTeamsIdInvitations(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/teams/{id}/invitations", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/teams/{id}/invitations/{invitationId}
   */
  deleteDashboardTeamsIdInvitationsInvitationId(input: { "id": string; "invitationId": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/teams/{id}/invitations/{invitationId}", input ?? {}, [{"name":"id","in":"path","required":true},{"name":"invitationId","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/teams/{id}/invitations/{invitationId}/resend
   */
  postDashboardTeamsIdInvitationsInvitationIdResend(input: { "id": string; "invitationId": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/teams/{id}/invitations/{invitationId}/resend", input ?? {}, [{"name":"id","in":"path","required":true},{"name":"invitationId","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/teams/{id}/members/{memberId}
   */
  deleteDashboardTeamsIdMembersMemberId(input: { "id": string; "memberId": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/teams/{id}/members/{memberId}", input ?? {}, [{"name":"id","in":"path","required":true},{"name":"memberId","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/teams/{id}/members/{memberId}
   */
  patchDashboardTeamsIdMembersMemberId(input: { "id": string; "memberId": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/teams/{id}/members/{memberId}", input ?? {}, [{"name":"id","in":"path","required":true},{"name":"memberId","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/teams/{id}/people
   */
  getDashboardTeamsIdPeople(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/teams/{id}/people", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/users/invitations
   */
  postDashboardUsersInvitations(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/users/invitations", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/webhooks/deliveries/{id}/redeliver
   */
  postDashboardWebhooksDeliveriesIdRedeliver(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/webhooks/deliveries/{id}/redeliver", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/webhooks/endpoints
   */
  getDashboardWebhooksEndpoints(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/webhooks/endpoints", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/webhooks/endpoints
   */
  postDashboardWebhooksEndpoints(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/webhooks/endpoints", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/dashboard/webhooks/endpoints/{id}
   */
  deleteDashboardWebhooksEndpointsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/dashboard/webhooks/endpoints/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/dashboard/webhooks/endpoints/{id}
   */
  patchDashboardWebhooksEndpointsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/dashboard/webhooks/endpoints/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/webhooks/endpoints/{id}/deliveries
   */
  getDashboardWebhooksEndpointsIdDeliveries(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/webhooks/endpoints/{id}/deliveries", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/webhooks/endpoints/{id}/rotate
   */
  postDashboardWebhooksEndpointsIdRotate(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/webhooks/endpoints/{id}/rotate", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/dashboard/webhooks/endpoints/{id}/test
   */
  postDashboardWebhooksEndpointsIdTest(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/dashboard/webhooks/endpoints/{id}/test", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/dashboard/webhooks/events
   */
  getDashboardWebhooksEvents(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/dashboard/webhooks/events", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/data/activity
   */
  getDataActivity(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/data/activity", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/data/subscribers
   */
  getDataSubscribers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/data/subscribers", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/data/teams
   */
  getDataTeams(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/data/teams", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/data/users
   */
  getDataUsers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/data/users", {}, [], null, "application/json", [], options)
  },

  /**
   * email.confirm
   */
  emailConfirm(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/email/confirm", {}, [], null, "application/json", [], options)
  },

  /**
   * email.subscribe
   */
  emailSubscribe(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/email/subscribe", {}, [], null, "application/json", [], options)
  },

  /**
   * email.unsubscribe
   */
  emailUnsubscribe(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/email/unsubscribe", {}, [], null, "application/json", [], options)
  },

  /**
   * email.unsubscribe
   */
  emailUnsubscribePost(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/email/unsubscribe", {}, [], null, "application/json", [], options)
  },

  /**
   * feedback.store
   */
  feedbackStore(input: { "token": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/feedback/{token}", input ?? {}, [{"name":"token","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/marketing/campaigns
   */
  getMarketingCampaigns(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/marketing/campaigns", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/marketing/lists
   */
  getMarketingLists(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/marketing/lists", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/marketing/social-posts
   */
  getMarketingSocialPosts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/marketing/social-posts", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/me
   */
  deleteMe(input?: { body?: { "password"?: string; "code"?: string; "ceremony"?: string; "credential"?: Record<string, unknown> } }, options?: RequestOptions): Promise<ApiResult<{ "deleted": boolean }>> {
    return request(config, "DELETE", "/api/me", input ?? {}, [], {"required":false,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * GET /api/monitoring/errors
   */
  getMonitoringErrors(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/monitoring/errors", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/monitoring/errors
   */
  deleteMonitoringErrors(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/monitoring/errors", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/monitoring/errors/group
   */
  getMonitoringErrorsGroup(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/monitoring/errors/group", {}, [], null, "application/json", [], options)
  },

  /**
   * PATCH /api/monitoring/errors/ignore
   */
  patchMonitoringErrorsIgnore(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/monitoring/errors/ignore", {}, [], null, "application/json", [], options)
  },

  /**
   * PATCH /api/monitoring/errors/resolve
   */
  patchMonitoringErrorsResolve(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/monitoring/errors/resolve", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/monitoring/errors/stats
   */
  getMonitoringErrorsStats(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/monitoring/errors/stats", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/monitoring/errors/timeline
   */
  getMonitoringErrorsTimeline(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/monitoring/errors/timeline", {}, [], null, "application/json", [], options)
  },

  /**
   * PATCH /api/monitoring/errors/unresolve
   */
  patchMonitoringErrorsUnresolve(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/monitoring/errors/unresolve", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/monitoring/errors/{id}
   */
  getMonitoringErrorsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/monitoring/errors/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * newsletter.webhooks
   */
  newsletterWebhooks(input: { "provider": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/newsletter/webhooks/{provider}", input ?? {}, [{"name":"provider","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/notifications/dashboard
   */
  getNotificationsDashboard(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/notifications/dashboard", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/notifications/email
   */
  getNotificationsEmail(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/notifications/email", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/notifications/history
   */
  getNotificationsHistory(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/notifications/history", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/notifications/sms
   */
  getNotificationsSms(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/notifications/sms", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/orders/offers/accept
   */
  postOrdersOffersAccept(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/orders/offers/accept", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/orders/offers/decline
   */
  postOrdersOffersDecline(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/orders/offers/decline", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/queries/dashboard
   */
  getQueriesDashboard(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/queries/dashboard", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/queries/frequent
   */
  getQueriesFrequent(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/queries/frequent", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/queries/prune
   */
  postQueriesPrune(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/queries/prune", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/queries/recent
   */
  getQueriesRecent(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/queries/recent", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/queries/slow
   */
  getQueriesSlow(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/queries/slow", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/queries/stats
   */
  getQueriesStats(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/queries/stats", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/queries/timeline
   */
  getQueriesTimeline(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/queries/timeline", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/queries/{id}
   */
  getQueriesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/queries/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/reviews/submit
   */
  postReviewsSubmit(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/reviews/submit", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/serverless
   */
  getServerless(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/serverless", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/settings/mail
   */
  getSettingsMail(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/settings/mail", {}, [], null, "application/json", [], options)
  },

  /**
   * PUT /api/settings/mail
   */
  putSettingsMail(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PUT", "/api/settings/mail", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/team-invitation-links/{token}
   */
  getTeamInvitationLinksToken(input: { "token": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/team-invitation-links/{token}", input ?? {}, [{"name":"token","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/team-invitations/{token}/accept
   */
  postTeamInvitationsTokenAccept(input: { "token": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/team-invitations/{token}/accept", input ?? {}, [{"name":"token","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/teams
   */
  getTeams(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "name"?: string; "description"?: string; "mailing_address"?: string; "member_count"?: number; "status"?: string; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/teams", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/teams/{id}
   */
  getTeamsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name"?: string; "description"?: string; "mailing_address"?: string; "member_count"?: number; "status"?: string; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/teams/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/teams/{id}
   */
  deleteTeamsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name"?: string; "description"?: string; "mailing_address"?: string; "member_count"?: number; "status"?: string; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/teams/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/teams/{id}
   */
  patchTeamsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name"?: string; "description"?: string; "mailing_address"?: string; "member_count"?: number; "status"?: string; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/teams/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/teams/{id}/invitations
   */
  postTeamsIdInvitations(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/teams/{id}/invitations", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/teams/{id}/invitations/{invitationId}
   */
  deleteTeamsIdInvitationsInvitationId(input: { "id": string; "invitationId": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/teams/{id}/invitations/{invitationId}", input ?? {}, [{"name":"id","in":"path","required":true},{"name":"invitationId","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/teams/{id}/invitations/{invitationId}/resend
   */
  postTeamsIdInvitationsInvitationIdResend(input: { "id": string; "invitationId": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/teams/{id}/invitations/{invitationId}/resend", input ?? {}, [{"name":"id","in":"path","required":true},{"name":"invitationId","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/teams/{id}/leave
   */
  postTeamsIdLeave(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/teams/{id}/leave", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/teams/{id}/members/{memberId}
   */
  deleteTeamsIdMembersMemberId(input: { "id": string; "memberId": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/teams/{id}/members/{memberId}", input ?? {}, [{"name":"id","in":"path","required":true},{"name":"memberId","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/teams/{id}/members/{memberId}
   */
  patchTeamsIdMembersMemberId(input: { "id": string; "memberId": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/teams/{id}/members/{memberId}", input ?? {}, [{"name":"id","in":"path","required":true},{"name":"memberId","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/teams/{id}/people
   */
  getTeamsIdPeople(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/teams/{id}/people", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/teams/{id}/switch
   */
  postTeamsIdSwitch(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/teams/{id}/switch", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/teams/{id}/transfer-ownership
   */
  postTeamsIdTransferOwnership(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/teams/{id}/transfer-ownership", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/theme-forms/save
   */
  postThemeFormsSave(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/theme-forms/save", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/updates/files/{channel}/{target}/{version}/{file}
   */
  getUpdatesFilesChannelTargetVersionFile(input: { "channel": string; "target": string; "version": string; "file": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/updates/files/{channel}/{target}/{version}/{file}", input ?? {}, [{"name":"channel","in":"path","required":true},{"name":"target","in":"path","required":true},{"name":"version","in":"path","required":true},{"name":"file","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/updates/native/files/{channel}/{target}/{version}/{file}
   */
  getUpdatesNativeFilesChannelTargetVersionFile(input: { "channel": string; "target": string; "version": string; "file": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/updates/native/files/{channel}/{target}/{version}/{file}", input ?? {}, [{"name":"channel","in":"path","required":true},{"name":"target","in":"path","required":true},{"name":"version","in":"path","required":true},{"name":"file","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/updates/native/{platform}/{arch}
   */
  getUpdatesNativePlatformArch(input: { "platform": string; "arch": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/updates/native/{platform}/{arch}", input ?? {}, [{"name":"platform","in":"path","required":true},{"name":"arch","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/updates/{platform}/{arch}
   */
  getUpdatesPlatformArch(input: { "platform": string; "arch": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/updates/{platform}/{arch}", input ?? {}, [{"name":"platform","in":"path","required":true},{"name":"arch","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/ad-inventory
   */
  getV1AdInventory(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "name": string; "format": "newsletter" | "web" | "podcast" | "recommendation"; "position": string; "rate": number; "currency": string; "capacity": number; "status": "active" | "paused" | "sold_out" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/ad-inventory", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/ad-inventory
   */
  postV1AdInventory(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "format": "newsletter" | "web" | "podcast" | "recommendation"; "position": string; "rate": number; "currency": string; "capacity": number; "status": "active" | "paused" | "sold_out" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/ad-inventory", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/ad-inventory/bulk-delete
   */
  postV1AdInventoryBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/ad-inventory/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/ad-inventory/{id}
   */
  getV1AdInventoryId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "format": "newsletter" | "web" | "podcast" | "recommendation"; "position": string; "rate": number; "currency": string; "capacity": number; "status": "active" | "paused" | "sold_out" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/ad-inventory/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/ad-inventory/{id}
   */
  putV1AdInventoryId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "format": "newsletter" | "web" | "podcast" | "recommendation"; "position": string; "rate": number; "currency": string; "capacity": number; "status": "active" | "paused" | "sold_out" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/ad-inventory/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/ad-inventory/{id}
   */
  deleteV1AdInventoryId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "format": "newsletter" | "web" | "podcast" | "recommendation"; "position": string; "rate": number; "currency": string; "capacity": number; "status": "active" | "paused" | "sold_out" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/ad-inventory/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/ad-inventory/{id}
   */
  patchV1AdInventoryId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "format": "newsletter" | "web" | "podcast" | "recommendation"; "position": string; "rate": number; "currency": string; "capacity": number; "status": "active" | "paused" | "sold_out" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/ad-inventory/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/ad-placements
   */
  getV1AdPlacements(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "slot_key": string; "rate": number; "impressions": number; "clicks": number; "status": "reserved" | "approved" | "delivered" | "cancelled"; "team_id"?: number; "advertiser_offer_id"?: number; "campaign_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/ad-placements", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/ad-placements
   */
  postV1AdPlacements(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "slot_key": string; "rate": number; "impressions": number; "clicks": number; "status": "reserved" | "approved" | "delivered" | "cancelled"; "team_id"?: number; "advertiser_offer_id"?: number; "campaign_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/ad-placements", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/ad-placements/bulk-delete
   */
  postV1AdPlacementsBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/ad-placements/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/ad-placements/{id}
   */
  getV1AdPlacementsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "slot_key": string; "rate": number; "impressions": number; "clicks": number; "status": "reserved" | "approved" | "delivered" | "cancelled"; "team_id"?: number; "advertiser_offer_id"?: number; "campaign_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/ad-placements/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/ad-placements/{id}
   */
  putV1AdPlacementsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "slot_key": string; "rate": number; "impressions": number; "clicks": number; "status": "reserved" | "approved" | "delivered" | "cancelled"; "team_id"?: number; "advertiser_offer_id"?: number; "campaign_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/ad-placements/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/ad-placements/{id}
   */
  deleteV1AdPlacementsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "slot_key": string; "rate": number; "impressions": number; "clicks": number; "status": "reserved" | "approved" | "delivered" | "cancelled"; "team_id"?: number; "advertiser_offer_id"?: number; "campaign_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/ad-placements/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/ad-placements/{id}
   */
  patchV1AdPlacementsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "slot_key": string; "rate": number; "impressions": number; "clicks": number; "status": "reserved" | "approved" | "delivered" | "cancelled"; "team_id"?: number; "advertiser_offer_id"?: number; "campaign_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/ad-placements/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/advertiser-offers
   */
  getV1AdvertiserOffers(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "name": string; "creative": string; "budget": number; "currency": string; "starts_at"?: string; "ends_at"?: string; "status": "draft" | "offered" | "accepted" | "active" | "completed" | "cancelled"; "team_id"?: number; "sponsor_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/advertiser-offers", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/advertiser-offers
   */
  postV1AdvertiserOffers(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "creative": string; "budget": number; "currency": string; "starts_at"?: string; "ends_at"?: string; "status": "draft" | "offered" | "accepted" | "active" | "completed" | "cancelled"; "team_id"?: number; "sponsor_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/advertiser-offers", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/advertiser-offers/bulk-delete
   */
  postV1AdvertiserOffersBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/advertiser-offers/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/advertiser-offers/{id}
   */
  getV1AdvertiserOffersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "creative": string; "budget": number; "currency": string; "starts_at"?: string; "ends_at"?: string; "status": "draft" | "offered" | "accepted" | "active" | "completed" | "cancelled"; "team_id"?: number; "sponsor_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/advertiser-offers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/advertiser-offers/{id}
   */
  putV1AdvertiserOffersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "creative": string; "budget": number; "currency": string; "starts_at"?: string; "ends_at"?: string; "status": "draft" | "offered" | "accepted" | "active" | "completed" | "cancelled"; "team_id"?: number; "sponsor_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/advertiser-offers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/advertiser-offers/{id}
   */
  deleteV1AdvertiserOffersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "creative": string; "budget": number; "currency": string; "starts_at"?: string; "ends_at"?: string; "status": "draft" | "offered" | "accepted" | "active" | "completed" | "cancelled"; "team_id"?: number; "sponsor_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/advertiser-offers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/advertiser-offers/{id}
   */
  patchV1AdvertiserOffersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "creative": string; "budget": number; "currency": string; "starts_at"?: string; "ends_at"?: string; "status": "draft" | "offered" | "accepted" | "active" | "completed" | "cancelled"; "team_id"?: number; "sponsor_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/advertiser-offers/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/ai-generations
   */
  getV1AiGenerations(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "purpose": "writing" | "segmentation" | "summary" | "optimization" | "recommendation"; "idempotency_key": string; "model": string; "prompt_hash": string; "provenance": string; "output": string; "input_tokens": number; "output_tokens": number; "cost": number; "status": "generating" | "draft" | "approved" | "rejected" | "published" | "failed"; "failure_reason"?: string; "approved_by"?: number; "approved_at"?: string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/ai-generations", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/ai-generations/{id}
   */
  getV1AiGenerationsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "purpose": "writing" | "segmentation" | "summary" | "optimization" | "recommendation"; "idempotency_key": string; "model": string; "prompt_hash": string; "provenance": string; "output": string; "input_tokens": number; "output_tokens": number; "cost": number; "status": "generating" | "draft" | "approved" | "rejected" | "published" | "failed"; "failure_reason"?: string; "approved_by"?: number; "approved_at"?: string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/ai-generations/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/ai-generations/{id}/decision
   */
  postV1AiGenerationsIdDecision(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/ai-generations/{id}/decision", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/ai/generate
   */
  postV1AiGenerate(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/ai/generate", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/app-keys
   */
  getV1AppKeys(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "kind": "send" | "read"; "hint": string; "created_by"?: number; "last_used_at"?: string; "revoked_at"?: string; "team_id"?: number; "connected_app_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/app-keys", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/app-keys/{id}
   */
  getV1AppKeysId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "kind": "send" | "read"; "hint": string; "created_by"?: number; "last_used_at"?: string; "revoked_at"?: string; "team_id"?: number; "connected_app_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/app-keys/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/app-sends
   */
  getV1AppSends(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "idempotency_key"?: string; "from_address": string; "authenticated": "domain" | "fallback"; "status": "sent" | "failed" | "sending"; "recipients": string; "suppressed": string; "recipient_count"?: number; "subject": string; "team_id"?: number; "connected_app_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/app-sends", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/app-sends/{id}
   */
  getV1AppSendsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "idempotency_key"?: string; "from_address": string; "authenticated": "domain" | "fallback"; "status": "sent" | "failed" | "sending"; "recipients": string; "suppressed": string; "recipient_count"?: number; "subject": string; "team_id"?: number; "connected_app_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/app-sends/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/app/contacts
   */
  postV1AppContacts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/app/contacts", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/app/signup-form
   */
  postV1AppSignupForm(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/app/signup-form", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/attribution-events
   */
  getV1AttributionEvents(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "kind": "visit" | "signup" | "conversion" | "purchase" | "renewal" | "churn"; "source": string; "medium"?: string; "campaign_key"?: string; "revenue"?: number; "currency"?: string; "occurred_at": string; "team_id"?: number; "contact_id"?: number; "commerce_event_id"?: number; "campaign_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/attribution-events", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/attribution-events/{id}
   */
  getV1AttributionEventsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "kind": "visit" | "signup" | "conversion" | "purchase" | "renewal" | "churn"; "source": string; "medium"?: string; "campaign_key"?: string; "revenue"?: number; "currency"?: string; "occurred_at": string; "team_id"?: number; "contact_id"?: number; "commerce_event_id"?: number; "campaign_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/attribution-events/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/audience-exports
   */
  getV1AudienceExports(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "status": "pending" | "processing" | "completed" | "expired" | "failed"; "filters": string; "row_count": number; "completed_at"?: string; "team_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/audience-exports", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/audience-exports/{id}
   */
  getV1AudienceExportsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "status": "pending" | "processing" | "completed" | "expired" | "failed"; "filters": string; "row_count": number; "completed_at"?: string; "team_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/audience-exports/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/audience-imports
   */
  getV1AudienceImports(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "filename": string; "status": "pending" | "validating" | "processing" | "completed" | "failed"; "mapping": string; "total_rows": number; "imported_rows": number; "rejected_rows": number; "completed_at"?: string; "team_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/audience-imports", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/audience-imports/{id}
   */
  getV1AudienceImportsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "filename": string; "status": "pending" | "validating" | "processing" | "completed" | "failed"; "mapping": string; "total_rows": number; "imported_rows": number; "rejected_rows": number; "completed_at"?: string; "team_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/audience-imports/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/audience-memberships
   */
  getV1AudienceMemberships(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "status": "active" | "pending" | "unsubscribed"; "joined_at": string; "left_at"?: string; "team_id"?: number; "audience_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/audience-memberships", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/audience-memberships/{id}
   */
  getV1AudienceMembershipsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "status": "active" | "pending" | "unsubscribed"; "joined_at": string; "left_at"?: string; "team_id"?: number; "audience_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/audience-memberships/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/audience-tags
   */
  getV1AudienceTags(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "name": string; "color": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/audience-tags", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/audience-tags
   */
  postV1AudienceTags(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "color": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/audience-tags", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/audience-tags/bulk-delete
   */
  postV1AudienceTagsBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/audience-tags/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/audience-tags/{id}
   */
  getV1AudienceTagsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "color": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/audience-tags/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/audience-tags/{id}
   */
  putV1AudienceTagsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "color": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/audience-tags/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/audience-tags/{id}
   */
  deleteV1AudienceTagsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "color": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/audience-tags/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/audience-tags/{id}
   */
  patchV1AudienceTagsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "color": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/audience-tags/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/audiences
   */
  getV1Audiences(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "name": string; "description"?: string; "channel": "all" | "email" | "sms"; "member_count": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/audiences", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/audiences
   */
  postV1Audiences(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "description"?: string; "channel": "all" | "email" | "sms"; "member_count": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/audiences", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/audiences/{id}
   */
  getV1AudiencesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "description"?: string; "channel": "all" | "email" | "sms"; "member_count": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/audiences/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/audiences/{id}
   */
  putV1AudiencesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "description"?: string; "channel": "all" | "email" | "sms"; "member_count": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/audiences/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/audiences/{id}
   */
  deleteV1AudiencesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "description"?: string; "channel": "all" | "email" | "sms"; "member_count": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/audiences/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/audiences/{id}
   */
  patchV1AudiencesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "description"?: string; "channel": "all" | "email" | "sms"; "member_count": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/audiences/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/audiences/{id}/members
   */
  postV1AudiencesIdMembers(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/audiences/{id}/members", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/audit-events
   */
  getV1AuditEvents(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "action": string; "subject_type"?: string; "subject_id"?: string; "metadata": string; "ip_address"?: string; "occurred_at": string; "team_id"?: number; "user_id"?: number }> }>> {
    return request(config, "GET", "/api/v1/audit-events", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/audit-events/{id}
   */
  getV1AuditEventsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "action": string; "subject_type"?: string; "subject_id"?: string; "metadata": string; "ip_address"?: string; "occurred_at": string; "team_id"?: number; "user_id"?: number } }>> {
    return request(config, "GET", "/api/v1/audit-events/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/automation-approvals
   */
  getV1AutomationApprovals(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "action": string; "payload": string; "status": "pending" | "approved" | "rejected" | "expired" | "cancelled"; "requested_by": number; "decided_by"?: number; "reason"?: string; "expires_at"?: string; "decided_at"?: string; "team_id"?: number; "automation_id"?: number; "automation_run_id"?: number; "automation_step_run_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/automation-approvals", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/automation-approvals/{id}
   */
  getV1AutomationApprovalsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "action": string; "payload": string; "status": "pending" | "approved" | "rejected" | "expired" | "cancelled"; "requested_by": number; "decided_by"?: number; "reason"?: string; "expires_at"?: string; "decided_at"?: string; "team_id"?: number; "automation_id"?: number; "automation_run_id"?: number; "automation_step_run_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/automation-approvals/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/automation-dead-letters
   */
  getV1AutomationDeadLetters(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "node_id": string; "payload": string; "error_class": string; "error_message": string; "attempts": number; "status": "open" | "replaying" | "recovered" | "discarded"; "recovered_by"?: number; "recovered_at"?: string; "team_id"?: number; "automation_id"?: number; "automation_run_id"?: number; "automation_step_run_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/automation-dead-letters", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/automation-dead-letters/{id}
   */
  getV1AutomationDeadLettersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "node_id": string; "payload": string; "error_class": string; "error_message": string; "attempts": number; "status": "open" | "replaying" | "recovered" | "discarded"; "recovered_by"?: number; "recovered_at"?: string; "team_id"?: number; "automation_id"?: number; "automation_run_id"?: number; "automation_step_run_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/automation-dead-letters/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/automation-dead-letters/{id}/replay
   */
  postV1AutomationDeadLettersIdReplay(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/automation-dead-letters/{id}/replay", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/automation-step-runs
   */
  getV1AutomationStepRuns(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "node_id": string; "type": string; "status": "queued" | "running" | "waiting" | "completed" | "failed" | "dead_lettered" | "cancelled"; "attempt": number; "idempotency_key": string; "input"?: string; "output"?: string; "error"?: string; "available_at"?: string; "started_at"?: string; "completed_at"?: string; "team_id"?: number; "automation_run_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/automation-step-runs", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/automation-step-runs/{id}
   */
  getV1AutomationStepRunsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "node_id": string; "type": string; "status": "queued" | "running" | "waiting" | "completed" | "failed" | "dead_lettered" | "cancelled"; "attempt": number; "idempotency_key": string; "input"?: string; "output"?: string; "error"?: string; "available_at"?: string; "started_at"?: string; "completed_at"?: string; "team_id"?: number; "automation_run_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/automation-step-runs/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/automation-versions
   */
  getV1AutomationVersions(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "version": number; "graph": string; "checksum": string; "published_by": number; "published_at": string; "team_id"?: number; "automation_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/automation-versions", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/automation-versions/{id}
   */
  getV1AutomationVersionsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "version": number; "graph": string; "checksum": string; "published_by": number; "published_at": string; "team_id"?: number; "automation_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/automation-versions/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/automations/activity
   */
  getV1AutomationsActivity(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/v1/automations/activity", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/automations/failures
   */
  getV1AutomationsFailures(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/v1/automations/failures", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/automations/{id}/publish
   */
  postV1AutomationsIdPublish(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/automations/{id}/publish", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/automations/{id}/qualifying
   */
  getV1AutomationsIdQualifying(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/v1/automations/{id}/qualifying", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/billing
   */
  getV1Billing(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/v1/billing", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/billing/plan
   */
  postV1BillingPlan(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/billing/plan", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/billing/portal
   */
  postV1BillingPortal(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/billing/portal", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/campaign-experiments
   */
  getV1CampaignExperiments(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "kind": "subject" | "sender" | "content" | "send_time"; "allocation": string; "winning_metric": "open_rate" | "click_rate" | "conversion_rate" | "revenue"; "status": "draft" | "running" | "evaluating" | "completed" | "cancelled"; "winner_variant_id"?: number; "evaluate_at"?: string; "completed_at"?: string; "team_id"?: number; "campaign_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/campaign-experiments", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/campaign-experiments/{id}
   */
  getV1CampaignExperimentsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "kind": "subject" | "sender" | "content" | "send_time"; "allocation": string; "winning_metric": "open_rate" | "click_rate" | "conversion_rate" | "revenue"; "status": "draft" | "running" | "evaluating" | "completed" | "cancelled"; "winner_variant_id"?: number; "evaluate_at"?: string; "completed_at"?: string; "team_id"?: number; "campaign_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/campaign-experiments/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/campaign-recipients
   */
  getV1CampaignRecipients(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "channel": "email" | "sms"; "status": "queued" | "sent" | "delivered" | "failed" | "suppressed" | "cancelled"; "snapshot": string; "scheduled_at"?: string; "team_id"?: number; "campaign_id"?: number; "contact_id"?: number; "campaign_variant_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/campaign-recipients", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/campaign-recipients/{id}
   */
  getV1CampaignRecipientsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "channel": "email" | "sms"; "status": "queued" | "sent" | "delivered" | "failed" | "suppressed" | "cancelled"; "snapshot": string; "scheduled_at"?: string; "team_id"?: number; "campaign_id"?: number; "contact_id"?: number; "campaign_variant_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/campaign-recipients/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/campaigns/preview
   */
  postV1CampaignsPreview(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/campaigns/preview", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/campaigns/{id}/cancel
   */
  postV1CampaignsIdCancel(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/campaigns/{id}/cancel", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/campaigns/{id}/dispatch
   */
  postV1CampaignsIdDispatch(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/campaigns/{id}/dispatch", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/campaigns/{id}/pause
   */
  postV1CampaignsIdPause(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/campaigns/{id}/pause", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/campaigns/{id}/retry
   */
  postV1CampaignsIdRetry(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/campaigns/{id}/retry", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/campaigns/{id}/test
   */
  postV1CampaignsIdTest(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/campaigns/{id}/test", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/commerce-carts
   */
  getV1CommerceCarts(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "external_id": string; "status": string; "amount"?: number; "currency"?: string; "item_count"?: number; "last_activity_at": string; "abandoned_at"?: string; "closed_at"?: string; "team_id"?: number; "commerce_connection_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/commerce-carts", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/commerce-carts/{id}
   */
  getV1CommerceCartsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "external_id": string; "status": string; "amount"?: number; "currency"?: string; "item_count"?: number; "last_activity_at": string; "abandoned_at"?: string; "closed_at"?: string; "team_id"?: number; "commerce_connection_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/commerce-carts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/commerce-connections
   */
  getV1CommerceConnections(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "provider": "stacks" | "shopify" | "woocommerce" | "stripe" | "csv" | "api"; "name": string; "external_account_id"?: string; "status": "pending" | "active" | "error" | "disabled"; "last_synced_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/commerce-connections", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/commerce-connections/{id}
   */
  getV1CommerceConnectionsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "provider": "stacks" | "shopify" | "woocommerce" | "stripe" | "csv" | "api"; "name": string; "external_account_id"?: string; "status": "pending" | "active" | "error" | "disabled"; "last_synced_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/commerce-connections/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/commerce-events
   */
  getV1CommerceEvents(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "external_id": string; "type": "product_viewed" | "cart_updated" | "checkout_started" | "order_created" | "order_paid" | "order_fulfilled" | "order_refunded" | "subscription_changed"; "amount"?: number; "currency"?: string; "payload": string; "occurred_at": string; "team_id"?: number; "commerce_connection_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/commerce-events", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/commerce-events/{id}
   */
  getV1CommerceEventsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "external_id": string; "type": "product_viewed" | "cart_updated" | "checkout_started" | "order_created" | "order_paid" | "order_fulfilled" | "order_refunded" | "subscription_changed"; "amount"?: number; "currency"?: string; "payload": string; "occurred_at": string; "team_id"?: number; "commerce_connection_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/commerce-events/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/commerce/stores
   */
  getV1CommerceStores(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/v1/commerce/stores", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/commerce/stores
   */
  postV1CommerceStores(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/commerce/stores", {}, [], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/commerce/stores/{id}
   */
  patchV1CommerceStoresId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/v1/commerce/stores/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/commissions
   */
  getV1Commissions(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "kind": "referral" | "recommendation" | "sponsorship" | "affiliate"; "gross_amount": number; "fee_basis_points": number; "fee_amount": number; "net_amount": number; "currency": string; "status": "pending" | "approved" | "payable" | "paid" | "reversed"; "payable_at"?: string; "paid_at"?: string; "team_id"?: number; "earning_id"?: number; "referral_id"?: number; "recommendation_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/commissions", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/commissions/{id}
   */
  getV1CommissionsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "kind": "referral" | "recommendation" | "sponsorship" | "affiliate"; "gross_amount": number; "fee_basis_points": number; "fee_amount": number; "net_amount": number; "currency": string; "status": "pending" | "approved" | "payable" | "paid" | "reversed"; "payable_at"?: string; "paid_at"?: string; "team_id"?: number; "earning_id"?: number; "referral_id"?: number; "recommendation_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/commissions/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/connected-apps
   */
  getV1ConnectedApps(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "name": string; "name_key": string; "sending_paused_at"?: string; "sending_paused_reason"?: string; "sending_resumed_at"?: string; "from_address"?: string; "created_by"?: number; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/connected-apps", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/connected-apps/{id}
   */
  getV1ConnectedAppsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "name_key": string; "sending_paused_at"?: string; "sending_paused_reason"?: string; "sending_resumed_at"?: string; "from_address"?: string; "created_by"?: number; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/connected-apps/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/contact-field-values
   */
  getV1ContactFieldValues(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "value"?: string; "team_id"?: number; "contact_id"?: number; "custom_field_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/contact-field-values", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/contact-field-values
   */
  postV1ContactFieldValues(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "value"?: string; "team_id"?: number; "contact_id"?: number; "custom_field_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/contact-field-values", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/contact-field-values/bulk-delete
   */
  postV1ContactFieldValuesBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/contact-field-values/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/contact-field-values/{id}
   */
  getV1ContactFieldValuesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "value"?: string; "team_id"?: number; "contact_id"?: number; "custom_field_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/contact-field-values/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/contact-field-values/{id}
   */
  putV1ContactFieldValuesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "value"?: string; "team_id"?: number; "contact_id"?: number; "custom_field_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/contact-field-values/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/contact-field-values/{id}
   */
  deleteV1ContactFieldValuesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "value"?: string; "team_id"?: number; "contact_id"?: number; "custom_field_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/contact-field-values/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/contact-field-values/{id}
   */
  patchV1ContactFieldValuesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "value"?: string; "team_id"?: number; "contact_id"?: number; "custom_field_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/contact-field-values/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/contact-identities
   */
  getV1ContactIdentities(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "channel": "email" | "sms" | "push" | "external"; "value": string; "verified_at"?: string; "is_primary": boolean; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/contact-identities", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/contact-identities
   */
  postV1ContactIdentities(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "channel": "email" | "sms" | "push" | "external"; "value": string; "verified_at"?: string; "is_primary": boolean; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/contact-identities", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/contact-identities/bulk-delete
   */
  postV1ContactIdentitiesBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/contact-identities/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/contact-identities/{id}
   */
  getV1ContactIdentitiesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "channel": "email" | "sms" | "push" | "external"; "value": string; "verified_at"?: string; "is_primary": boolean; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/contact-identities/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/contact-identities/{id}
   */
  putV1ContactIdentitiesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "channel": "email" | "sms" | "push" | "external"; "value": string; "verified_at"?: string; "is_primary": boolean; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/contact-identities/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/contact-identities/{id}
   */
  deleteV1ContactIdentitiesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "channel": "email" | "sms" | "push" | "external"; "value": string; "verified_at"?: string; "is_primary": boolean; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/contact-identities/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/contact-identities/{id}
   */
  patchV1ContactIdentitiesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "channel": "email" | "sms" | "push" | "external"; "value": string; "verified_at"?: string; "is_primary": boolean; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/contact-identities/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/contact-merges
   */
  getV1ContactMerges(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "source_contact_uuid": string; "snapshot": string; "merged_by_user_id": number; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/contact-merges", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/contact-merges/{id}
   */
  getV1ContactMergesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "source_contact_uuid": string; "snapshot": string; "merged_by_user_id": number; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/contact-merges/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/contact-tags
   */
  getV1ContactTags(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "source": string; "applied_by"?: number; "team_id"?: number; "contact_id"?: number; "audience_tag_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/contact-tags", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/contact-tags
   */
  postV1ContactTags(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "source": string; "applied_by"?: number; "team_id"?: number; "contact_id"?: number; "audience_tag_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/contact-tags", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/contact-tags/bulk-delete
   */
  postV1ContactTagsBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/contact-tags/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/contact-tags/{id}
   */
  deleteV1ContactTagsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "source": string; "applied_by"?: number; "team_id"?: number; "contact_id"?: number; "audience_tag_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/contact-tags/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/contacts
   */
  getV1Contacts(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "email"?: string; "phone"?: string; "first_name"?: string; "last_name"?: string; "status": "active" | "pending" | "unsubscribed" | "suppressed" | "archived"; "source": string; "properties"?: string; "last_engaged_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/contacts", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/contacts
   */
  postV1Contacts(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "email"?: string; "phone"?: string; "first_name"?: string; "last_name"?: string; "status": "active" | "pending" | "unsubscribed" | "suppressed" | "archived"; "source": string; "properties"?: string; "last_engaged_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/contacts", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/contacts/export
   */
  postV1ContactsExport(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/contacts/export", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/contacts/import
   */
  postV1ContactsImport(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/contacts/import", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/contacts/{id}
   */
  getV1ContactsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "email"?: string; "phone"?: string; "first_name"?: string; "last_name"?: string; "status": "active" | "pending" | "unsubscribed" | "suppressed" | "archived"; "source": string; "properties"?: string; "last_engaged_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/contacts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/contacts/{id}
   */
  deleteV1ContactsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "email"?: string; "phone"?: string; "first_name"?: string; "last_name"?: string; "status": "active" | "pending" | "unsubscribed" | "suppressed" | "archived"; "source": string; "properties"?: string; "last_engaged_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/contacts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/contacts/{id}
   */
  patchV1ContactsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "email"?: string; "phone"?: string; "first_name"?: string; "last_name"?: string; "status": "active" | "pending" | "unsubscribed" | "suppressed" | "archived"; "source": string; "properties"?: string; "last_engaged_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/contacts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/contacts/{id}/data
   */
  postV1ContactsIdData(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/contacts/{id}/data", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/custom-fields
   */
  getV1CustomFields(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "name": string; "key": string; "type": "text" | "number" | "boolean" | "date" | "select" | "json"; "options"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/custom-fields", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/custom-fields
   */
  postV1CustomFields(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "key": string; "type": "text" | "number" | "boolean" | "date" | "select" | "json"; "options"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/custom-fields", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/custom-fields/bulk-delete
   */
  postV1CustomFieldsBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/custom-fields/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/custom-fields/{id}
   */
  getV1CustomFieldsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "key": string; "type": "text" | "number" | "boolean" | "date" | "select" | "json"; "options"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/custom-fields/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/custom-fields/{id}
   */
  putV1CustomFieldsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "key": string; "type": "text" | "number" | "boolean" | "date" | "select" | "json"; "options"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/custom-fields/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/custom-fields/{id}
   */
  deleteV1CustomFieldsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "key": string; "type": "text" | "number" | "boolean" | "date" | "select" | "json"; "options"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/custom-fields/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/custom-fields/{id}
   */
  patchV1CustomFieldsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "key": string; "type": "text" | "number" | "boolean" | "date" | "select" | "json"; "options"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/custom-fields/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/data-requests
   */
  getV1DataRequests(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "type": "access" | "export" | "erasure" | "restriction" | "correction"; "status": "pending" | "verifying" | "processing" | "completed" | "rejected"; "jurisdiction"?: string; "requested_at": string; "completed_at"?: string; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/data-requests", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/data-requests/{id}
   */
  getV1DataRequestsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "type": "access" | "export" | "erasure" | "restriction" | "correction"; "status": "pending" | "verifying" | "processing" | "completed" | "rejected"; "jurisdiction"?: string; "requested_at": string; "completed_at"?: string; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/data-requests/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/data-retention-policies
   */
  getV1DataRetentionPolicies(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "kind": "contacts" | "events" | "deliveries" | "analytics" | "audit" | "integrations"; "retention_days": number; "legal_hold": boolean; "jurisdiction"?: string; "status": "active" | "paused"; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/data-retention-policies", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/data-retention-policies/{id}
   */
  getV1DataRetentionPoliciesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "kind": "contacts" | "events" | "deliveries" | "analytics" | "audit" | "integrations"; "retention_days": number; "legal_hold": boolean; "jurisdiction"?: string; "status": "active" | "paused"; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/data-retention-policies/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/delivery-attempts
   */
  getV1DeliveryAttempts(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "channel": "email" | "sms"; "provider": string; "provider_message_id"?: string; "idempotency_key": string; "attempt": number; "status": "pending" | "sending" | "deferred" | "sent" | "failed" | "dead_lettered"; "retry_class"?: "transient" | "rate_limited" | "permanent" | "suppressed"; "error_code"?: string; "error_message"?: string; "retry_at"?: string; "attempted_at": string; "team_id"?: number; "campaign_recipient_id"?: number; "campaign_send_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/delivery-attempts", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/delivery-attempts/{id}
   */
  getV1DeliveryAttemptsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "channel": "email" | "sms"; "provider": string; "provider_message_id"?: string; "idempotency_key": string; "attempt": number; "status": "pending" | "sending" | "deferred" | "sent" | "failed" | "dead_lettered"; "retry_class"?: "transient" | "rate_limited" | "permanent" | "suppressed"; "error_code"?: string; "error_message"?: string; "retry_at"?: string; "attempted_at": string; "team_id"?: number; "campaign_recipient_id"?: number; "campaign_send_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/delivery-attempts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/delivery-events
   */
  getV1DeliveryEvents(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "channel": "email" | "sms" | "push"; "type": "queued" | "sent" | "delivered" | "opened" | "clicked" | "failed" | "bounced" | "complained" | "unsubscribed"; "provider": string; "provider_event_id": string; "delivery_key": string; "payload": string; "occurred_at": string; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/delivery-events", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/delivery-events/{id}
   */
  getV1DeliveryEventsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "channel": "email" | "sms" | "push"; "type": "queued" | "sent" | "delivered" | "opened" | "clicked" | "failed" | "bounced" | "complained" | "unsubscribed"; "provider": string; "provider_event_id": string; "delivery_key": string; "payload": string; "occurred_at": string; "team_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/delivery-events/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/earnings
   */
  getV1Earnings(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "source_type": "paid_publication" | "sponsorship" | "recommendation" | "digital_product" | "referral"; "source_id": string; "gross_amount": number; "fee_amount": number; "net_amount": number; "currency": string; "occurred_at": string; "team_id"?: number; "ad_placement_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/earnings", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/earnings/{id}
   */
  getV1EarningsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "source_type": "paid_publication" | "sponsorship" | "recommendation" | "digital_product" | "referral"; "source_id": string; "gross_amount": number; "fee_amount": number; "net_amount": number; "currency": string; "occurred_at": string; "team_id"?: number; "ad_placement_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/earnings/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/earnings/{id}/reverse
   */
  postV1EarningsIdReverse(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/earnings/{id}/reverse", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/email-messages
   */
  getV1EmailMessages(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "subject": string; "preheader"?: string; "from_name": string; "from_address": string; "reply_to"?: string; "document": string; "html"?: string; "text"?: string; "revision": number; "team_id"?: number; "campaign_id"?: number; "message_template_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/email-messages", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/email-messages
   */
  postV1EmailMessages(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "subject": string; "preheader"?: string; "from_name": string; "from_address": string; "reply_to"?: string; "document": string; "html"?: string; "text"?: string; "revision": number; "team_id"?: number; "campaign_id"?: number; "message_template_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/email-messages", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/email-messages/bulk-delete
   */
  postV1EmailMessagesBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/email-messages/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/email-messages/{id}
   */
  getV1EmailMessagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "subject": string; "preheader"?: string; "from_name": string; "from_address": string; "reply_to"?: string; "document": string; "html"?: string; "text"?: string; "revision": number; "team_id"?: number; "campaign_id"?: number; "message_template_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/email-messages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/email-messages/{id}
   */
  putV1EmailMessagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "subject": string; "preheader"?: string; "from_name": string; "from_address": string; "reply_to"?: string; "document": string; "html"?: string; "text"?: string; "revision": number; "team_id"?: number; "campaign_id"?: number; "message_template_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/email-messages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/email-messages/{id}
   */
  deleteV1EmailMessagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "subject": string; "preheader"?: string; "from_name": string; "from_address": string; "reply_to"?: string; "document": string; "html"?: string; "text"?: string; "revision": number; "team_id"?: number; "campaign_id"?: number; "message_template_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/email-messages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/email-messages/{id}
   */
  patchV1EmailMessagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "subject": string; "preheader"?: string; "from_name": string; "from_address": string; "reply_to"?: string; "document": string; "html"?: string; "text"?: string; "revision": number; "team_id"?: number; "campaign_id"?: number; "message_template_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/email-messages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/entitlements
   */
  getV1Entitlements(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "key": string; "value": string; "source": "plan" | "override" | "promotion"; "expires_at"?: string; "team_id"?: number; "subscription_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/entitlements", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/entitlements/{id}
   */
  getV1EntitlementsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "key": string; "value": string; "source": "plan" | "override" | "promotion"; "expires_at"?: string; "team_id"?: number; "subscription_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/entitlements/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/episodes
   */
  getV1Episodes(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "title": string; "slug": string; "summary"?: string; "audio_url": string; "duration_seconds"?: number; "published_at"?: string; "status": "draft" | "scheduled" | "published" | "archived"; "team_id"?: number; "podcast_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/episodes", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/episodes
   */
  postV1Episodes(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "title": string; "slug": string; "summary"?: string; "audio_url": string; "duration_seconds"?: number; "published_at"?: string; "status": "draft" | "scheduled" | "published" | "archived"; "team_id"?: number; "podcast_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/episodes", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/episodes/bulk-delete
   */
  postV1EpisodesBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/episodes/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/episodes/{id}
   */
  getV1EpisodesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "title": string; "slug": string; "summary"?: string; "audio_url": string; "duration_seconds"?: number; "published_at"?: string; "status": "draft" | "scheduled" | "published" | "archived"; "team_id"?: number; "podcast_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/episodes/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/episodes/{id}
   */
  putV1EpisodesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "title": string; "slug": string; "summary"?: string; "audio_url": string; "duration_seconds"?: number; "published_at"?: string; "status": "draft" | "scheduled" | "published" | "archived"; "team_id"?: number; "podcast_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/episodes/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/episodes/{id}
   */
  deleteV1EpisodesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "title": string; "slug": string; "summary"?: string; "audio_url": string; "duration_seconds"?: number; "published_at"?: string; "status": "draft" | "scheduled" | "published" | "archived"; "team_id"?: number; "podcast_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/episodes/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/episodes/{id}
   */
  patchV1EpisodesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "title": string; "slug": string; "summary"?: string; "audio_url": string; "duration_seconds"?: number; "published_at"?: string; "status": "draft" | "scheduled" | "published" | "archived"; "team_id"?: number; "podcast_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/episodes/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/form-submissions
   */
  getV1FormSubmissions(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "payload": string; "dedupe_key": string; "source_url"?: string; "status": "accepted" | "confirmed" | "rejected" | "spam"; "team_id"?: number; "form_definition_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/form-submissions", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/form-submissions/{id}
   */
  getV1FormSubmissionsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "payload": string; "dedupe_key": string; "source_url"?: string; "status": "accepted" | "confirmed" | "rejected" | "spam"; "team_id"?: number; "form_definition_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/form-submissions/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/forms
   */
  getV1Forms(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "name": string; "slug": string; "kind": "inline" | "popup" | "landing_page" | "gated_resource"; "schema_document": string; "double_opt_in": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "site_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/forms", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/forms
   */
  postV1Forms(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "kind": "inline" | "popup" | "landing_page" | "gated_resource"; "schema_document": string; "double_opt_in": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "site_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/forms", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/forms/bulk-delete
   */
  postV1FormsBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/forms/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/forms/{id}
   */
  getV1FormsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "kind": "inline" | "popup" | "landing_page" | "gated_resource"; "schema_document": string; "double_opt_in": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "site_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/forms/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/forms/{id}
   */
  putV1FormsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "kind": "inline" | "popup" | "landing_page" | "gated_resource"; "schema_document": string; "double_opt_in": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "site_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/forms/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/forms/{id}
   */
  deleteV1FormsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "kind": "inline" | "popup" | "landing_page" | "gated_resource"; "schema_document": string; "double_opt_in": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "site_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/forms/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/forms/{id}
   */
  patchV1FormsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "kind": "inline" | "popup" | "landing_page" | "gated_resource"; "schema_document": string; "double_opt_in": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "site_id"?: number; "audience_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/forms/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/gated-resources
   */
  getV1GatedResources(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "name": string; "slug": string; "access": "subscriber" | "paid" | "product" | "segment"; "segment_id"?: number; "content": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "publication_id"?: number; "product_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/gated-resources", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/gated-resources
   */
  postV1GatedResources(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "access": "subscriber" | "paid" | "product" | "segment"; "segment_id"?: number; "content": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "publication_id"?: number; "product_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/gated-resources", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/gated-resources/bulk-delete
   */
  postV1GatedResourcesBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/gated-resources/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/gated-resources/{id}
   */
  getV1GatedResourcesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "access": "subscriber" | "paid" | "product" | "segment"; "segment_id"?: number; "content": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "publication_id"?: number; "product_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/gated-resources/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/gated-resources/{id}
   */
  putV1GatedResourcesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "access": "subscriber" | "paid" | "product" | "segment"; "segment_id"?: number; "content": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "publication_id"?: number; "product_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/gated-resources/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/gated-resources/{id}
   */
  deleteV1GatedResourcesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "access": "subscriber" | "paid" | "product" | "segment"; "segment_id"?: number; "content": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "publication_id"?: number; "product_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/gated-resources/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/gated-resources/{id}
   */
  patchV1GatedResourcesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "access": "subscriber" | "paid" | "product" | "segment"; "segment_id"?: number; "content": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "publication_id"?: number; "product_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/gated-resources/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/hq-connect-codes
   */
  getV1HqConnectCodes(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "app": string; "status": string; "failed_attempts": number; "expires_at": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/hq-connect-codes", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/integration-credentials
   */
  getV1IntegrationCredentials(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "bedrock" | "yelp" | "google_business" | "generic"; "name": string; "last_four"?: string; "rotated_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/integration-credentials", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/integration-credentials
   */
  postV1IntegrationCredentials(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "bedrock" | "yelp" | "google_business" | "generic"; "name": string; "last_four"?: string; "rotated_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/integration-credentials", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/integration-credentials/{id}
   */
  getV1IntegrationCredentialsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "bedrock" | "yelp" | "google_business" | "generic"; "name": string; "last_four"?: string; "rotated_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/integration-credentials/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/integration-credentials/{id}
   */
  deleteV1IntegrationCredentialsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "bedrock" | "yelp" | "google_business" | "generic"; "name": string; "last_four"?: string; "rotated_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/integration-credentials/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/integrations/google/callback
   */
  getV1IntegrationsGoogleCallback(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/v1/integrations/google/callback", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/integrations/google/connect
   */
  postV1IntegrationsGoogleConnect(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/integrations/google/connect", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/landing-pages
   */
  getV1LandingPages(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "name": string; "slug": string; "status": "draft" | "scheduled" | "published" | "archived"; "document": string; "seo": string; "published_at"?: string; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/landing-pages", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/landing-pages
   */
  postV1LandingPages(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "status": "draft" | "scheduled" | "published" | "archived"; "document": string; "seo": string; "published_at"?: string; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/landing-pages", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/landing-pages/bulk-delete
   */
  postV1LandingPagesBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/landing-pages/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/landing-pages/{id}
   */
  getV1LandingPagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "status": "draft" | "scheduled" | "published" | "archived"; "document": string; "seo": string; "published_at"?: string; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/landing-pages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/landing-pages/{id}
   */
  putV1LandingPagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "status": "draft" | "scheduled" | "published" | "archived"; "document": string; "seo": string; "published_at"?: string; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/landing-pages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/landing-pages/{id}
   */
  deleteV1LandingPagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "status": "draft" | "scheduled" | "published" | "archived"; "document": string; "seo": string; "published_at"?: string; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/landing-pages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/landing-pages/{id}
   */
  patchV1LandingPagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "status": "draft" | "scheduled" | "published" | "archived"; "document": string; "seo": string; "published_at"?: string; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/landing-pages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/link-pages
   */
  getV1LinkPages(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "title": string; "slug": string; "bio"?: string; "links": string; "theme": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/link-pages", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/link-pages
   */
  postV1LinkPages(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "title": string; "slug": string; "bio"?: string; "links": string; "theme": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/link-pages", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/link-pages/bulk-delete
   */
  postV1LinkPagesBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/link-pages/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/link-pages/{id}
   */
  getV1LinkPagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "title": string; "slug": string; "bio"?: string; "links": string; "theme": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/link-pages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/link-pages/{id}
   */
  putV1LinkPagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "title": string; "slug": string; "bio"?: string; "links": string; "theme": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/link-pages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/link-pages/{id}
   */
  deleteV1LinkPagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "title": string; "slug": string; "bio"?: string; "links": string; "theme": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/link-pages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/link-pages/{id}
   */
  patchV1LinkPagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "title": string; "slug": string; "bio"?: string; "links": string; "theme": string; "status": "draft" | "published" | "archived"; "team_id"?: number; "site_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/link-pages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/message-blocks
   */
  getV1MessageBlocks(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "type": "heading" | "text" | "image" | "button" | "divider" | "product" | "columns" | "footer"; "content": string; "styles"?: string; "position": number; "reusable": boolean; "team_id"?: number; "message_template_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/message-blocks", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/message-blocks
   */
  postV1MessageBlocks(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "type": "heading" | "text" | "image" | "button" | "divider" | "product" | "columns" | "footer"; "content": string; "styles"?: string; "position": number; "reusable": boolean; "team_id"?: number; "message_template_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/message-blocks", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/message-blocks/bulk-delete
   */
  postV1MessageBlocksBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/message-blocks/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/message-blocks/{id}
   */
  getV1MessageBlocksId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "type": "heading" | "text" | "image" | "button" | "divider" | "product" | "columns" | "footer"; "content": string; "styles"?: string; "position": number; "reusable": boolean; "team_id"?: number; "message_template_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/message-blocks/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/message-blocks/{id}
   */
  putV1MessageBlocksId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "type": "heading" | "text" | "image" | "button" | "divider" | "product" | "columns" | "footer"; "content": string; "styles"?: string; "position": number; "reusable": boolean; "team_id"?: number; "message_template_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/message-blocks/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/message-blocks/{id}
   */
  deleteV1MessageBlocksId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "type": "heading" | "text" | "image" | "button" | "divider" | "product" | "columns" | "footer"; "content": string; "styles"?: string; "position": number; "reusable": boolean; "team_id"?: number; "message_template_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/message-blocks/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/message-blocks/{id}
   */
  patchV1MessageBlocksId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "type": "heading" | "text" | "image" | "button" | "divider" | "product" | "columns" | "footer"; "content": string; "styles"?: string; "position": number; "reusable": boolean; "team_id"?: number; "message_template_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/message-blocks/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/message-templates
   */
  getV1MessageTemplates(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "name": string; "channel": "email" | "sms" | "landing_page"; "subject"?: string; "document": string; "plain_text"?: string; "revision": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/message-templates", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/message-templates
   */
  postV1MessageTemplates(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "channel": "email" | "sms" | "landing_page"; "subject"?: string; "document": string; "plain_text"?: string; "revision": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/message-templates", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/message-templates/bulk-delete
   */
  postV1MessageTemplatesBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/message-templates/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/message-templates/{id}
   */
  getV1MessageTemplatesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "channel": "email" | "sms" | "landing_page"; "subject"?: string; "document": string; "plain_text"?: string; "revision": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/message-templates/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/message-templates/{id}
   */
  putV1MessageTemplatesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "channel": "email" | "sms" | "landing_page"; "subject"?: string; "document": string; "plain_text"?: string; "revision": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/message-templates/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/message-templates/{id}
   */
  deleteV1MessageTemplatesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "channel": "email" | "sms" | "landing_page"; "subject"?: string; "document": string; "plain_text"?: string; "revision": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/message-templates/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/message-templates/{id}
   */
  patchV1MessageTemplatesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "channel": "email" | "sms" | "landing_page"; "subject"?: string; "document": string; "plain_text"?: string; "revision": number; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/message-templates/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/monitored-profiles
   */
  getV1MonitoredProfiles(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "business_listing" | "social_handle"; "display_name": string; "handle"?: string; "external_id": string; "location_label"?: string; "profile_url"?: string; "status": "active" | "paused" | "unconfigured" | "error"; "poll_interval_minutes": number; "next_poll_at"?: string; "last_polled_at"?: string; "last_mention_at"?: string; "cursor"?: string; "consecutive_failures": number; "last_error"?: string; "team_id"?: number; "integration_credential_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/monitored-profiles", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/monitored-profiles
   */
  postV1MonitoredProfiles(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "business_listing" | "social_handle"; "display_name": string; "handle"?: string; "external_id": string; "location_label"?: string; "profile_url"?: string; "status": "active" | "paused" | "unconfigured" | "error"; "poll_interval_minutes": number; "next_poll_at"?: string; "last_polled_at"?: string; "last_mention_at"?: string; "cursor"?: string; "consecutive_failures": number; "last_error"?: string; "team_id"?: number; "integration_credential_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/monitored-profiles", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/monitored-profiles/{id}
   */
  getV1MonitoredProfilesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "business_listing" | "social_handle"; "display_name": string; "handle"?: string; "external_id": string; "location_label"?: string; "profile_url"?: string; "status": "active" | "paused" | "unconfigured" | "error"; "poll_interval_minutes": number; "next_poll_at"?: string; "last_polled_at"?: string; "last_mention_at"?: string; "cursor"?: string; "consecutive_failures": number; "last_error"?: string; "team_id"?: number; "integration_credential_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/monitored-profiles/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/monitored-profiles/{id}
   */
  deleteV1MonitoredProfilesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "business_listing" | "social_handle"; "display_name": string; "handle"?: string; "external_id": string; "location_label"?: string; "profile_url"?: string; "status": "active" | "paused" | "unconfigured" | "error"; "poll_interval_minutes": number; "next_poll_at"?: string; "last_polled_at"?: string; "last_mention_at"?: string; "cursor"?: string; "consecutive_failures": number; "last_error"?: string; "team_id"?: number; "integration_credential_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/monitored-profiles/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/monitored-profiles/{id}
   */
  patchV1MonitoredProfilesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "business_listing" | "social_handle"; "display_name": string; "handle"?: string; "external_id": string; "location_label"?: string; "profile_url"?: string; "status": "active" | "paused" | "unconfigured" | "error"; "poll_interval_minutes": number; "next_poll_at"?: string; "last_polled_at"?: string; "last_mention_at"?: string; "cursor"?: string; "consecutive_failures": number; "last_error"?: string; "team_id"?: number; "integration_credential_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/monitored-profiles/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/payouts
   */
  getV1Payouts(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "provider_id"?: string; "amount": number; "currency": string; "status": "pending" | "processing" | "paid" | "failed" | "cancelled"; "scheduled_at"?: string; "paid_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/payouts", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/payouts/{id}
   */
  getV1PayoutsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "provider_id"?: string; "amount": number; "currency": string; "status": "pending" | "processing" | "paid" | "failed" | "cancelled"; "scheduled_at"?: string; "paid_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/payouts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/podcasts
   */
  getV1Podcasts(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "title": string; "slug": string; "description"?: string; "author": string; "explicit": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/podcasts", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/podcasts
   */
  postV1Podcasts(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "title": string; "slug": string; "description"?: string; "author": string; "explicit": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/podcasts", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/podcasts/bulk-delete
   */
  postV1PodcastsBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/podcasts/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/podcasts/{id}
   */
  getV1PodcastsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "title": string; "slug": string; "description"?: string; "author": string; "explicit": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/podcasts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/podcasts/{id}
   */
  putV1PodcastsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "title": string; "slug": string; "description"?: string; "author": string; "explicit": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/podcasts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/podcasts/{id}
   */
  deleteV1PodcastsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "title": string; "slug": string; "description"?: string; "author": string; "explicit": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/podcasts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/podcasts/{id}
   */
  patchV1PodcastsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "title": string; "slug": string; "description"?: string; "author": string; "explicit": boolean; "status": "draft" | "active" | "archived"; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/podcasts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/publication-members
   */
  getV1PublicationMembers(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "status": "pending" | "active" | "cancelled" | "past_due"; "tier": string; "started_at"?: string; "ended_at"?: string; "team_id"?: number; "publication_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/publication-members", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/publication-members/{id}
   */
  getV1PublicationMembersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "status": "pending" | "active" | "cancelled" | "past_due"; "tier": string; "started_at"?: string; "ended_at"?: string; "team_id"?: number; "publication_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/publication-members/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/publications
   */
  getV1Publications(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "name": string; "slug": string; "description"?: string; "status": "draft" | "active" | "paused" | "archived"; "access": "free" | "paid" | "mixed"; "settings"?: string; "team_id"?: number; "site_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/publications", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/publications
   */
  postV1Publications(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "description"?: string; "status": "draft" | "active" | "paused" | "archived"; "access": "free" | "paid" | "mixed"; "settings"?: string; "team_id"?: number; "site_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/publications", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/publications/bulk-delete
   */
  postV1PublicationsBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/publications/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/publications/{id}
   */
  getV1PublicationsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "description"?: string; "status": "draft" | "active" | "paused" | "archived"; "access": "free" | "paid" | "mixed"; "settings"?: string; "team_id"?: number; "site_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/publications/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/publications/{id}
   */
  putV1PublicationsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "description"?: string; "status": "draft" | "active" | "paused" | "archived"; "access": "free" | "paid" | "mixed"; "settings"?: string; "team_id"?: number; "site_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/publications/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/publications/{id}
   */
  deleteV1PublicationsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "description"?: string; "status": "draft" | "active" | "paused" | "archived"; "access": "free" | "paid" | "mixed"; "settings"?: string; "team_id"?: number; "site_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/publications/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/publications/{id}
   */
  patchV1PublicationsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "slug": string; "description"?: string; "status": "draft" | "active" | "paused" | "archived"; "access": "free" | "paid" | "mixed"; "settings"?: string; "team_id"?: number; "site_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/publications/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/recommendations
   */
  getV1Recommendations(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "partner_publication_id": number; "direction": "outbound" | "inbound" | "exchange"; "status": "pending" | "active" | "paused" | "declined" | "ended"; "reward_amount": number; "currency": string; "terms": string; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/recommendations", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/recommendations
   */
  postV1Recommendations(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "partner_publication_id": number; "direction": "outbound" | "inbound" | "exchange"; "status": "pending" | "active" | "paused" | "declined" | "ended"; "reward_amount": number; "currency": string; "terms": string; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/recommendations", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/recommendations/bulk-delete
   */
  postV1RecommendationsBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/recommendations/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/recommendations/{id}
   */
  getV1RecommendationsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "partner_publication_id": number; "direction": "outbound" | "inbound" | "exchange"; "status": "pending" | "active" | "paused" | "declined" | "ended"; "reward_amount": number; "currency": string; "terms": string; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/recommendations/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/recommendations/{id}
   */
  putV1RecommendationsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "partner_publication_id": number; "direction": "outbound" | "inbound" | "exchange"; "status": "pending" | "active" | "paused" | "declined" | "ended"; "reward_amount": number; "currency": string; "terms": string; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/recommendations/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/recommendations/{id}
   */
  deleteV1RecommendationsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "partner_publication_id": number; "direction": "outbound" | "inbound" | "exchange"; "status": "pending" | "active" | "paused" | "declined" | "ended"; "reward_amount": number; "currency": string; "terms": string; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/recommendations/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/recommendations/{id}
   */
  patchV1RecommendationsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "partner_publication_id": number; "direction": "outbound" | "inbound" | "exchange"; "status": "pending" | "active" | "paused" | "declined" | "ended"; "reward_amount": number; "currency": string; "terms": string; "team_id"?: number; "publication_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/recommendations/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/referrals
   */
  getV1Referrals(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "code": string; "status": "clicked" | "pending" | "qualified" | "rewarded" | "rejected"; "reward"?: string; "qualified_at"?: string; "team_id"?: number; "publication_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/referrals", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/referrals/{id}
   */
  getV1ReferralsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "code": string; "status": "clicked" | "pending" | "qualified" | "rewarded" | "rejected"; "reward"?: string; "qualified_at"?: string; "team_id"?: number; "publication_id"?: number; "contact_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/referrals/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/reputation-alert-rules
   */
  getV1ReputationAlertRules(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "name": string; "metric": "negative_mention_count" | "mention_volume" | "average_rating" | "average_sentiment" | "unanswered_negative_count"; "comparator": "gte" | "lte"; "threshold": number; "window_minutes": number; "minimum_sample_size": number; "platforms": string; "severity": "info" | "warning" | "critical"; "channels": string; "cooldown_minutes": number; "status": "active" | "paused"; "next_evaluation_at"?: string; "last_evaluated_at"?: string; "last_triggered_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/reputation-alert-rules", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/reputation-alert-rules
   */
  postV1ReputationAlertRules(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "metric": "negative_mention_count" | "mention_volume" | "average_rating" | "average_sentiment" | "unanswered_negative_count"; "comparator": "gte" | "lte"; "threshold": number; "window_minutes": number; "minimum_sample_size": number; "platforms": string; "severity": "info" | "warning" | "critical"; "channels": string; "cooldown_minutes": number; "status": "active" | "paused"; "next_evaluation_at"?: string; "last_evaluated_at"?: string; "last_triggered_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/reputation-alert-rules", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/reputation-alert-rules/{id}
   */
  getV1ReputationAlertRulesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "metric": "negative_mention_count" | "mention_volume" | "average_rating" | "average_sentiment" | "unanswered_negative_count"; "comparator": "gte" | "lte"; "threshold": number; "window_minutes": number; "minimum_sample_size": number; "platforms": string; "severity": "info" | "warning" | "critical"; "channels": string; "cooldown_minutes": number; "status": "active" | "paused"; "next_evaluation_at"?: string; "last_evaluated_at"?: string; "last_triggered_at"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/reputation-alert-rules/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/reputation-alerts
   */
  getV1ReputationAlerts(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "fingerprint": string; "metric": "negative_mention_count" | "mention_volume" | "average_rating" | "average_sentiment" | "unanswered_negative_count"; "severity": "info" | "warning" | "critical"; "observed_value": number; "threshold_value": number; "sample_size": number; "window_start": string; "window_end": string; "status": "open" | "acknowledged" | "resolved"; "context": string; "notified_channels": string; "acknowledged_by"?: number; "acknowledged_at"?: string; "resolved_at"?: string; "team_id"?: number; "reputation_alert_rule_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/reputation-alerts", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/reputation-alerts/{id}
   */
  getV1ReputationAlertsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "fingerprint": string; "metric": "negative_mention_count" | "mention_volume" | "average_rating" | "average_sentiment" | "unanswered_negative_count"; "severity": "info" | "warning" | "critical"; "observed_value": number; "threshold_value": number; "sample_size": number; "window_start": string; "window_end": string; "status": "open" | "acknowledged" | "resolved"; "context": string; "notified_channels": string; "acknowledged_by"?: number; "acknowledged_at"?: string; "resolved_at"?: string; "team_id"?: number; "reputation_alert_rule_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/reputation-alerts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/reputation-alerts/{id}/decision
   */
  postV1ReputationAlertsIdDecision(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/reputation-alerts/{id}/decision", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/reputation-mentions
   */
  getV1ReputationMentions(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "review" | "comment" | "mention" | "question"; "external_id": string; "author_name"?: string; "author_handle"?: string; "body": string; "rating"?: number; "sentiment": "positive" | "neutral" | "negative" | "unknown"; "sentiment_score": number; "language"?: string; "url"?: string; "status": "new" | "triaged" | "responded" | "ignored"; "responded_at"?: string; "responded_by"?: number; "raw": string; "posted_at": string; "fetched_at": string; "team_id"?: number; "monitored_profile_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/reputation-mentions", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/reputation-mentions/{id}
   */
  getV1ReputationMentionsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "platform": "google_business" | "yelp" | "facebook" | "instagram" | "x" | "tiktok" | "linkedin" | "youtube" | "trustpilot" | "reddit"; "kind": "review" | "comment" | "mention" | "question"; "external_id": string; "author_name"?: string; "author_handle"?: string; "body": string; "rating"?: number; "sentiment": "positive" | "neutral" | "negative" | "unknown"; "sentiment_score": number; "language"?: string; "url"?: string; "status": "new" | "triaged" | "responded" | "ignored"; "responded_at"?: string; "responded_by"?: number; "raw": string; "posted_at": string; "fetched_at": string; "team_id"?: number; "monitored_profile_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/reputation-mentions/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/reputation-mentions/{id}/triage
   */
  postV1ReputationMentionsIdTriage(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/reputation-mentions/{id}/triage", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/segment-rules
   */
  getV1SegmentRules(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "field": string; "operator": "equals" | "not_equals" | "contains" | "greater_than" | "less_than" | "before" | "after" | "exists" | "not_exists" | "in"; "value"?: string; "position": number; "team_id"?: number; "segment_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/segment-rules", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/segment-rules/{id}
   */
  getV1SegmentRulesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "field": string; "operator": "equals" | "not_equals" | "contains" | "greater_than" | "less_than" | "before" | "after" | "exists" | "not_exists" | "in"; "value"?: string; "position": number; "team_id"?: number; "segment_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/segment-rules/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/segment-snapshots
   */
  getV1SegmentSnapshots(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "rule_checksum": string; "contact_ids": string; "contact_count": number; "source": "campaign" | "automation" | "export" | "preview"; "created_by": number; "team_id"?: number; "segment_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/segment-snapshots", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/segment-snapshots/{id}
   */
  getV1SegmentSnapshotsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "rule_checksum": string; "contact_ids": string; "contact_count": number; "source": "campaign" | "automation" | "export" | "preview"; "created_by": number; "team_id"?: number; "segment_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/segment-snapshots/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/segments
   */
  getV1Segments(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "name": string; "description"?: string; "match_type": "all" | "any"; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/segments", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/segments
   */
  postV1Segments(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "description"?: string; "match_type": "all" | "any"; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/segments", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/segments/preview
   */
  postV1SegmentsPreview(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/segments/preview", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/segments/{id}
   */
  getV1SegmentsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "description"?: string; "match_type": "all" | "any"; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/segments/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/segments/{id}
   */
  deleteV1SegmentsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "description"?: string; "match_type": "all" | "any"; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/segments/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/segments/{id}
   */
  patchV1SegmentsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "description"?: string; "match_type": "all" | "any"; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/segments/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/send
   */
  postV1Send(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/send", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/sender-domain-keys
   */
  getV1SenderDomainKeys(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "selector": string; "public_key": string; "dkim_verified_at"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/sender-domain-keys", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/sender-domain-keys/{id}
   */
  getV1SenderDomainKeysId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "selector": string; "public_key": string; "dkim_verified_at"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/sender-domain-keys/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/sender-domains
   */
  getV1SenderDomains(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/v1/sender-domains", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/sender-domains
   */
  postV1SenderDomains(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/sender-domains", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/sender-domains/{id}
   */
  deleteV1SenderDomainsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/v1/sender-domains/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/sender-domains/{id}/verify
   */
  postV1SenderDomainsIdVerify(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/sender-domains/{id}/verify", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/sender-identities
   */
  getV1SenderIdentities(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "channel": "email" | "sms"; "name": string; "address": string; "reply_to"?: string; "status": "pending" | "verified" | "disabled" | "failed"; "verification"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/sender-identities", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/sender-identities
   */
  postV1SenderIdentities(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "channel": "email" | "sms"; "name": string; "address": string; "reply_to"?: string; "status": "pending" | "verified" | "disabled" | "failed"; "verification"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/sender-identities", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/sender-identities/{id}
   */
  getV1SenderIdentitiesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "channel": "email" | "sms"; "name": string; "address": string; "reply_to"?: string; "status": "pending" | "verified" | "disabled" | "failed"; "verification"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/sender-identities/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/sender-identities/{id}
   */
  deleteV1SenderIdentitiesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "channel": "email" | "sms"; "name": string; "address": string; "reply_to"?: string; "status": "pending" | "verified" | "disabled" | "failed"; "verification"?: string; "team_id"?: number; "sender_domain_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/sender-identities/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/sending-domain
   */
  postV1SendingDomain(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/sending-domain", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/sending-domain/verify
   */
  postV1SendingDomainVerify(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/sending-domain/verify", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/sms-messages
   */
  getV1SmsMessages(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "body": string; "encoding": "gsm7" | "ucs2"; "segment_count": number; "stop_language_included": boolean; "quiet_hours_timezone": string; "revision": number; "team_id"?: number; "campaign_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/sms-messages", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/sms-messages
   */
  postV1SmsMessages(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "body": string; "encoding": "gsm7" | "ucs2"; "segment_count": number; "stop_language_included": boolean; "quiet_hours_timezone": string; "revision": number; "team_id"?: number; "campaign_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/sms-messages", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/sms-messages/bulk-delete
   */
  postV1SmsMessagesBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/sms-messages/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/sms-messages/{id}
   */
  getV1SmsMessagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "body": string; "encoding": "gsm7" | "ucs2"; "segment_count": number; "stop_language_included": boolean; "quiet_hours_timezone": string; "revision": number; "team_id"?: number; "campaign_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/sms-messages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/sms-messages/{id}
   */
  putV1SmsMessagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "body": string; "encoding": "gsm7" | "ucs2"; "segment_count": number; "stop_language_included": boolean; "quiet_hours_timezone": string; "revision": number; "team_id"?: number; "campaign_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/sms-messages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/sms-messages/{id}
   */
  deleteV1SmsMessagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "body": string; "encoding": "gsm7" | "ucs2"; "segment_count": number; "stop_language_included": boolean; "quiet_hours_timezone": string; "revision": number; "team_id"?: number; "campaign_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/sms-messages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/sms-messages/{id}
   */
  patchV1SmsMessagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "body": string; "encoding": "gsm7" | "ucs2"; "segment_count": number; "stop_language_included": boolean; "quiet_hours_timezone": string; "revision": number; "team_id"?: number; "campaign_id"?: number; "sender_identity_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/sms-messages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/sponsors
   */
  getV1Sponsors(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "name": string; "contact_email": string; "website"?: string; "status": "prospect" | "active" | "paused" | "blocked"; "notes"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/sponsors", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/sponsors
   */
  postV1Sponsors(options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "contact_email": string; "website"?: string; "status": "prospect" | "active" | "paused" | "blocked"; "notes"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "POST", "/api/v1/sponsors", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/sponsors/bulk-delete
   */
  postV1SponsorsBulkDelete(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/sponsors/bulk-delete", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/sponsors/{id}
   */
  getV1SponsorsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "contact_email": string; "website"?: string; "status": "prospect" | "active" | "paused" | "blocked"; "notes"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/sponsors/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /api/v1/sponsors/{id}
   */
  putV1SponsorsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "contact_email": string; "website"?: string; "status": "prospect" | "active" | "paused" | "blocked"; "notes"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PUT", "/api/v1/sponsors/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/sponsors/{id}
   */
  deleteV1SponsorsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "contact_email": string; "website"?: string; "status": "prospect" | "active" | "paused" | "blocked"; "notes"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "DELETE", "/api/v1/sponsors/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/sponsors/{id}
   */
  patchV1SponsorsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "contact_email": string; "website"?: string; "status": "prospect" | "active" | "paused" | "blocked"; "notes"?: string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "PATCH", "/api/v1/sponsors/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/sponsors/{id}/payments
   */
  postV1SponsorsIdPayments(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/sponsors/{id}/payments", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/subscriptions
   */
  getV1Subscriptions(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "type": string; "plan": string; "provider_id": string; "provider_status": string; "unit_price": number; "provider_type": string; "provider_price_id"?: string; "provider_customer_id"?: string; "quantity": number; "cancel_at_period_end": boolean; "trial_ends_at"?: string; "ends_at"?: string; "last_used_at"?: string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/subscriptions", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/subscriptions/{id}
   */
  getV1SubscriptionsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "type": string; "plan": string; "provider_id": string; "provider_status": string; "unit_price": number; "provider_type": string; "provider_price_id"?: string; "provider_customer_id"?: string; "quantity": number; "cancel_at_period_end": boolean; "trial_ends_at"?: string; "ends_at"?: string; "last_used_at"?: string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/subscriptions/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/summary
   */
  getV1Summary(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/v1/summary", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/team/people
   */
  getV1TeamPeople(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/v1/team/people", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/teams/{id}/invitations
   */
  postV1TeamsIdInvitations(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/teams/{id}/invitations", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/teams/{id}/invitations/{invitationId}
   */
  deleteV1TeamsIdInvitationsInvitationId(input: { "id": string; "invitationId": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/v1/teams/{id}/invitations/{invitationId}", input ?? {}, [{"name":"id","in":"path","required":true},{"name":"invitationId","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/teams/{id}/invitations/{invitationId}/resend
   */
  postV1TeamsIdInvitationsInvitationIdResend(input: { "id": string; "invitationId": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/teams/{id}/invitations/{invitationId}/resend", input ?? {}, [{"name":"id","in":"path","required":true},{"name":"invitationId","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /api/v1/teams/{id}/members/{memberId}
   */
  deleteV1TeamsIdMembersMemberId(input: { "id": string; "memberId": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/api/v1/teams/{id}/members/{memberId}", input ?? {}, [{"name":"id","in":"path","required":true},{"name":"memberId","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/teams/{id}/members/{memberId}
   */
  patchV1TeamsIdMembersMemberId(input: { "id": string; "memberId": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/v1/teams/{id}/members/{memberId}", input ?? {}, [{"name":"id","in":"path","required":true},{"name":"memberId","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/usage
   */
  getV1Usage(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/v1/usage", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/usage-events
   */
  getV1UsageEvents(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "meter": string; "quantity": number; "source_type": string; "source_id"?: string; "idempotency_key": string; "provider_cost": number; "metadata": string; "occurred_at": string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/usage-events", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/usage-events/{id}
   */
  getV1UsageEventsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "meter": string; "quantity": number; "source_type": string; "source_id"?: string; "idempotency_key": string; "provider_cost": number; "metadata": string; "occurred_at": string; "team_id"?: number; "user_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/usage-events/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/usage-meters
   */
  getV1UsageMeters(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "key": "contacts" | "emails" | "sms_segments" | "ai_generations" | "custom_domains"; "quantity": number; "included_quantity"?: number; "period_start": string; "period_end": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/usage-meters", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/usage-meters/{id}
   */
  getV1UsageMetersId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "key": "contacts" | "emails" | "sms_segments" | "ai_generations" | "custom_domains"; "quantity": number; "included_quantity"?: number; "period_start": string; "period_end": string; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/usage-meters/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/webhook-endpoints
   */
  getV1WebhookEndpoints(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "name": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "generic"; "direction": "inbound" | "outbound"; "url"?: string; "events": string; "status": "active" | "paused" | "failing"; "team_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/webhook-endpoints", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/webhook-endpoints/{id}
   */
  getV1WebhookEndpointsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "name": string; "provider": "twilio" | "stripe" | "shopify" | "woocommerce" | "mail" | "generic"; "direction": "inbound" | "outbound"; "url"?: string; "events": string; "status": "active" | "paused" | "failing"; "team_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/webhook-endpoints/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/webhook-events
   */
  getV1WebhookEvents(options?: RequestOptions): Promise<ApiResult<{ "data": Array<{ "id": number; "uuid": string; "provider": string; "provider_event_id": string; "type": string; "status": "received" | "processing" | "processed" | "failed" | "dead_lettered"; "signature_verified": boolean; "attempts": number; "error"?: string; "processed_at"?: string; "team_id"?: number; "webhook_endpoint_id"?: number; "created_at"?: string; "updated_at"?: string }> }>> {
    return request(config, "GET", "/api/v1/webhook-events", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/webhook-events/{id}
   */
  getV1WebhookEventsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<{ "data": { "id": number; "uuid": string; "provider": string; "provider_event_id": string; "type": string; "status": "received" | "processing" | "processed" | "failed" | "dead_lettered"; "signature_verified": boolean; "attempts": number; "error"?: string; "processed_at"?: string; "team_id"?: number; "webhook_endpoint_id"?: number; "created_at"?: string; "updated_at"?: string } }>> {
    return request(config, "GET", "/api/v1/webhook-events/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/workspace
   */
  getV1Workspace(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/v1/workspace", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/workspace/analytics
   */
  getV1WorkspaceAnalytics(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/v1/workspace/analytics", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/workspace/settings
   */
  getV1WorkspaceSettings(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/v1/workspace/settings", {}, [], null, "application/json", [], options)
  },

  /**
   * PATCH /api/v1/workspace/settings
   */
  patchV1WorkspaceSettings(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/api/v1/workspace/settings", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/workspace/setup
   */
  getV1WorkspaceSetup(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/v1/workspace/setup", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /api/v1/workspaces
   */
  getV1Workspaces(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/api/v1/workspaces", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/v1/workspaces/active
   */
  postV1WorkspacesActive(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/v1/workspaces/active", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/webhooks/stripe
   */
  postWebhooksStripe(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/webhooks/stripe", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/webhooks/twilio/inbound
   */
  postWebhooksTwilioInbound(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/webhooks/twilio/inbound", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/webhooks/twilio/status
   */
  postWebhooksTwilioStatus(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/webhooks/twilio/status", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /api/webhooks/{provider}/{endpoint}
   */
  postWebhooksProviderEndpoint(input: { "provider": string; "endpoint": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/api/webhooks/{provider}/{endpoint}", input ?? {}, [{"name":"provider","in":"path","required":true},{"name":"endpoint","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /auth/abilities
   */
  getAuthAbilities(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/auth/abilities", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /auth/magic-link
   */
  postAuthMagicLink(input: { body: { "email": string } }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/auth/magic-link", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * POST /auth/magic-link/consume
   */
  postAuthMagicLinkConsume(input: { body: { "token": string } }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/auth/magic-link/consume", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * GET /auth/oauth/clients
   */
  getAuthOauthClients(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/auth/oauth/clients", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /auth/oauth/clients
   */
  postAuthOauthClients(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/auth/oauth/clients", {}, [], null, "application/json", [], options)
  },

  /**
   * PATCH /auth/oauth/clients/{id}
   */
  patchAuthOauthClientsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/auth/oauth/clients/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /auth/oauth/clients/{id}/disable
   */
  postAuthOauthClientsIdDisable(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/auth/oauth/clients/{id}/disable", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /auth/oauth/clients/{id}/rotate-secret
   */
  postAuthOauthClientsIdRotateSecret(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/auth/oauth/clients/{id}/rotate-secret", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /auth/oauth/connections
   */
  getAuthOauthConnections(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/auth/oauth/connections", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /auth/oauth/connections/{id}/disconnect
   */
  postAuthOauthConnectionsIdDisconnect(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/auth/oauth/connections/{id}/disconnect", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /auth/passkeys
   */
  getAuthPasskeys(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/auth/passkeys", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /auth/passkeys/authentication
   */
  postAuthPasskeysAuthentication(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/auth/passkeys/authentication", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /auth/passkeys/authentication/options
   */
  postAuthPasskeysAuthenticationOptions(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/auth/passkeys/authentication/options", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /auth/passkeys/confirmation/options
   */
  postAuthPasskeysConfirmationOptions(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/auth/passkeys/confirmation/options", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /auth/passkeys/registration
   */
  postAuthPasskeysRegistration(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/auth/passkeys/registration", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /auth/passkeys/registration/options
   */
  postAuthPasskeysRegistrationOptions(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/auth/passkeys/registration/options", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /auth/passkeys/{id}
   */
  deleteAuthPasskeysId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/auth/passkeys/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /auth/passkeys/{id}
   */
  patchAuthPasskeysId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/auth/passkeys/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /auth/refresh
   */
  postAuthRefresh(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/auth/refresh", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /auth/token
   */
  postAuthToken(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/auth/token", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /auth/tokens
   */
  getAuthTokens(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/auth/tokens", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /auth/tokens/{id}
   */
  deleteAuthTokensId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/auth/tokens/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /cms/authors
   */
  getCmsAuthors(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/cms/authors", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /cms/authors
   */
  postCmsAuthors(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/cms/authors", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /cms/authors/{id}
   */
  getCmsAuthorsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/cms/authors/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /cms/authors/{id}
   */
  deleteCmsAuthorsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/cms/authors/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /cms/authors/{id}
   */
  patchCmsAuthorsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/cms/authors/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /cms/categories
   */
  getCmsCategories(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/cms/categories", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /cms/categories
   */
  postCmsCategories(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/cms/categories", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /cms/categories/{id}
   */
  getCmsCategoriesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/cms/categories/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /cms/categories/{id}
   */
  deleteCmsCategoriesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/cms/categories/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /cms/categories/{id}
   */
  patchCmsCategoriesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/cms/categories/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /cms/comments
   */
  getCmsComments(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/cms/comments", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /cms/comments
   */
  postCmsComments(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/cms/comments", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /cms/comments/{id}
   */
  getCmsCommentsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/cms/comments/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /cms/comments/{id}
   */
  deleteCmsCommentsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/cms/comments/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /cms/comments/{id}
   */
  patchCmsCommentsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/cms/comments/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /cms/dashboard
   */
  getCmsDashboard(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/cms/dashboard", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /cms/files
   */
  getCmsFiles(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/cms/files", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /cms/pages
   */
  getCmsPages(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/cms/pages", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /cms/pages
   */
  postCmsPages(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/cms/pages", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /cms/pages/{id}
   */
  deleteCmsPagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/cms/pages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /cms/pages/{id}
   */
  patchCmsPagesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/cms/pages/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /cms/posts
   */
  getCmsPosts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/cms/posts", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /cms/posts
   */
  postCmsPosts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/cms/posts", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /cms/posts/{id}
   */
  getCmsPostsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/cms/posts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /cms/posts/{id}
   */
  deleteCmsPostsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/cms/posts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /cms/posts/{id}
   */
  patchCmsPostsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/cms/posts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /cms/posts/{id}/views
   */
  patchCmsPostsIdViews(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/cms/posts/{id}/views", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /cms/tags
   */
  getCmsTags(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/cms/tags", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /cms/tags
   */
  postCmsTags(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/cms/tags", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /cms/tags/{id}
   */
  getCmsTagsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/cms/tags/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /cms/tags/{id}
   */
  deleteCmsTagsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/cms/tags/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /cms/tags/{id}
   */
  patchCmsTagsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/cms/tags/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /confirm-password
   */
  postConfirmPassword(input: { body: { "password": string } }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/confirm-password", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * GET /confirm/{token}
   */
  getConfirmToken(input: { "token": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/confirm/{token}", input ?? {}, [{"name":"token","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /confirm/{token}
   */
  postConfirmToken(input: { "token": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/confirm/{token}", input ?? {}, [{"name":"token","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/activity
   */
  getDashboardActivity2(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/activity", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/buddy
   */
  getDashboardBuddy(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/buddy", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/cms/authors
   */
  getDashboardCmsAuthors(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/cms/authors", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/cms/categories
   */
  getDashboardCmsCategories(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/cms/categories", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/cms/comments
   */
  getDashboardCmsComments(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/cms/comments", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/cms/pages
   */
  getDashboardCmsPages(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/cms/pages", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/cms/posts
   */
  getDashboardCmsPosts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/cms/posts", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/cms/tags
   */
  getDashboardCmsTags(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/cms/tags", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/commerce/coupons
   */
  getDashboardCommerceCoupons2(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/commerce/coupons", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/commerce/customers
   */
  getDashboardCommerceCustomers2(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/commerce/customers", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/commerce/delivery
   */
  getDashboardCommerceDelivery2(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/commerce/delivery", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/commerce/discounts
   */
  getDashboardCommerceDiscounts2(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/commerce/discounts", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/commerce/gift-cards
   */
  getDashboardCommerceGiftCards2(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/commerce/gift-cards", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/commerce/orders
   */
  getDashboardCommerceOrders2(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/commerce/orders", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/commerce/payments
   */
  getDashboardCommercePayments2(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/commerce/payments", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/commerce/products
   */
  getDashboardCommerceProducts2(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/commerce/products", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/commerce/reviews
   */
  getDashboardCommerceReviews2(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/commerce/reviews", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/commerce/taxes
   */
  getDashboardCommerceTaxes2(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/commerce/taxes", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/commerce/upsells
   */
  getDashboardCommerceUpsells2(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/commerce/upsells", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/health
   */
  getDashboardHealth2(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/health", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/home
   */
  getDashboardHome2(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/home", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/services
   */
  getDashboardServices(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/services", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/settings
   */
  getDashboardSettings(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/settings", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /dashboard/stats
   */
  getDashboardStats2(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/dashboard/stats", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /delivery/pings
   */
  postDeliveryPings(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/delivery/pings", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /delivery/routes/{id}/start
   */
  postDeliveryRoutesIdStart(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/delivery/routes/{id}/start", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /delivery/stops/{id}/complete
   */
  postDeliveryStopsIdComplete(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/delivery/stops/{id}/complete", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /delivery/stops/{id}/fail
   */
  postDeliveryStopsIdFail(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/delivery/stops/{id}/fail", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /delivery/stops/{id}/start
   */
  postDeliveryStopsIdStart(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/delivery/stops/{id}/start", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /deployments/
   */
  getDeployments(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/deployments/", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /deployments/
   */
  postDeployments(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/deployments/", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /deployments/avg-time
   */
  getDeploymentsAvgTime(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/deployments/avg-time", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /deployments/count
   */
  getDeploymentsCount(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/deployments/count", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /deployments/preview
   */
  postDeploymentsPreview(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/deployments/preview", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /deployments/recent
   */
  getDeploymentsRecent(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/deployments/recent", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /deployments/script
   */
  getDeploymentsScript(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/deployments/script", {}, [], null, "application/json", [], options)
  },

  /**
   * PUT /deployments/script
   */
  putDeploymentsScript(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PUT", "/deployments/script", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /deployments/terminal
   */
  getDeploymentsTerminal(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/deployments/terminal", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /disable-two-factor
   */
  postDisableTwoFactor(input: { body: { "password": string } }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/disable-two-factor", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * email.change
   */
  emailChange(input: { "token": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/email/change/{token}", input ?? {}, [{"name":"token","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * email.resend
   */
  emailResend(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/email/verification-notification", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /enable-two-factor
   */
  postEnableTwoFactor(input: { body: { "code": string } }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/enable-two-factor", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * POST /forms/{form}/submit
   */
  postFormsFormSubmit(input: { "form": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/forms/{form}/submit", input ?? {}, [{"name":"form","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /generate-authentication-options
   */
  getGenerateAuthenticationOptions(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/generate-authentication-options", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /generate-registration-options
   */
  getGenerateRegistrationOptions(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/generate-registration-options", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /generate-two-factor-secret
   */
  postGenerateTwoFactorSecret(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/generate-two-factor-secret", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /infrastructure/cloud
   */
  getInfrastructureCloud(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/infrastructure/cloud", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /infrastructure/dns
   */
  getInfrastructureDns(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/infrastructure/dns", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /infrastructure/environment
   */
  getInfrastructureEnvironment(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/infrastructure/environment", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /infrastructure/insights
   */
  getInfrastructureInsights(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/infrastructure/insights", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /infrastructure/logs
   */
  getInfrastructureLogs(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/infrastructure/logs", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /infrastructure/mailboxes
   */
  getInfrastructureMailboxes(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/infrastructure/mailboxes", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /infrastructure/permissions
   */
  getInfrastructurePermissions(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/infrastructure/permissions", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /infrastructure/servers
   */
  getInfrastructureServers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/infrastructure/servers", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /install
   */
  getInstall(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/install", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /jobs/
   */
  getJobs(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/jobs/", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /jobs/stats
   */
  getJobsStats(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/jobs/stats", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /jobs/{id}/retry
   */
  postJobsIdRetry(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/jobs/{id}/retry", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /library/components
   */
  getLibraryComponents(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/library/components", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /library/components
   */
  postLibraryComponents(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/library/components", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /library/components/downloads
   */
  getLibraryComponentsDownloads(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/library/components/downloads", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /library/dependencies
   */
  getLibraryDependencies(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/library/dependencies", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /library/downloads
   */
  getLibraryDownloads(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/library/downloads", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /library/functions
   */
  getLibraryFunctions(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/library/functions", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /library/functions
   */
  postLibraryFunctions(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/library/functions", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /library/functions/downloads
   */
  getLibraryFunctionsDownloads(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/library/functions/downloads", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /library/packages
   */
  getLibraryPackages(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/library/packages", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /library/releases
   */
  getLibraryReleases(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/library/releases", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /library/releases/avg-time
   */
  getLibraryReleasesAvgTime(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/library/releases/avg-time", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /library/releases/count
   */
  getLibraryReleasesCount(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/library/releases/count", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /locale/{locale}
   */
  getLocaleLocale(input: { "locale": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/locale/{locale}", input ?? {}, [{"name":"locale","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /login
   */
  postLogin(input: { body: { "email": string; "password": string } }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/login", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * POST /logout
   */
  postLogout(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/logout", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /logout-all
   */
  postLogoutAll(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/logout-all", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /me
   */
  getMe(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/me", {}, [], null, "application/json", [], options)
  },

  /**
   * PATCH /me
   */
  patchMe(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/me", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /me/data-export
   */
  getMeDataExport(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/me/data-export", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /me/email
   */
  postMeEmail(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/me/email", {}, [], null, "application/json", [], options)
  },

  /**
   * PUT /me/password
   */
  putMePassword(input: { body: { "current_password": string; "password": string } }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PUT", "/me/password", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * GET /me/sessions
   */
  getMeSessions(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/me/sessions", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /me/sessions/{id}
   */
  deleteMeSessionsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/me/sessions/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /me/social-accounts
   */
  getMeSocialAccounts(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/me/social-accounts", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /me/social-accounts/{id}
   */
  deleteMeSocialAccountsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/me/social-accounts/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /me/teams
   */
  getMeTeams(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/me/teams", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /models/
   */
  getModels(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/models/", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /models/subscriber-count
   */
  getModelsSubscriberCount(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/models/subscriber-count", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /models/user-count
   */
  getModelsUserCount(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/models/user-count", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /oauth/authorize
   */
  getOauthAuthorize(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/oauth/authorize", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /oauth/authorize
   */
  postOauthAuthorize(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/oauth/authorize", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /oauth/introspect
   */
  postOauthIntrospect(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/oauth/introspect", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /oauth/revoke
   */
  postOauthRevoke(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/oauth/revoke", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /oauth/token
   */
  postOauthToken(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/oauth/token", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /password/forgot
   */
  postPasswordForgot(input: { body: { "email": string } }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/password/forgot", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * POST /password/reset
   */
  postPasswordReset(input: { body: { "email": string; "token": string; "password": string } }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/password/reset", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * POST /password/verify-token
   */
  postPasswordVerifyToken(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/password/verify-token", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /payments/cancel-subscription/{id}
   */
  postPaymentsCancelSubscriptionId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/payments/cancel-subscription/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /payments/checkout/{id}
   */
  postPaymentsCheckoutId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/payments/checkout/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /payments/create-invoice-subscription/{id}
   */
  postPaymentsCreateInvoiceSubscriptionId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/payments/create-invoice-subscription/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /payments/create-payment-intent/{id}
   */
  postPaymentsCreatePaymentIntentId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/payments/create-payment-intent/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /payments/create-setup-intent/{id}
   */
  postPaymentsCreateSetupIntentId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/payments/create-setup-intent/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /payments/create-subscription/{id}
   */
  postPaymentsCreateSubscriptionId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/payments/create-subscription/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /payments/default-payment-method/{id}
   */
  getPaymentsDefaultPaymentMethodId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/payments/default-payment-method/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /payments/delete-payment-method/{id}
   */
  deletePaymentsDeletePaymentMethodId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/payments/delete-payment-method/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /payments/fetch-active-subscription/{id}
   */
  getPaymentsFetchActiveSubscriptionId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/payments/fetch-active-subscription/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /payments/fetch-customer/{id}
   */
  getPaymentsFetchCustomerId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/payments/fetch-customer/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /payments/fetch-product/{id}
   */
  getPaymentsFetchProductId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/payments/fetch-product/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /payments/fetch-transaction-history/{id}
   */
  getPaymentsFetchTransactionHistoryId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/payments/fetch-transaction-history/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /payments/fetch-user-subscriptions/{id}
   */
  getPaymentsFetchUserSubscriptionsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/payments/fetch-user-subscriptions/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /payments/payment-method/{id}
   */
  postPaymentsPaymentMethodId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/payments/payment-method/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /payments/payment-methods/{id}
   */
  getPaymentsPaymentMethodsId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/payments/payment-methods/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /payments/set-default-payment-method/{id}
   */
  postPaymentsSetDefaultPaymentMethodId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/payments/set-default-payment-method/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /payments/store-transaction/{id}
   */
  postPaymentsStoreTransactionId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/payments/store-transaction/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PATCH /payments/update-customer/{id}
   */
  patchPaymentsUpdateCustomerId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PATCH", "/payments/update-customer/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * PUT /payments/update-default-payment-method/{id}
   */
  putPaymentsUpdateDefaultPaymentMethodId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "PUT", "/payments/update-default-payment-method/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /payments/update-subscription/{id}
   */
  postPaymentsUpdateSubscriptionId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/payments/update-subscription/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /payments/user-default-payment-method/{id}
   */
  postPaymentsUserDefaultPaymentMethodId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/payments/user-default-payment-method/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /preferences/{token}
   */
  getPreferencesToken(input: { "token": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/preferences/{token}", input ?? {}, [{"name":"token","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /preferences/{token}
   */
  postPreferencesToken(input: { "token": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/preferences/{token}", input ?? {}, [{"name":"token","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /queue/batches
   */
  getQueueBatches(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/queue/batches", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /queue/batches/{id}
   */
  getQueueBatchesId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/queue/batches/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /queue/batches/{id}/cancel
   */
  postQueueBatchesIdCancel(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/queue/batches/{id}/cancel", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /queue/dlq
   */
  getQueueDlq(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/queue/dlq", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /queue/dlq
   */
  deleteQueueDlq(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/queue/dlq", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /queue/dlq/{id}/retry
   */
  postQueueDlqIdRetry(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/queue/dlq/{id}/retry", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * DELETE /queue/failed
   */
  deleteQueueFailed(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/queue/failed", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /queue/failed/{id}
   */
  deleteQueueFailedId(input: { "id": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/queue/failed/{id}", input ?? {}, [{"name":"id","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * GET /queue/metrics
   */
  getQueueMetrics(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/queue/metrics", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /queue/pause
   */
  postQueuePause(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/queue/pause", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /queue/quarantine
   */
  getQueueQuarantine(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/queue/quarantine", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /queue/quarantine
   */
  postQueueQuarantine(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/queue/quarantine", {}, [], null, "application/json", [], options)
  },

  /**
   * DELETE /queue/quarantine/{jobName}
   */
  deleteQueueQuarantineJobName(input: { "jobName": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "DELETE", "/queue/quarantine/{jobName}", input ?? {}, [{"name":"jobName","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /queue/resume
   */
  postQueueResume(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/queue/resume", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /queue/retry-failed
   */
  postQueueRetryFailed(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/queue/retry-failed", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /queue/stats
   */
  getQueueStats(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/queue/stats", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /queue/workers
   */
  getQueueWorkers(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/queue/workers", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /queues/
   */
  getQueues(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/queues/", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /realtime/stats
   */
  getRealtimeStats(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/realtime/stats", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /realtime/websockets
   */
  getRealtimeWebsockets(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/realtime/websockets", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /referrals
   */
  getReferrals(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/referrals", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /referrals/code
   */
  postReferralsCode(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/referrals/code", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /register
   */
  postRegister(input: { body: { "email": string; "password": string; "name": string } }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/register", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * GET /releases/
   */
  getReleases(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/releases/", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /releases/stats
   */
  getReleasesStats(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/releases/stats", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /robots.txt
   */
  getRobotsTxt(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/robots.txt", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /sitemap.xml
   */
  getSitemapXml(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/sitemap.xml", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /test-error
   */
  getTestError(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/test-error", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /two-factor
   */
  getTwoFactor(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/two-factor", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /two-factor/recovery-codes
   */
  postTwoFactorRecoveryCodes(input: { body: { "code": string } }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/two-factor/recovery-codes", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * GET /unsubscribe/{token}
   */
  getUnsubscribeToken(input: { "token": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/unsubscribe/{token}", input ?? {}, [{"name":"token","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /unsubscribe/{token}
   */
  postUnsubscribeToken(input: { "token": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/unsubscribe/{token}", input ?? {}, [{"name":"token","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /verify-authentication
   */
  postVerifyAuthentication(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/verify-authentication", {}, [], null, "application/json", [], options)
  },

  /**
   * email.verify
   */
  emailVerify(input: { "id": string; "token": string }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/verify-email/{id}/{token}", input ?? {}, [{"name":"id","in":"path","required":true},{"name":"token","in":"path","required":true}], null, "application/json", [], options)
  },

  /**
   * POST /verify-registration
   */
  postVerifyRegistration(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/verify-registration", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /verify-two-factor-login
   */
  postVerifyTwoFactorLogin(input: { body: { "challenge_token": string; "code": string } }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/verify-two-factor-login", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * POST /voide/browse
   */
  postVoideBrowse(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/voide/browse", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /voide/cancel
   */
  postVoideCancel(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/voide/cancel", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /voide/commit
   */
  postVoideCommit(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/voide/commit", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /voide/github/connect
   */
  postVoideGithubConnect(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/voide/github/connect", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /voide/github/disconnect
   */
  postVoideGithubDisconnect(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/voide/github/disconnect", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /voide/process
   */
  postVoideProcess(input: { body: { "command": string } }, options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/voide/process", input ?? {}, [], {"required":true,"content":["application/json"]}, "application/json", [], options)
  },

  /**
   * POST /voide/process/stream
   */
  postVoideProcessStream(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/voide/process/stream", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /voide/push
   */
  postVoidePush(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/voide/push", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /voide/repo
   */
  postVoideRepo(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/voide/repo", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /voide/repo/validate
   */
  postVoideRepoValidate(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/voide/repo/validate", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /voide/settings
   */
  getVoideSettings(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/voide/settings", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /voide/settings
   */
  postVoideSettings(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/voide/settings", {}, [], null, "application/json", [], options)
  },

  /**
   * GET /voide/state
   */
  getVoideState(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "GET", "/voide/state", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /voide/title
   */
  postVoideTitle(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/voide/title", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /webhooks/email/mailgun
   */
  postWebhooksEmailMailgun(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/webhooks/email/mailgun", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /webhooks/email/postmark
   */
  postWebhooksEmailPostmark(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/webhooks/email/postmark", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /webhooks/email/sendgrid
   */
  postWebhooksEmailSendgrid(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/webhooks/email/sendgrid", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /webhooks/email/ses
   */
  postWebhooksEmailSes(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/webhooks/email/ses", {}, [], null, "application/json", [], options)
  },

  /**
   * POST /webhooks/payments
   */
  postWebhooksPayments(options?: RequestOptions): Promise<ApiResult<Record<string, unknown>>> {
    return request(config, "POST", "/webhooks/payments", {}, [], null, "application/json", [], options)
  },
  }
}
export type Client = ReturnType<typeof createClient>
