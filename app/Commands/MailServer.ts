import process from 'node:process'
import { defineCommand } from '@stacksjs/cli'
import * as cloudPkg from '@stacksjs/cloud'
import { log } from '@stacksjs/logging'
import { verifySmtpPassword } from '../Infra/clusters'
import { receiveInboundEmail } from '../Infra/inboxes'
import { composeAndQueueEmail } from '../Infra/sending'
import { sqlRun } from '../Support/sqlRun'

/**
 * `buddy mail:relay`
 *
 * Starts CommsHQ's multi-tenant SMTP submission server (powered by `@stacksjs/cloud`'s
 * `SmtpServer`, authenticating against `cluster_smtp_credentials`) and inbound MX
 * receiver (powered by `@stacksjs/cloud`'s `SmtpInboundServer` when available, with a
 * Bun TCP fallback for local development).
 */
export default defineCommand((cli) => {
  cli
    .command('mail:relay', 'Start the CommsHQ SMTP submission and inbound MX listeners')
    .option('--submission-port <port>', 'SMTP submission port (STARTTLS)', { default: 2525 })
    .option('--port <port>', 'Inbound MX listener port', { default: 2526 })
    .option('--host <host>', 'Bind host', { default: '127.0.0.1' })
    .action(async (options: { submissionPort?: number, port?: number, host?: string }) => {
      const submissionPort = Number(options.submissionPort || process.env.COMMSHQ_SMTP_PORT || 2525)
      const inboundPort = Number(options.port || process.env.COMMSHQ_INBOUND_SMTP_PORT || 2526)
      const hostname = String(options.host || process.env.COMMSHQ_SMTP_HOST || '127.0.0.1')
      const cloudAny = cloudPkg as Record<string, any>

      log.info(`[commshq:mail-relay] starting SMTP submission on ${hostname}:${submissionPort} and inbound MX on ${hostname}:${inboundPort}`)

      // 1. Authenticated multi-tenant SMTP submission via @stacksjs/cloud SmtpServer
      if (typeof cloudAny.startSmtpServer === 'function') {
        await cloudAny.startSmtpServer({
          host: hostname,
          port: submissionPort,
          domain: process.env.COMMSHQ_SMTP_DOMAIN || 'commshq.org',
          users: {},
          allowInsecureAuth: process.env.NODE_ENV !== 'production',
          authenticate: async (username: string, password: string) => {
            const cred = (await sqlRun(
              `SELECT s.*, c.uuid AS cluster_uuid, t.uuid AS team_uuid, t.kyc_status, t.suspended_at, t.has_payment_method
                 FROM cluster_smtp_credentials s
                 JOIN sending_clusters c ON c.id = s.sending_cluster_id
                 JOIN teams t ON t.id = s.team_id
                WHERE s.username = ? AND s.enabled = ? LIMIT 1`,
              [username.trim(), true],
            ))[0]
            if (!cred || !verifySmtpPassword(password, String(cred.password_hash))) {
              return { ok: false }
            }
            return {
              ok: true,
              allowAnyFromDomain: true,
              metadata: {
                teamId: Number(cred.team_id),
                teamUuid: String(cred.team_uuid),
                clusterUuid: String(cred.cluster_uuid),
                tenantId: cred.tenant_id ? Number(cred.tenant_id) : null,
                kycStatus: String(cred.kyc_status ?? 'pending'),
                teamSuspended: Boolean(cred.suspended_at),
                hasPaymentMethod: Boolean(cred.has_payment_method),
              },
            }
          },
          onMessage: async (msg: { mailFrom: string, rcptTo: string[], rawEmail: string, metadata?: Record<string, any> }) => {
            const meta = msg.metadata
            if (!meta) return { accepted: false, error: 'Missing authenticated cluster context' }
            const subjMatch = /^Subject:\s*(.+)$/im.exec(msg.rawEmail)
            const bodySplit = msg.rawEmail.split(/\r?\n\r?\n/)
            const textBody = bodySplit.slice(1).join('\n\n')
            const res = await composeAndQueueEmail({
              teamId: meta.teamId,
              teamUuid: meta.teamUuid,
              teamSuspended: meta.teamSuspended,
              kycStatus: meta.kycStatus,
              hasPaymentMethod: meta.hasPaymentMethod,
              scope: 'send_only',
              isAdmin: false,
              userId: null,
              userEmail: null,
              keyId: null,
              tenantId: meta.tenantId,
              channel: 'api',
            }, {
              from: msg.mailFrom,
              to: msg.rcptTo,
              subject: subjMatch?.[1]?.trim() || '(no subject)',
              text: textBody,
            }, { clusterId: meta.clusterUuid })
            const json = await res.json().catch(() => ({})) as { message_id?: string, message?: string, error?: string }
            return res.ok
              ? { accepted: true, messageId: json.message_id }
              : { accepted: false, error: json.message || json.error || 'Rejected' }
          },
        })
      }

      // 2. Inbound MX listener via @stacksjs/cloud SmtpInboundServer (or Bun TCP fallback)
      if (typeof cloudAny.startSmtpInboundServer === 'function') {
        await cloudAny.startSmtpInboundServer({
          host: hostname,
          port: inboundPort,
          bannerHost: process.env.COMMSHQ_INBOUND_HOST || 'inbound.commshq.org',
          onRcpt: async (recipient: string) => {
            const [local, domain] = recipient.split('@')
            if (!local || !domain) return { ok: false, reason: 'Invalid address' }
            const baseLocal = local.split('+')[0]
            const found = await sqlRun(
              'SELECT id FROM inboxes WHERE disabled_at IS NULL AND (address = ? OR address = ?) LIMIT 1',
              [`${baseLocal}@${domain}`, `*@${domain}`],
            )
            return found.length > 0 ? { ok: true } : { ok: false, reason: 'No such inbox' }
          },
          onMessage: async (msg: { mailFrom: string, rcptTo: string[], rawEmail: string }) => {
            const subjMatch = /^Subject:\s*(.+)$/im.exec(msg.rawEmail)
            const bodySplit = msg.rawEmail.split(/\r?\n\r?\n/)
            const textBody = bodySplit.slice(1).join('\n\n')
            const firstRcpt = msg.rcptTo[0]
            if (!firstRcpt) return { ok: false, reason: 'No recipient' }
            const res = await receiveInboundEmail({
              from: msg.mailFrom || 'unknown@example.com',
              to: firstRcpt,
              subject: subjMatch?.[1]?.trim() || '(no subject)',
              text: textBody,
              rawEml: msg.rawEmail,
            })
            return res.accepted
              ? { ok: true, id: res.messageId }
              : { ok: false, reason: res.rejectedReason || 'Rejected' }
          },
        })
      }
      else {
        const server = Bun.listen({
          hostname,
          port: inboundPort,
          socket: {
            open(socket) { socket.write('220 inbound.commshq.org ESMTP CommsHQ\r\n') },
            async data(socket, data) {
              const text = data.toString('utf8')
              if (/^EHLO|^HELO/i.test(text)) socket.write('250-inbound.commshq.org\r\n250 8BITMIME\r\n')
              else if (/^MAIL FROM:/i.test(text) || /^RCPT TO:/i.test(text)) socket.write('250 OK\r\n')
              else if (/^DATA/i.test(text)) socket.write('354 End data with <CR><LF>.<CR><LF>\r\n')
              else if (text.includes('\r\n.\r\n')) {
                const fromMatch = /^From:\s*(.+)$/im.exec(text)
                const toMatch = /^To:\s*(.+)$/im.exec(text)
                const subjMatch = /^Subject:\s*(.+)$/im.exec(text)
                if (toMatch?.[1]) {
                  await receiveInboundEmail({
                    from: fromMatch?.[1]?.trim() || 'unknown@example.com',
                    to: toMatch[1].trim(),
                    subject: subjMatch?.[1]?.trim() || '(no subject)',
                    text,
                    rawEml: text,
                  }).catch(err => log.error(`[commshq:mail-relay] inbound error: ${(err as Error).message}`))
                }
                socket.write('250 Queued\r\n')
              }
              else if (/^QUIT/i.test(text)) { socket.write('221 Bye\r\n'); socket.end() }
            },
          },
        })
        log.info(`[commshq:mail-relay] fallback inbound listener on ${server.hostname}:${server.port}`)
      }

      await new Promise(() => {})
    })

  return cli
})
