/**
 * Scene data for the homepage's cinema-bento layout.
 *
 * The view stays a template: every animated line, tab, pillar and answer is
 * declared here as plain data, escaped on the server, and timed on one
 * millisecond clock so the desktop window and the phone tell one story in
 * lockstep. Timing reaches the page as classes, never as an inline style:
 * `dl-N` and `in-N`/`out-N` are N hundred milliseconds, `ch-N` is a line's
 * length and `to-N` a bar's width in percent. resources/data/home-css.ts emits
 * one rule per class the data uses, and nothing here runs in the browser.
 *
 * Honesty notes, because this is marketing copy:
 * - Every figure is a fixed sample, and the window and the phone say so.
 * - The skipped readers are the point of the story: CommsHQ sends only to
 *   people who agreed, so the count it sends to is smaller than the list.
 * - There are no opens. Analytics here run without a tracking pixel, so the
 *   delivery pane shows what the mail servers reported and the store orders
 *   that followed, not who looked.
 * - The Forms tab is the real `embedCode()` output for a sample form, so it
 *   cannot drift from what the Forms page hands people to paste.
 * - The SMS quiet hours are the defaults in app/Support/smsDelivery.ts.
 */
import { embedCode } from './form-settings'

// Escaping and highlighting

export function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/**
 * Escaped text whose spaces survive the build. The page build drops
 * whitespace-only text between tags and collapses runs of spaces, which
 * glued `<form action` into `<formaction` and flattened the composer's
 * aligned labels. A space written as `&#32;` is text, not whitespace, so it
 * is kept as it is.
 */
export function keepSpaces(text: string): string {
  return escapeHtml(text).replace(/ /g, '&#32;')
}

/** The visible text of a highlighted line, for character budgets and tests. */
export function visibleText(html: string): string {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&#32;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}

/** HTML source as token spans: tags, attribute names and quoted values. */
export function highlightHtml(line: string): string {
  return line.replace(/(<\/?)([a-z][\w-]*)([^>]*)(>)|([^<]+)/gi, (_match, open?: string, tag?: string, attrs?: string, close?: string, text?: string) => {
    if (text !== undefined)
      return keepSpaces(text)
    const body = String(attrs).replace(/([\w-]+)(="[^"]*")?|([^\w"=]+)/g, (_m, name?: string, value?: string, rest?: string) => {
      if (rest !== undefined)
        return keepSpaces(rest)
      return `<span class="tok-attr">${escapeHtml(String(name))}</span>${value ? `=<span class="tok-str">${escapeHtml(value.slice(1))}</span>` : ''}`
    })
    return `<span class="tok-tag">${escapeHtml(`${open}${tag}`)}</span>${body}<span class="tok-tag">${escapeHtml(String(close))}</span>`
  })
}

export type RowTone = 'ok' | 'info' | 'warn' | 'accent' | 'muted'

/** One row of a list pane: a short label, what it acted on, a verdict and a detail. */
export interface RowLine {
  lead: string
  target: string
  result: string
  tail: string
  tone: RowTone
}

export function highlightRow(line: RowLine): string {
  return `<span class="row-lead">${escapeHtml(line.lead)}</span>`
    + `<span class="row-target">${escapeHtml(line.target)}</span>`
    + `<span class="row-badge row-badge--${line.tone}">${escapeHtml(line.result)}</span>`
    + `<span class="row-tail">${escapeHtml(line.tail)}</span>`
}

// The clock

/** One line of a panel, already highlighted, with its place on the clock. */
export interface TimedLine {
  html: string
  text: string
  kind: string
  delayMs: number
  chars: number
  durMs: number
  /** `dl-N ch-M`: the delay and length classes the typing animation reads. */
  cls: string
}

/** The clock's resolution: every delay is a whole number of these. */
export const STEP_MS = 100

/** Round up to the next step, so a line never starts before the one above has finished. */
export function onStep(ms: number): number {
  return Math.ceil(Math.max(0, ms) / STEP_MS) * STEP_MS
}

const tick = (ms: number): number => onStep(ms) / STEP_MS

/** Typing speed: about 18ms a character, never faster than 260ms or slower than 900ms. */
export function typingDuration(chars: number): number {
  return Math.min(900, Math.max(260, chars * 18))
}

