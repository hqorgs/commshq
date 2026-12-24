import type { ReturnedMail } from './bounceMailbox'
import { appReturnSource } from '../Hq/standing'
import { ensureSuppressed } from './consentLedger'
import { MARKETING_RETURN_SOURCE } from './marketingMail'
import { sqlRun } from './sqlRun'

/**
 * Whose message came back.
 *
 * Every message carries `X-CommsHQ-Message`, the public id of the row that
 * records it, and a report quotes the message it is about. That id is known
 * only to CommsHQ and to whoever received the mail, so a report naming one is
 * about that send. Matching on the address alone would let anybody who can
 * write to the return mailbox have an address suppressed in every workspace
 * that mails it.
 *
 * A report without an id is believed on the address only when CommsHQ's own
 * mail server wrote it: it quotes the start of a message, which can end before
 * the header does.
 */

/** How far back a send is looked for when a failure comes home. Late bounces arrive days after. */
const LOOKBACK_MS = 14 * 86_400_000

interface Match {
  teamId: number
  recipient: string
  source: string
  campaignSendId?: number
}

function addressList(value: unknown): string[] {
  try {
    const parsed = typeof value === 'string' ? JSON.parse(value) : value
    return Array.isArray(parsed) ? parsed.map(address => String(address).toLowerCase()) : []
  }
  catch {
    return []
  }
}

/** The send a report names, or null when there is none, or it did not go to that address. */
async function matchById(sendId: string, recipient: string | undefined): Promise<Match | null> {
  const campaign = (await sqlRun('SELECT id, team_id, recipient FROM campaign_sends WHERE uuid = ? AND channel = ? LIMIT 1', [sendId, 'email']))[0]
  // One message, one recipient: the id alone says who. A forwarded message
  // fails for an address nobody here wrote to, and many complaints leave the
  // address out.
  if (campaign)
    return { teamId: Number(campaign.team_id), recipient: String(campaign.recipient).toLowerCase(), source: MARKETING_RETURN_SOURCE, campaignSendId: Number(campaign.id) }

  const step = (await sqlRun(
    `SELECT s.team_id, c.email FROM automation_step_runs s
       JOIN automation_runs r ON r.id = s.automation_run_id
       JOIN contacts c ON CAST(c.id AS TEXT) = r.subject_id AND c.team_id = s.team_id
      WHERE s.uuid = ? AND s.type = ? AND r.subject_type = ? LIMIT 1`,
    [sendId, 'send_email', 'contact'],
  ))[0]
  if (step?.email)
    return { teamId: Number(step.team_id), recipient: String(step.email).trim().toLowerCase(), source: MARKETING_RETURN_SOURCE }

  const app = (await sqlRun('SELECT s.team_id, s.recipients, a.uuid AS app FROM app_sends s JOIN connected_apps a ON a.id = s.connected_app_id WHERE s.uuid = ? LIMIT 1', [sendId]))[0]
  if (!app)
    return null
  const sentTo = addressList(app.recipients)
  const who = recipient && sentTo.includes(recipient) ? recipient : (sentTo.length === 1 ? sentTo[0] : undefined)
  return who ? { teamId: Number(app.team_id), recipient: who, source: appReturnSource(String(app.app)) } : null
}

/** Everything that wrote to an address lately. */
async function matchByAddress(recipient: string, now: Date): Promise<Match[]> {
  const since = new Date(now.getTime() - LOOKBACK_MS).toISOString()
  // `recipients` is a JSON list of lower-cased addresses, so a quoted match
  // is exact. `!` escapes the address's own `_` and `%`. The backslashes are
  // dropped first for rows written before JSON was cast on its way into
  // Postgres, which hold the list as a string with its quotes escaped.
  const needle = `%"${recipient.replace(/[!%_]/g, '!$&')}"%`
  const [apps, campaigns] = await Promise.all([
    sqlRun(
      'SELECT DISTINCT s.team_id, a.uuid AS app FROM app_sends s JOIN connected_apps a ON a.id = s.connected_app_id WHERE s.created_at >= ? AND s.status = ? AND REPLACE(CAST(s.recipients AS TEXT), ?, ?) LIKE ? ESCAPE ?',
      [since, 'sent', '\\', '', needle, '!'],
    ),
    sqlRun('SELECT id, team_id FROM campaign_sends WHERE channel = ? AND recipient = ? AND sent_at >= ? ORDER BY sent_at DESC', ['email', recipient, since]),
  ])
  return [
    ...apps.map(row => ({ teamId: Number(row.team_id), recipient, source: appReturnSource(String(row.app)) })),
    ...campaigns.map(row => ({ teamId: Number(row.team_id), recipient, source: MARKETING_RETURN_SOURCE, campaignSendId: Number(row.id) })),
  ]
}

/** Record what came back. Answers how many workspaces it was recorded for. */
export async function recordReturnedMail(returned: ReturnedMail, now: Date = new Date()): Promise<number> {
  const named = returned.sendId ? await matchById(returned.sendId, returned.recipient) : null
  const matches = named ? [named] : (returned.fromOwnServer && !returned.sendId && returned.recipient ? await matchByAddress(returned.recipient, now) : [])

  for (const match of matches) {
    await ensureSuppressed({ teamId: match.teamId, channel: 'email', recipient: match.recipient, reason: returned.kind, source: match.source })
    if (match.campaignSendId) {
      await sqlRun(
        'UPDATE campaign_sends SET status = ?, error = COALESCE(?, error), updated_at = ? WHERE id = ? AND status IN (?, ?)',
        [returned.kind === 'bounce' ? 'bounced' : 'complained', returned.detail?.slice(0, 2000) ?? null, now.toISOString(), match.campaignSendId, 'sent', 'delivered'],
      )
    }
  }
  return new Set(matches.map(match => match.teamId)).size
}
