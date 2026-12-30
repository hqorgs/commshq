import { randomUUID } from 'node:crypto'
import { JSON_PARAM, sqlRun } from '../Support/sqlRun'
import { type InfraPrincipal, parseJsonField } from './auth'
import { apiError, apiJson, validationErrors } from './errors'
import { renderHostedEmailTemplate } from './primitives'

/**
 * Hosted Triple-Engine Email Templates (`liquid` | `stx` | `blocks`):
 * - Lookup by UUID, numeric ID, or unique `alias`
 * - Draft vs Published separation (`has_unpublished_changes`, immutable `message_template_versions`)
 * - Global CSS inlining and live `/preview`
 * - 1-click `/duplicate`
 */

function normalizeAlias(raw: unknown): string | null {
  if (!raw) return null
  const clean = String(raw).trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120)
  return clean || null
}

function serializeTemplate(row: Record<string, unknown>) {
  return {
    id: String(row.uuid),
    name: String(row.name),
    alias: row.alias ? String(row.alias) : null,
    engine: String(row.engine ?? 'liquid'),
    status: String(row.status ?? 'draft'),
    subject: row.subject ? String(row.subject) : '',
    html: row.html_body ? String(row.html_body) : '',
    text: row.plain_text ? String(row.plain_text) : '',
    global_css: row.global_css ? String(row.global_css) : '',
    sample_data: parseJsonField<Record<string, unknown>>(row.sample_data, {}),
    default_from: row.default_from ? String(row.default_from) : null,
    default_reply_to: row.default_reply_to ? String(row.default_reply_to) : null,
    revision: Number(row.revision ?? 1),
    published_revision: row.published_revision ? Number(row.published_revision) : null,
    published_at: row.published_at ? String(row.published_at) : null,
    has_unpublished_changes: Boolean(row.has_unpublished_changes),
    created_at: String(row.created_at ?? ''),
    updated_at: String(row.updated_at ?? ''),
  }
}

async function findTemplateRow(teamId: number, ref: string) {
  const rows = await sqlRun(
    'SELECT * FROM message_templates WHERE team_id = ? AND (uuid = ? OR alias = ? OR CAST(id AS TEXT) = ?) LIMIT 1',
    [teamId, ref, ref.toLowerCase(), ref],
  )
  return rows[0] ?? null
}

export async function listTemplates(principal: InfraPrincipal): Promise<Response> {
  const rows = await sqlRun(
    'SELECT * FROM message_templates WHERE team_id = ? AND channel = ? ORDER BY updated_at DESC',
    [principal.teamId, 'email'],
  )
  return apiJson({ templates: rows.map(serializeTemplate) })
}

export async function showTemplate(principal: InfraPrincipal, ref: string): Promise<Response> {
  const row = await findTemplateRow(principal.teamId, ref)
  if (!row) return apiError(404, { error: 'Not found' })
  const versions = await sqlRun(
    'SELECT uuid, revision, engine, subject, published_at FROM message_template_versions WHERE message_template_id = ? ORDER BY revision DESC LIMIT 20',
    [row.id],
  )
  return apiJson({
    template: serializeTemplate(row),
    versions: versions.map(v => ({
      id: String(v.uuid),
      revision: Number(v.revision),
      engine: String(v.engine),
      subject: String(v.subject ?? ''),
      published_at: String(v.published_at),
    })),
  })
}