export function timed(html: string, delayMs: number, kind = 'line'): TimedLine {
  const text = visibleText(html)
  const chars = Math.max(1, text.length)
  const durMs = typingDuration(chars)
  const at = onStep(delayMs)
  return { html, text, kind, delayMs: at, chars, durMs, cls: `dl-${tick(at)} ch-${chars}` }
}

/** A value that appears at `inMs` and, unless it is the last one, leaves at `outMs`. */
export interface TimedState {
  label: string
  inMs: number
  outMs: number | null
  final: boolean
  /** `in-N`, plus `out-N` for every state but the last. */
  cls: string
}

export function states(list: Array<[string, number]>): TimedState[] {
  return list.map(([label, inMs], index) => {
    const next = list[index + 1]
    const at = onStep(inMs)
    const outMs = next ? onStep(next[1]) : null
    return { label, inMs: at, outMs, final: !next, cls: outMs === null ? `in-${tick(at)}` : `in-${tick(at)} out-${tick(outMs)}` }
  })
}

// Hero: a campaign written, the list checked, the send reported

/** The sample numbers, fixed, so the story adds up. */
export const SAMPLE = {
  audience: 2418,
  canEmail: 2301,
  canText: 812,
  delivered: 2262,
  deferred: 27,
  bounced: 12,
  ordersAfter: 1240,
} as const

const count = (n: number): string => n.toLocaleString('en-US')

/** The campaign as it is written. Each entry is a label, its text and the pause before it. */
const COMPOSER: Array<[string, string, number]> = [
  ['To', `Readers, ${count(SAMPLE.audience)} people`, 0],
  ['From', 'Ana at Field Notes', 120],
  ['Subject', 'The garden opens Saturday', 120],
  ['', 'Hi there,', 360],
  ['', 'The community garden opens this', 120],
  ['', 'Saturday at 9. Bring gloves, we', 60],
  ['', 'have the seedlings.', 60],
  ['', 'Ana', 240],
]

const COMPOSER_START = 400

function composerHtml(label: string, text: string): string {
  return label
    ? `<span class="tok-label">${keepSpaces(label.padEnd(9))}</span>${keepSpaces(text)}`
    : keepSpaces(text)
}

/** Lay the lines end to end on the clock, so each one finishes typing before the next starts. */
function layout(lines: Array<[string, string, number]>, start: number): TimedLine[] {
  const out: TimedLine[] = []
  let at = start
  for (const [label, text, pause] of lines) {
    at = onStep(at + pause)
    const line = timed(composerHtml(label, text), at, label ? 'term-line term-line--field' : 'term-line')
    out.push(line)
    at = line.delayMs + line.durMs
  }
  return out
}

export const composerLines: TimedLine[] = layout(COMPOSER, COMPOSER_START)

const lastLine = composerLines.at(-1)
const written = (lastLine?.delayMs ?? 0) + (lastLine?.durMs ?? 0)

/** When the line whose text starts with `prefix` has finished typing. */
function typedBy(prefix: string): number {
  const line = composerLines.find(entry => entry.text.trimStart().startsWith(prefix))
  if (!line)
    throw new Error(`No composer line starts with ${prefix}`)
  return line.delayMs + line.durMs
}

/** The beats of the story, on one clock. */
export const BEATS = {
  audience: onStep(typedBy('To') + 200),
  consent: onStep(typedBy('To') + 900),
  sent: onStep(written + 500),
  delivery: onStep(written + 900),
  inbox: onStep(written + 1100),
  orders: onStep(written + 2600),
  text: onStep(written + 3200),
} as const

export const composerStats = [
  { label: 'On the list', states: states([['Counting', 0], [count(SAMPLE.audience), BEATS.audience]]) },
  { label: 'Agreed to email', states: states([['Checking', 0], [count(SAMPLE.canEmail), BEATS.consent]]) },
  { label: 'Agreed to texts', states: states([['Checking', 0], [count(SAMPLE.canText), BEATS.consent + 200]]) },
]

const skipped = SAMPLE.audience - SAMPLE.canEmail
const sent = SAMPLE.delivered + SAMPLE.deferred + SAMPLE.bounced
if (sent !== SAMPLE.canEmail)
  throw new Error('The sample delivery figures must add up to the people who agreed to email')

