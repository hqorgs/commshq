/**
 * Canonical Developer API error responses matching the structured contract:
 * `{ error, field?, message?, errors?, rule?, retryable?, ip?, asn? }`.
 */

export interface ApiErrorPayload {
  error: string
  field?: string
  message?: string
  errors?: string[]
  rule?: string
  retryable?: boolean
  ip?: string
  asn?: string | null
}

export function apiJson(data: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...(extraHeaders ?? {}),
    },
  })
}

export function apiError(status: number, payload: ApiErrorPayload, extraHeaders?: Record<string, string>): Response {
  const body: Record<string, unknown> = { error: payload.error }
  if (payload.field !== undefined) body.field = payload.field
  if (payload.message !== undefined) body.message = payload.message
  if (payload.errors !== undefined) body.errors = payload.errors
  if (payload.rule !== undefined) body.rule = payload.rule
  if (payload.retryable !== undefined) body.retryable = payload.retryable
  if (payload.ip !== undefined) body.ip = payload.ip
  if (payload.asn !== undefined) body.asn = payload.asn
  return apiJson(body, status, extraHeaders)
}

export function validationErrors(errors: string[], error = 'invalid'): Response {
  return apiJson({ error, errors }, 422)
}
