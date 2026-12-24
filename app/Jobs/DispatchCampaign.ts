import type { CampaignRecord, Recipient } from '../Support/campaignDelivery'
import type { MarketingSender } from '../Support/marketingMail'
import { config } from '@stacksjs/config'
import { log } from '@stacksjs/logging'
import { Job } from '@stacksjs/queue'
import { withUnsubscribe } from '../Mail/unsubscribe'
import { messageHtml } from '../Support/automationGraph'
import { campaignProgress, claimDelivery, deferRecipient, dueRecipients, findCampaign, iso, markFailed, markSent, moveCampaign, recordAttempt, settleRecipient, snapshotAudience, unclaimDelivery } from '../Support/campaignDelivery'
import { namedTimezone } from '../Support/contactTimezone'
import { consentingRecipients, quotaReason, releaseDelivery, reserveDelivery } from '../Support/emailDelivery'
import { isPermanentRefusal, marketingSender, marketingStanding, sendMarketingMail } from '../Support/marketingMail'
import { createPublicToken } from '../Support/signedToken'
import { publicUrl } from '../Support/publicUrl'
import { quietUntil, sendText, smsSegments } from '../Support/smsDelivery'

/** Long enough to outlive any inbox it sits in. */
const UNSUBSCRIBE_LINK_TTL_MS = 400 * 24 * 60 * 60 * 1000

/** Recipients one job works through, and how long it may take over them. The queue gives a job two minutes. */
const BATCH = 100
const BATCH_MS = 60_000

/** How long to wait before looking again once a new domain has sent what it may in a day. */
const DAILY_LIMIT_WAIT_MS = 60 * 60_000

interface DispatchCampaignPayload {
  campaignId: number
  teamId: number
}

type Result = 'sent' | 'suppressed' | 'failed' | 'deferred' | 'no-allowance'

/** A message and its way out, for one person. */
function emailFor(campaign: CampaignRecord, contactId: number, mailingAddress: string | null): { html: string, text: string, headers: Record<string, string> } {
  const token = createPublicToken({ teamId: campaign.teamId, contactId, channel: 'email', purpose: 'unsubscribe', expiresAt: Date.now() + UNSUBSCRIBE_LINK_TTL_MS }, String(config.app.key))
  return withUnsubscribe(campaign.template || messageHtml(campaign.text), campaign.text, publicUrl(`/unsubscribe/${token}`), mailingAddress)
}

/**
 * Send to one recipient.
 *
 * The delivery is claimed, then its allowance reserved, then it is sent, and
 * every way out of here settles all three: an allowance is given back for a
 * message that did not go, and a message that may have gone is not sent again.
 */
async function deliver(campaign: CampaignRecord, recipient: Recipient, sender: MarketingSender | null): Promise<Result> {
  if (campaign.channel === 'sms') {
    const until = quietUntil(namedTimezone(recipient.properties) ?? campaign.timezone)
    if (until) {
      await deferRecipient(recipient.id, until)
      return 'deferred'
    }
  }

  const claim = await claimDelivery(campaign, recipient.address)
  if (claim.state === 'busy') {
    // Left queued, a minute on: whoever has it settles the delivery, and this
    // row then follows it.
    await deferRecipient(recipient.id, new Date(Date.now() + 60_000))
    return 'deferred'
  }
  if (claim.state === 'lost') {
    await markFailed(claim.id, 'Sending was interrupted, so this message may or may not have arrived. It is not sent again.', 'unknown')
    await settleRecipient(recipient.id, 'failed')
    return 'failed'
  }
  if (claim.state !== 'claimed') {
    await settleRecipient(recipient.id, claim.state)
    return claim.state
  }

  const units = campaign.channel === 'sms' ? smsSegments(campaign.text) : 1
  if (!await reserveDelivery(campaign.teamId, campaign.channel, units)) {
    await unclaimDelivery(claim.id)
    return 'no-allowance'
  }

  let outcome: 'sent' | 'retry' | 'rejected' | 'unknown'
  let messageId: string | null = null
  let error = ''
  if (campaign.channel === 'sms') {
    const result = await sendText(recipient.address, campaign.text, claim.uuid)
    outcome = result.outcome
    if (result.outcome === 'sent')
      messageId = result.messageId
    else
      error = result.error
  }
  else {
    const body = emailFor(campaign, recipient.contactId, sender?.mailingAddress ?? null)
    const result = await sendMarketingMail({
      sendId: claim.uuid,
      from: { name: campaign.fromName || campaign.fromAddress, address: campaign.fromAddress },
      to: recipient.address,
      replyTo: campaign.replyTo,
      subject: campaign.subject,
      html: body.html,
      text: body.text,
      headers: body.headers,
      signing: sender?.signing,
    })
    outcome = result.ok ? 'sent' : isPermanentRefusal(result.error) ? 'rejected' : 'retry'
    messageId = result.messageId ?? null
    error = result.error ?? ''
  }

  if (outcome === 'sent') {
    await markSent(claim.id, { messageId, segments: campaign.channel === 'sms' ? units : undefined })
    await settleRecipient(recipient.id, 'sent')
    return 'sent'
  }

  log.error(`[campaign] delivery ${claim.id} of campaign ${campaign.id}: ${outcome}: ${error}`)
  // One that may have gone keeps its allowance: the provider may bill it.
  if (outcome !== 'unknown')
    await releaseDelivery(campaign.teamId, campaign.channel, units)
  if (outcome === 'retry') {
    const retryAt = await recordAttempt(campaign, recipient.id, claim, error)
    if (retryAt) {
      await deferRecipient(recipient.id, retryAt)
      return 'deferred'
    }
  }
  await markFailed(claim.id, error, outcome === 'unknown' ? 'unknown' : 'rejected')
  await settleRecipient(recipient.id, 'failed')
  return 'failed'
}