export const heroBlocks = {
  sent: { title: 'Sent', value: states([['Not sent yet', 0], [count(SAMPLE.canEmail), BEATS.sent]]) },
  orders: { title: 'Orders after', value: states([['Waiting', 0], [`$${count(SAMPLE.ordersAfter)}`, BEATS.orders]]) },
  skipped: {
    title: 'Left out',
    status: states([['Checking', 0], ['Skipped', BEATS.consent]]),
    message: `${count(skipped)} never agreed to email. They are not sent to.`,
    messageCls: `in-${tick(BEATS.consent + 100)}`,
  },
}

/** What the mail servers reported, as bars. Widths are against the largest. */
const DELIVERY = [
  { label: 'Delivered', value: SAMPLE.delivered },
  { label: 'Deferred', value: SAMPLE.deferred },
  { label: 'Bounced', value: SAMPLE.bounced },
]
export const deliveryRows = DELIVERY.map((bar, index) => ({
  label: bar.label,
  display: count(bar.value),
  // Never thinner than a sliver, so a small count still reads as a bar.
  cls: `to-${Math.max(3, Math.round((bar.value / SAMPLE.delivered) * 100))} in-${tick(BEATS.delivery + index * 200)}`,
}))
export const deliveryCls = `in-${tick(BEATS.delivery)}`

// The phone: a reader's inbox, on the same clock

export const phoneInbox = [
  { from: 'Corner Bakery', subject: 'Rye is back on Thursdays', time: '8:02' },
  { from: 'Library Friends', subject: 'Book sale, last call', time: 'Mon' },
]

export const phoneArrival = {
  from: 'Field Notes',
  subject: 'The garden opens Saturday',
  preview: 'The community garden opens this Saturday at 9.',
  cls: `in-${tick(BEATS.inbox)}`,
}

const PHONE_TEXT: Array<[string, number]> = [
  ['Field Notes: the garden', BEATS.text + 300],
  ['opens 9am Saturday.', BEATS.text + 800],
  ['Reply STOP to stop.', BEATS.text + 1200],
]
export const phoneText: TimedLine[] = PHONE_TEXT.map(([text, delay]) => timed(escapeHtml(text), delay, 'phone-text-line'))
export const phoneTextCls = `in-${tick(BEATS.text)}`

// Band 2: the explorer

function rows(list: RowLine[]): TimedLine[] {
  return list.map((line, index) => timed(highlightRow(line), 100 + index * 300, `row row--${line.tone}`))
}

function code(list: string[]): TimedLine[] {
  return list.map((line, index) => timed(highlightHtml(line), 100 + index * 100, 'code'))
}

export interface ExplorerTab {
  id: string
  label: string
  icon: string
  title: string
  lead: string
  points: string[]
  href: string
  panelTitle: string
  /** Long lines scroll inside the card rather than wrap. */
  scroll: boolean
  lines: TimedLine[]
}

/** The code the Forms page hands out, for a sample form that asks for a first name and offers texts. */
export const sampleEmbed = embedCode({
  origin: 'https://commshq.org',
  submitPath: '/forms/your-form-id/submit',
  name: 'Field Notes',
  document: { fields: ['email', 'firstName'], smsOptIn: true },
})

