import type { RequestInstance } from '@stacksjs/types'
import { createHash } from 'node:crypto'
import { Action } from '@stacksjs/actions'
import { RateLimiter } from '@stacksjs/auth'
import { job } from '@stacksjs/queue'
import { clientAddress } from '@stacksjs/router'
import Contact from '../../Models/Contact'
import FormDefinition from '../../Models/FormDefinition'
import FormSubmission from '../../Models/FormSubmission'
import { joinAudience } from '../../Support/audienceMembership'
import { startAutomations } from '../../Support/automationRunner'
import { appendConsentOnce, consentIdempotencyKey, findActiveSuppression } from '../../Support/consentLedger'
import { normalizePhone } from '../../Support/deliveryPolicy'
import { consentAllows } from '../../Support/emailDelivery'
import { originAllowed, parseFormSettings, wantsHtml } from '../../Support/formSettings'
import { escapeHtml, jsonResponse, pageResponse, refusal } from '../../Support/publicResponse'
import { sqlRun } from '../../Support/sqlRun'
import { contactAddress, hasLeft, personMayLift, sendConfirmation } from '../../Support/subscription'

/** Numbers one form may text in a day. A form is public, and every text costs the workspace. */
const SMS_OPT_INS_PER_DAY = 200

/** What the form's own fields were filled with. */
function extraAnswers(request: RequestInstance, names: string[]): Record<string, string> {
  const out: Record<string, string> = {}
  for (const name of names) {
    const value: unknown = request.get(name)
    const text = Array.isArray(value) ? value.join(', ') : ['string', 'number', 'boolean'].includes(typeof value) ? String(value) : ''
    if (text.trim())
      out[name] = text.trim().slice(0, 2000)
  }
  return out
}

/** Ask a number for its yes, by text. A form can only ask: nothing else is sent until its owner replies. */
async function askForTexts(input: { teamId: number, form: { id: number, uuid: string }, phone: string, listName: string, ip: string, day: string, userAgent: string | null }): Promise<boolean> {
  const { teamId, phone, form } = input
  if (await consentAllows(teamId, 'sms', phone))
    return false
  if (!personMayLift(await findActiveSuppression(teamId, 'sms', phone)))
    return false
  const today = (await sqlRun('SELECT COUNT(*) AS total FROM consent_events WHERE team_id = ? AND channel = ? AND action = ? AND source = ? AND occurred_at >= ?', [teamId, 'sms', 'requested', `form:${form.uuid}`, `${input.day}T00:00:00.000Z`]))[0]
  if (Number(today?.total ?? 0) >= SMS_OPT_INS_PER_DAY)
    return false
  const key = consentIdempotencyKey({ scope: `form:${form.id}:${input.day}`, token: phone, channel: 'sms', action: 'requested' })
  // Once a day for a number, however often the form is posted.
  if (!await appendConsentOnce({ teamId, recipient: phone, channel: 'sms', action: 'requested', source: `form:${form.uuid}`, idempotencyKey: key, proof: JSON.stringify({ formId: form.id, userAgent: input.userAgent }), ipAddress: input.ip }))
    return false
  await job('SendSmsOptIn', { teamId, phone, listName: input.listName })
    .withIdempotencyKey(`sms-opt-in:${key}`)
    .onQueue('sms')
    .dispatch()
  return true
}

