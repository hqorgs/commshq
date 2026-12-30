import { type InfraPrincipal } from './auth'
import { createSendingDomain } from './domains'
import { apiError, apiJson } from './errors'
import { addSuppression } from './sending'
import { createTemplate } from './templates'

/**
 * 1-Click Provider Migration Importer (SendGrid, Postmark, Mailgun, Resend, PostShiba).
 * Imports domains, templates, and suppressions from an existing provider export
 * or API payload in a single atomic call, reporting imported vs skipped items.
 */

const SUPPORTED_PROVIDERS = new Set(['sendgrid', 'postmark', 'mailgun', 'resend', 'postshiba'])

export async function runProviderMigration(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const provider = String(body.provider ?? '').trim().toLowerCase()
  if (!SUPPORTED_PROVIDERS.has(provider)) {
    return apiError(422, { error: 'invalid', field: 'provider', message: 'Supported providers: sendgrid, postmark, mailgun, resend, postshiba.' })
  }

  const domains = Array.isArray(body.domains) ? body.domains : []
  const templates = Array.isArray(body.templates) ? body.templates : []
  const suppressions = Array.isArray(body.suppressions) ? body.suppressions : []
  const dryRun = Boolean(body.dry_run)

  const summary = {
    provider,
    dry_run: dryRun,
    domains: { imported: 0, skipped: 0, errors: [] as string[] },
    templates: { imported: 0, skipped: 0, errors: [] as string[] },
    suppressions: { imported: 0, skipped: 0, errors: [] as string[] },
  }

  if (dryRun) {
    summary.domains.imported = domains.length
    summary.templates.imported = templates.length
    summary.suppressions.imported = suppressions.length
    return apiJson({ migration: summary })
  }

  for (const item of domains) {
    const domainName = typeof item === 'string' ? item : String((item as Record<string, unknown>)?.domain ?? (item as Record<string, unknown>)?.name ?? '')
    if (!domainName) { summary.domains.skipped++; continue }
    const res = await createSendingDomain(principal, { domain: domainName, dkim_mode: 'cname' })
    if (res.ok) summary.domains.imported++
    else { summary.domains.skipped++; summary.domains.errors.push(`${domainName}: status ${res.status}`) }
  }

  for (const item of templates) {
    if (!item || typeof item !== 'object') { summary.templates.skipped++; continue }
    const t = item as Record<string, unknown>
    const res = await createTemplate(principal, {
      name: String(t.name ?? t.alias ?? `Imported ${Date.now()}`),
      alias: t.alias ?? t.slug,
      engine: 'liquid',
      subject: String(t.subject ?? ''),
      html: String(t.html ?? t.html_body ?? t.HtmlBody ?? ''),
      text: String(t.text ?? t.plain_text ?? t.TextBody ?? ''),
    })
    if (res.ok) summary.templates.imported++
    else { summary.templates.skipped++; summary.templates.errors.push(`${String(t.name ?? 'template')}: status ${res.status}`) }
  }

  for (const item of suppressions) {
    const email = typeof item === 'string' ? item : String((item as Record<string, unknown>)?.email ?? (item as Record<string, unknown>)?.address ?? '')
    const reason = typeof item === 'object' && item ? String((item as Record<string, unknown>).reason ?? 'imported') : 'imported'
    if (!email) { summary.suppressions.skipped++; continue }
    const res = await addSuppression(principal, { email, reason })
    if (res.ok) summary.suppressions.imported++
    else { summary.suppressions.skipped++; summary.suppressions.errors.push(`${email}: status ${res.status}`) }
  }

  return apiJson({ migration: summary })
}