export async function createTemplate(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const name = String(body.name ?? '').trim()
  if (!name || name.length > 120) return validationErrors(['name is required and must be at most 120 characters'])

  const alias = normalizeAlias(body.alias)
  const engine = body.engine === 'stx' || body.engine === 'blocks' ? body.engine : 'liquid'
  const subject = String(body.subject ?? '')
  const html = String(body.html ?? body.html_body ?? '')
  const text = String(body.text ?? body.plain_text ?? '')
  const globalCss = String(body.global_css ?? '')
  const sampleData = body.sample_data && typeof body.sample_data === 'object' ? body.sample_data : {}
  const defaultFrom = body.default_from ? String(body.default_from).trim() : null
  const defaultReplyTo = body.default_reply_to ? String(body.default_reply_to).trim() : null

  if (alias) {
    const dup = (await sqlRun('SELECT id FROM message_templates WHERE team_id = ? AND alias = ? LIMIT 1', [principal.teamId, alias]))[0]
    if (dup) return apiError(409, { error: 'conflict', field: 'alias', message: `Template alias '${alias}' already exists.` })
  }
  const dupName = (await sqlRun('SELECT id FROM message_templates WHERE team_id = ? AND name = ? LIMIT 1', [principal.teamId, name]))[0]
  if (dupName) return apiError(409, { error: 'conflict', field: 'name', message: `Template name '${name}' already exists.` })

  const uuid = randomUUID()
  const now = new Date().toISOString()
  await sqlRun(
    `INSERT INTO message_templates (uuid, team_id, name, channel, subject, document, plain_text, revision, alias, engine, status, html_body, global_css, sample_data, default_from, default_reply_to, has_unpublished_changes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ${JSON_PARAM}, ?, ?, ?, ?, ?, ?, ?, ${JSON_PARAM}, ?, ?, ?, ?, ?)`,
    [uuid, principal.teamId, name, 'email', subject, JSON.stringify({ version: 1, blocks: [] }), text, 1, alias, engine, 'draft', html, globalCss, JSON.stringify(sampleData), defaultFrom, defaultReplyTo, true, now, now],
  )
  const created = await findTemplateRow(principal.teamId, uuid)
  return apiJson({ template: serializeTemplate(created!) }, 201)
}

export async function updateTemplate(principal: InfraPrincipal, ref: string, body: Record<string, unknown>): Promise<Response> {
  const row = await findTemplateRow(principal.teamId, ref)
  if (!row) return apiError(404, { error: 'Not found' })

  const sets: string[] = []
  const params: unknown[] = []
  let contentChanged = false

  if (body.name !== undefined) { sets.push('name = ?'); params.push(String(body.name).trim().slice(0, 120)) }
  if (body.alias !== undefined) { sets.push('alias = ?'); params.push(normalizeAlias(body.alias)) }
  if (body.engine !== undefined && ['liquid', 'stx', 'blocks'].includes(String(body.engine))) {
    sets.push('engine = ?'); params.push(String(body.engine)); contentChanged = true
  }
  if (body.subject !== undefined) { sets.push('subject = ?'); params.push(String(body.subject)); contentChanged = true }
  if (body.html !== undefined || body.html_body !== undefined) {
    sets.push('html_body = ?'); params.push(String(body.html ?? body.html_body ?? '')); contentChanged = true
  }
  if (body.text !== undefined || body.plain_text !== undefined) {
    sets.push('plain_text = ?'); params.push(String(body.text ?? body.plain_text ?? '')); contentChanged = true
  }
  if (body.global_css !== undefined) { sets.push('global_css = ?'); params.push(String(body.global_css)); contentChanged = true }
  if (body.sample_data !== undefined && typeof body.sample_data === 'object') {
    sets.push(`sample_data = ${JSON_PARAM}`); params.push(JSON.stringify(body.sample_data))
  }
  if (body.default_from !== undefined) { sets.push('default_from = ?'); params.push(body.default_from ? String(body.default_from).trim() : null); contentChanged = true }
  if (body.default_reply_to !== undefined) { sets.push('default_reply_to = ?'); params.push(body.default_reply_to ? String(body.default_reply_to).trim() : null); contentChanged = true }

  if (contentChanged) {
    sets.push('revision = revision + 1')
    sets.push('has_unpublished_changes = ?')
    params.push(true)
  }

  if (sets.length > 0) {
    sets.push('updated_at = ?')
    params.push(new Date().toISOString(), row.id)
    await sqlRun(`UPDATE message_templates SET ${sets.join(', ')} WHERE id = ?`, params)
  }
  const updated = await findTemplateRow(principal.teamId, String(row.uuid))
  return apiJson({ template: serializeTemplate(updated!) })
}

export async function deleteTemplate(principal: InfraPrincipal, ref: string): Promise<Response> {
  const row = await findTemplateRow(principal.teamId, ref)
  if (!row) return apiError(404, { error: 'Not found' })
  await sqlRun('DELETE FROM message_template_versions WHERE message_template_id = ?', [row.id])
  await sqlRun('DELETE FROM message_templates WHERE id = ?', [row.id])
  return apiJson({ deleted: true, id: String(row.uuid) })
}