/** Close a campaign with nothing left to send, or say when it goes on. */
async function conclude(campaign: CampaignRecord): Promise<Record<string, unknown>> {
  const { teamId, id: campaignId } = campaign
  const progress = await campaignProgress(campaignId)
  if (progress.queued > 0) {
    if (progress.nextDue) {
      await moveCampaign(teamId, campaignId, ['sending'], 'sending', {
        sentCount: progress.sent,
        resumeAt: iso(progress.nextDue),
        reason: campaign.channel === 'sms'
          ? `Waiting to text ${progress.queued} more: it is night where they are, or a text is due another try`
          : `${progress.queued} ${progress.queued === 1 ? 'message is' : 'messages are'} due another try`,
      })
    }
    else if (await moveCampaign(teamId, campaignId, ['sending'], 'sending', { sentCount: progress.sent })) {
      await DispatchCampaign.dispatch({ campaignId, teamId })
    }
    return { ...progress }
  }

  const reason = progress.sent === 0
    ? progress.failed > 0
      ? 'None of the messages could be delivered'
      : progress.suppressed > 0
        ? `Nobody in this audience has agreed to receive ${campaign.channel === 'sms' ? 'texts' : 'email'}`
        : `Nobody in this audience has ${campaign.channel === 'sms' ? 'a phone number' : 'an email address'}`
    : progress.failed > 0
      ? `${progress.failed} ${progress.failed === 1 ? 'message' : 'messages'} could not be delivered`
      : null
  await moveCampaign(teamId, campaignId, ['sending'], progress.sent > 0 ? 'sent' : 'failed', { reason, sentCount: progress.sent, sentAt: progress.sent > 0 ? iso() : undefined })
  return { ...progress }
}

/**
 * Send a campaign, a batch at a time.
 *
 * The first job for a campaign writes down who it goes to; each one then works
 * through a batch and hands over to the next. A pause or a cancellation is
 * looked for before every message, and nothing here ever moves a campaign out
 * of either. A campaign that cannot go on, with its allowance spent or its
 * domain no longer verified, is paused with the reason, and goes on from where
 * it stopped once somebody presses send again.
 *
 * Handing over is not trusted to work: `DispatchDueCampaigns` picks up a
 * campaign that is `sending` and has gone quiet.
 */
const DispatchCampaign = new Job({
  name: 'DispatchCampaign',
  description: 'Delivers a team-scoped email or SMS campaign from an immutable recipient snapshot',
  queue: 'campaigns',
  tries: 5,
  backoff: [30, 120, 600, 1800],

  async handle(payload: DispatchCampaignPayload) {
    const teamId = Number(payload.teamId)
    const campaignId = Number(payload.campaignId)
    const campaign = await findCampaign(teamId, campaignId)
    if (!campaign || !['scheduled', 'sending'].includes(campaign.status))
      return { skipped: campaign?.status ?? 'gone' }
    if (campaign.status === 'scheduled') {
      if (campaign.scheduledAt && campaign.scheduledAt.getTime() > Date.now())
        return { skipped: 'not due' }
      if (!await moveCampaign(teamId, campaignId, ['scheduled'], 'sending'))
        return { skipped: 'changed' }
    }

    if (!campaign.snapshotAt)
      await snapshotAudience(campaign)

    const pause = async (reason: string): Promise<Record<string, unknown>> => {
      const { sent } = await campaignProgress(campaignId)
      await moveCampaign(teamId, campaignId, ['sending'], 'paused', { reason, sentCount: sent })
      return { paused: reason }
    }

    let sender: MarketingSender | null = null
    let limit = BATCH
    if (campaign.channel === 'email') {
      sender = await marketingSender(teamId, campaign.fromAddress)
      if (!sender)
        return pause(campaign.fromAddress ? `The domain of ${campaign.fromAddress} is not verified` : 'This campaign has no sender address')
      const standing = await marketingStanding(teamId)
      if (standing.problem)
        return pause(`Sending is paused to protect delivery: ${standing.problem}`)
      if (standing.room === 0) {
        await moveCampaign(teamId, campaignId, ['sending'], 'sending', {
          resumeAt: iso(Date.now() + DAILY_LIMIT_WAIT_MS),
          reason: 'A new sending domain can reach a limited number of people a day. The rest goes out as the limit allows',
        })
        return { held: 'daily limit' }
      }
      limit = Math.min(limit, standing.room)
    }

    const tally: Record<Result, number> = { 'sent': 0, 'suppressed': 0, 'failed': 0, 'deferred': 0, 'no-allowance': 0 }
    const due = await dueRecipients(campaign, limit)
    const consenting = await consentingRecipients(teamId, campaign.channel, due.map(recipient => recipient.address))
    const deadline = Date.now() + BATCH_MS

    for (const recipient of due) {
      if (Date.now() > deadline)
        break
      // Touched as it is asked for, which is how the scheduler knows it is being worked on.
      if (!await moveCampaign(teamId, campaignId, ['sending'], 'sending'))
        return { ...tally, stopped: true }
      if (!consenting.has(recipient.address)) {
        await settleRecipient(recipient.id, 'suppressed')
        tally.suppressed++
        continue
      }
      const result = await deliver(campaign, recipient, sender)
      tally[result]++
      if (result === 'no-allowance')
        return { ...tally, ...await pause(quotaReason(campaign.channel)) }
    }

    return { ...tally, ...await conclude(campaign) }
  },
})

export default DispatchCampaign