export default new Action({
  name: 'Public Subscribe',
  description: 'Accepts a rate-limited form signup and starts double opt-in',
  method: 'POST',
  async handle(request: RequestInstance) {
    const formKey = String(request.getParam('form') || '')
    const form = await FormDefinition.where('uuid', formKey).where('status', 'active').first()
    // A plain <form> post, with no script to read JSON, gets a page back.
    const html = wantsHtml(request.headers.get('accept'))
    if (!form) return refusal(html, 'Form not found', 404, 'This form is closed')

    // The router answers CORS itself, for any origin, so a browser can always
    // call this; which sites a form accepts signups from is decided here.
    const settings = parseFormSettings(form.schemaDocument)
    if (!originAllowed(settings, request.headers.get('origin'))) return refusal(html, 'This form does not accept signups from this site', 403)

    const ip = clientAddress(request as unknown as Request) ?? ''
    const rateKey = `form:${form.id}:${createHash('sha256').update(ip || 'unknown').digest('hex')}`
    if (await RateLimiter.isRateLimited(rateKey)) return refusal(html, 'Please wait before trying again', 429, 'Too many tries')
    await RateLimiter.recordFailedAttempt(rateKey)

    const email = String(request.get('email') || '').trim().toLowerCase()
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      if (html) return pageResponse('That address did not look right', '<p>Go back and check the email address, then try again.</p>', 422)
      return jsonResponse({ error: 'A valid email address is required' }, 422)
    }

    const teamId = Number(form.team_id)
    const formId = Number(form.id)
    const day = new Date().toISOString().slice(0, 10)
    const answers = extraAnswers(request, settings.extraFields)
    const phone = normalizePhone(request.get('phone'))
    // Anybody can type an address into a form. One that has left the list is
    // only put back by its owner, whatever the form asks of everybody else.
    const mustConfirm = !!form.doubleOptIn || await hasLeft(teamId, 'email', email)

    const existingContact = await Contact.where('team_id', teamId).where('email', email).first()
    const contact = existingContact
      ?? await Contact.create({ team_id: teamId, email, ...(phone ? { phone } : {}), firstName: String(request.get('firstName') || ''), lastName: String(request.get('lastName') || ''), status: mustConfirm ? 'pending' : 'active', source: `form:${form.uuid}`, properties: JSON.stringify(answers) })
    const contactId = Number(contact.id)

    const dedupeKey = createHash('sha256').update(`${form.id}:${email}:${day}`).digest('hex')
    const existing = await FormSubmission.where('form_definition_id', form.id).where('dedupeKey', dedupeKey).first()
    if (!existing) {
      await FormSubmission.forceCreate({
        team_id: teamId,
        form_definition_id: form.id,
        contact_id: contact.id,
        payload: JSON.stringify({ email, firstName: request.get('firstName'), lastName: request.get('lastName'), ...(phone ? { phone } : {}), ...answers }),
        dedupeKey,
        sourceUrl: request.headers.get('referer') || undefined,
        ipHash: createHash('sha256').update(ip).digest('hex'),
        status: mustConfirm ? 'accepted' : 'confirmed',
      })
    }

    const action = mustConfirm ? 'requested' : 'confirmed'
    const consentKey = consentIdempotencyKey({ scope: `form:${form.id}:${dedupeKey}`, token: email, channel: 'email', action })
    await appendConsentOnce({
      teamId,
      recipient: email,
      channel: 'email',
      action,
      source: `form:${form.uuid}`,
      idempotencyKey: consentKey,
      jurisdiction: String(request.get('jurisdiction') || ''),
      proof: JSON.stringify({ formId: form.id, userAgent: request.headers.get('user-agent') }),
      ipAddress: ip,
    })

    await joinAudience(teamId, form.audience_id ? Number(form.audience_id) : null, contactId, mustConfirm ? 'pending' : 'active')

    // Without double opt-in the signup is the confirmation. With it, the
    // confirmation link starts automations instead.
    if (!mustConfirm)
      await startAutomations(teamId, 'subscriber_joined', contactId)
    // Not to an address that reported mail as spam, or that the workspace
    // blocked: confirming could not put it back. The answer does not say so.
    else if (personMayLift(await findActiveSuppression(teamId, 'email', email)))
      await sendConfirmation({ teamId, contactId, email, key: consentKey, form: { id: formId, settings } })

    // A number is only ever texted for the contact it was given for, so one
    // typed beside somebody else's address changes nothing of theirs.
    const wantsTexts = settings.smsOptIn && !!phone && ['1', 'on', 'yes', 'true'].includes(String(request.get('smsConsent') ?? '').toLowerCase())
    const textsRequested = wantsTexts && contactAddress(contact, 'sms') === phone
      && await askForTexts({ teamId, form: { id: formId, uuid: String(form.uuid) }, phone, listName: settings.listName ?? String(form.name), ip, day, userAgent: request.headers.get('user-agent') })

    if (html) {
      const list = settings.listName ? ` from ${escapeHtml(settings.listName)}` : ''
      return mustConfirm
        ? pageResponse('Check your inbox', `<p>We sent a link to ${escapeHtml(email)}. Click it to confirm, and you will start getting emails${list}.</p>${textsRequested ? '<p>We sent you a text too. Reply YES to it to get texts.</p>' : ''}`, 202)
        : pageResponse('You are subscribed', `<p>You will start getting emails${list}.</p>`)
    }
    return jsonResponse({ accepted: true, confirmationRequired: mustConfirm, ...(settings.smsOptIn ? { smsConfirmationRequired: textsRequested } : {}) }, 202)
  },
})
