import process from 'node:process'
import { config } from '@stacksjs/config'
import { log } from '@stacksjs/logging'
import { Job } from '@stacksjs/queue'
import { parseReturnedMail, readMailbox } from '../Support/bounceMailbox'
import { recordReturnedMail } from '../Support/returnedMail'

export default new Job({
  name: 'ProcessReturnedMail', description: 'Reads bounces and spam complaints from the return mailbox and suppresses the addresses', queue: 'scheduler', tries: 1,
  async handle() {
    const username = String(process.env.MAIL_USERNAME || config.email?.from?.address || '')
    const local = username.split('@')[0]?.toUpperCase().replace(/[^A-Z0-9]/g, '_')
    const password = String(process.env.MAIL_PASSWORD || (local ? process.env[`MAIL_PASSWORD_${local}`] : '') || '')
    const host = String(process.env.MAIL_HOST || '')
    // Nowhere to read from: a developer's machine, or mail not set up yet.
    if (!username || !password || !host || ['127.0.0.1', 'localhost', 'mailpit'].includes(host))
      return { skipped: true }

    let bounces = 0
    let complaints = 0
    let unmatched = 0
    const result = await readMailbox({ host, username, password }, async (raw) => {
      const returned = parseReturnedMail(raw)
      // Not a report: an auto-reply or a person writing back. Read, and left.
      if (!returned)
        return true
      const recorded = await recordReturnedMail(returned).catch((error: unknown) => {
        // Said out loud: a report that cannot be recorded stays unread and is
        // tried again, and silence here is a bounce nobody ever counts.
        log.error(`[commshq:returned-mail] could not record a returned message: ${error instanceof Error ? error.message : String(error)}`)
        throw error
      })
      if (recorded === 0) {
        unmatched++
        log.warn(`[commshq:returned-mail] a ${returned.kind} matched no send${returned.sendId ? ` (${returned.sendId})` : ''}${returned.status ? `, status ${returned.status}` : ''}: ignored`)
      }
      else if (returned.kind === 'bounce') {
        bounces++
      }
      else {
        complaints++
      }
      return true
    })
    if (bounces || complaints)
      log.info(`[commshq:returned-mail] ${result.read} read, ${bounces} bounce(s) and ${complaints} complaint(s) recorded`)
    return { ...result, bounces, complaints, unmatched }
  },
})