export async function publishTemplate(principal: InfraPrincipal, ref: string): Promise<Response> {
  const row = await findTemplateRow(principal.teamId, ref)
  if (!row) return apiError(404, { error: 'Not found' })

  const now = new Date().toISOString()
  const nextRevision = Number(row.published_revision ?? 0) + 1
  const versionUuid = randomUUID()
  await sqlRun(
    `INSERT INTO message_template_versions (uuid, team_id, message_template_id, revision, engine, subject, html_body, plain_text, global_css, default_from, default_reply_to, published_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [versionUuid, principal.teamId, row.id, nextRevision, String(row.engine ?? 'liquid'), String(row.subject ?? ''), String(row.html_body ?? ''), String(row.plain_text ?? ''), String(row.global_css ?? ''), row.default_from ?? null, row.default_reply_to ?? null, now, now, now],
  )
  await sqlRun(
    'UPDATE message_templates SET status = ?, published_revision = ?, published_at = ?, has_unpublished_changes = ?, updated_at = ? WHERE id = ?',
    ['published', nextRevision, now, false, now, row.id],
  )
  const updated = await findTemplateRow(principal.teamId, String(row.uuid))
  return apiJson({
    template: serializeTemplate(updated!),
    published_version: { id: versionUuid, revision: nextRevision, published_at: now },
  })
}

export async function duplicateTemplate(principal: InfraPrincipal, ref: string, body: Record<string, unknown>): Promise<Response> {
  const row = await findTemplateRow(principal.teamId, ref)
  if (!row) return apiError(404, { error: 'Not found' })

  const name = String(body.name ?? `${String(row.name)} (Copy)`).trim().slice(0, 120)
  const alias = normalizeAlias(body.alias)
  const uuid = randomUUID()
  const now = new Date().toISOString()

  await sqlRun(
    `INSERT INTO message_templates (uuid, team_id, name, channel, subject, document, plain_text, revision, alias, engine, status, html_body, global_css, sample_data, default_from, default_reply_to, has_unpublished_changes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ${JSON_PARAM}, ?, ?, ?, ?, ?, ?, ?, ${JSON_PARAM}, ?, ?, ?, ?, ?)`,
    [
      uuid, principal.teamId, name, 'email', String(row.subject ?? ''),
      JSON.stringify(parseJsonField(row.document, { version: 1, blocks: [] })),
      String(row.plain_text ?? ''), 1, alias, String(row.engine ?? 'liquid'), 'draft',
      String(row.html_body ?? ''), String(row.global_css ?? ''),
      JSON.stringify(parseJsonField(row.sample_data, {})),
      row.default_from ?? null, row.default_reply_to ?? null, true, now, now,
    ],
  )
  const created = await findTemplateRow(principal.teamId, uuid)
  return apiJson({ template: serializeTemplate(created!) }, 201)
}

export async function previewTemplate(principal: InfraPrincipal, ref: string, body: Record<string, unknown>): Promise<Response> {
  const row = await findTemplateRow(principal.teamId, ref)
  if (!row) return apiError(404, { error: 'Not found' })

  const usePublished = body.version === 'published'
  let subject = String(row.subject ?? '')
  let html = String(row.html_body ?? '')
  let text = String(row.plain_text ?? '')
  let globalCss = String(row.global_css ?? '')

  if (usePublished && row.published_revision) {
    const ver = (await sqlRun('SELECT * FROM message_template_versions WHERE message_template_id = ? AND revision = ? LIMIT 1', [row.id, row.published_revision]))[0]
    if (ver) {
      subject = String(ver.subject ?? '')
      html = String(ver.html_body ?? '')
      text = String(ver.plain_text ?? '')
      globalCss = String(ver.global_css ?? '')
    }
  }

  const sample = parseJsonField<Record<string, unknown>>(row.sample_data, {})
  const variables = {
    ...sample,
    ...(body.variables && typeof body.variables === 'object' ? (body.variables as Record<string, unknown>) : {}),
  }

  try {
    const rendered = renderHostedEmailTemplate({ subject, html, text, globalCss, variables })
    return apiJson({
      preview: {
        subject: rendered.subject,
        html: rendered.html ?? '',
        text: rendered.text ?? '',
        variables_used: variables,
      },
    })
  }
  catch (err) {
    return apiError(422, { error: 'template_render_error', message: (err as Error).message })
  }
}