export const explorerTabs: ExplorerTab[] = [
  {
    id: 'email',
    label: 'Email',
    icon: 'i-hugeicons-mail-02',
    title: 'Campaigns that read like a person wrote them.',
    lead: 'Write in plain words or start from a template, preview it, send yourself a test, and send from your own domain.',
    points: ['Your own sending domain, verified before you send', 'A test to yourself before anyone else', 'Schedule it, or send it now'],
    href: '/email',
    panelTitle: 'Spring letter',
    scroll: false,
    lines: rows([
      { lead: 'DOMAIN', target: 'mail.fieldnotes.example', result: 'Verified', tail: 'DKIM', tone: 'ok' },
      { lead: 'TEST', target: 'ana@fieldnotes.example', result: 'Sent', tail: '9:12', tone: 'info' },
      { lead: 'AUDIENCE', target: 'Readers', result: '2,301', tail: 'agreed', tone: 'accent' },
      { lead: 'SCHEDULE', target: 'Saturday, 7:00', result: 'Queued', tail: 'local', tone: 'muted' },
    ]),
  },
  {
    id: 'sms',
    label: 'SMS',
    icon: 'i-hugeicons-message-02',
    title: 'Texts that wait for the morning.',
    lead: 'Texts go only to people who said yes to them. You see how many texts a message takes, nobody is woken at night, and STOP is handled the moment it arrives.',
    points: ['Message count before you send', 'Quiet from 8pm to 8am in each reader\'s time zone', 'STOP and START replies handled for you'],
    href: '/sms',
    panelTitle: 'Doors open reminder',
    scroll: false,
    lines: rows([
      { lead: 'LENGTH', target: '61 characters', result: '1 text', tail: '', tone: 'info' },
      { lead: 'CONSENT', target: '812 said yes to texts', result: 'Sending', tail: '', tone: 'ok' },
      { lead: 'QUIET', target: 'Reader in Lisbon, 21:40', result: 'Held', tail: '8:00', tone: 'warn' },
      { lead: 'REPLY', target: 'STOP from a reader', result: 'Opted out', tail: 'now', tone: 'muted' },
    ]),
  },
  {
    id: 'forms',
    label: 'Forms',
    icon: 'i-hugeicons-note-add',
    title: 'A form that belongs on your own site.',
    lead: 'Choose what to ask, then paste plain HTML into any page. It takes the look of the page it sits on, and new readers can confirm by email.',
    points: ['Plain HTML, no script to load', 'Your own questions', 'The texts box is never ticked for them'],
    href: '/forms',
    panelTitle: 'signup.html',
    scroll: true,
    lines: code(sampleEmbed.split('\n')),
  },
  {
    id: 'commerce',
    label: 'Commerce',
    icon: 'i-hugeicons-shopping-bag-02',
    title: 'Know which emails people bought after.',
    lead: 'Bring in orders and refunds from Shopify and WooCommerce, thank the people who buy, and remind the ones who left a cart behind.',
    points: ['Shopify and WooCommerce', 'Reminders for carts left behind', 'No CommsHQ fee on store sales'],
    href: '/commerce',
    panelTitle: 'Store',
    scroll: false,
    lines: rows([
      { lead: 'ORDER', target: '#1042 from Shopify', result: '$86.00', tail: '', tone: 'ok' },
      { lead: 'CART', target: 'Left 3 hours ago', result: 'Reminder', tail: 'queued', tone: 'info' },
      { lead: 'REFUND', target: '#1031', result: '-$24.00', tail: '', tone: 'warn' },
      { lead: 'AFTER', target: 'Spring letter', result: '$1,240', tail: '14 orders', tone: 'accent' },
    ]),
  },
  {
    id: 'automation',
    label: 'Automation',
    icon: 'i-hugeicons-flowchart-01',
    title: 'Follow-up that starts itself.',
    lead: 'Emails, texts and waits that follow a signup, a purchase or a cart left behind. Each step checks what the reader agreed to before it sends.',
    points: ['Starts on a signup, a purchase or a cart', 'Waits from an hour to 30 days', 'Consent checked at every step'],
    href: '/automation',
    panelTitle: 'Welcome',
    scroll: false,
    lines: rows([
      { lead: 'WHEN', target: 'Someone joins by the form', result: 'Start', tail: '', tone: 'accent' },
      { lead: 'EMAIL', target: 'Welcome, and what to expect', result: 'Sent', tail: '', tone: 'ok' },
      { lead: 'WAIT', target: '2 days', result: 'Waiting', tail: '', tone: 'muted' },
      { lead: 'TEXT', target: 'Garden hours this week', result: 'If agreed', tail: '', tone: 'info' },
    ]),
  },
]

// Band 3: everything else that is included

export const pillars = [
  { href: '/audience', icon: 'i-hugeicons-user-group', title: 'Audience', body: 'Contacts, segments by rules, consent history, imports and exports.' },
  { href: '/analytics', icon: 'i-hugeicons-analytics-01', title: 'Analytics', body: 'Growth, signups by form, sending and store revenue, without a tracking pixel.' },
  { href: '/deliverability', icon: 'i-hugeicons-mail-validation-01', title: 'Deliverability', body: 'Domain checks, a careful start for new domains, bounces and complaints acted on.' },
  { href: '/ai', icon: 'i-hugeicons-ai-innovation-01', title: 'AI drafts', body: 'Drafts from a short description. A person accepts or turns down every one.' },
  { href: '/integrations', icon: 'i-hugeicons-plug-socket', title: 'Integrations', body: 'Shopify, WooCommerce, Twilio, Google Business, Yelp and your own apps.' },
  { href: '/monetization', icon: 'i-hugeicons-money-receive-circle', title: 'Sponsors', body: 'A record of who sponsors you and what they have paid.' },
  { href: '/security', icon: 'i-hugeicons-shield-01', title: 'Security', body: 'Before anything sends, a check that they agreed and have not since said no.' },
  { href: '/tools/email-domain-checker', icon: 'i-hugeicons-search-01', title: 'Domain Checker', body: 'Grade any domain A+ to F across SPF 10-lookup, DKIM, DMARC, MTA-STS, and Spamhaus DBL.' },
  { href: '/shield', icon: 'i-hugeicons-shield-02', title: 'CommsShield', body: 'Invisible adaptive proof-of-work, email checks, and passkey or liveness step-up for signups.' },
  { href: '/enterprise', icon: 'i-hugeicons-server-stack-02', title: 'Clusters & IPs', body: 'Fixed-capacity clusters from $4/mo, flat $19/mo dedicated IPs, IP pools, and 40+ MCP tools.' },
  { href: '/use-cases', icon: 'i-hugeicons-inbox', title: 'Agent Inboxes', body: 'Instant hosted inboxes with threads, one-call replies, and live SSE streams.' },
  { href: '/features', icon: 'i-hugeicons-layers-01', title: 'Everything else', body: 'Every part of CommsHQ, and what is not built yet.' },
]

// Band 5: questions, mirrored in the FAQPage structured data

export const faqs = [
  { question: 'Do I need a card to start?', answer: 'No. Create an account and start with a form or an import. Email stays free for your first 1,000 contacts.' },
  { question: 'Who can I send texts to?', answer: 'Only people who said yes to texts. STOP is applied the moment it arrives, and texts wait out the night, 8pm to 8am in each reader\'s time zone.' },
  { question: 'Can I keep my own website?', answer: 'Yes. A signup form is plain HTML you paste into any page. It takes that page\'s look, and you can ask every new reader to confirm by email.' },
  { question: 'Which stores does it connect to?', answer: 'Shopify and WooCommerce. Orders and refunds come in, cart reminders go out, and CommsHQ takes no fee on those sales.' },
  { question: 'Do you track opens with a pixel?', answer: 'No. Analytics count signups, sends, consent changes and the store orders that followed an email, without a tracking pixel.' },
  { question: 'Will AI write my emails for me?', answer: 'Only when you ask. It drafts an email or a text from a short description, and a person accepts or turns down every draft.' },
  { question: 'How do fixed-capacity sending clusters and MCP work?', answer: 'Sending clusters start at $4/mo (250/hr, 45k/mo) up to $449/mo (500k/hr, 90M/mo) with $19/mo flat dedicated IPs, free 7-day .eml archiving, optional 24-hour boosts from $2, and zero surprise overages. AI agents connect to /mcp with scoped keys for 40+ tools, agent inboxes, and recipient lookups.' },
]

// The timing classes in use

/** Every `cls` value in the scene data, walked rather than listed so a new panel cannot be missed. */
function collectClasses(value: unknown, into: Set<string>): Set<string> {
  if (Array.isArray(value)) {
    for (const item of value)
      collectClasses(item, into)
  }
  else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      if ((key === 'cls' || key === 'messageCls') && typeof item === 'string')
        item.split(/\s+/).forEach(name => into.add(name))
      else
        collectClasses(item, into)
    }
  }
  return into
}

/**
 * The `dl-`, `ch-`, `in-`, `out-` and `to-` classes the page renders, so the
 * stylesheet emits a rule for each of them and for nothing else.
 */
export const timingClasses: string[] = [...collectClasses(
  [composerLines, composerStats, heroBlocks, deliveryRows, phoneArrival, phoneText, explorerTabs, { cls: `${deliveryCls} ${phoneTextCls}` }],
  new Set<string>(),
)].filter(name => /^(?:dl|ch|in|out|to)-\d+$/.test(name)).sort()
