/** What the settings panel makes of a form's document, held to how the server reads it, and the code it gives out. */
import { describe, expect, test } from 'bun:test'
import { parseFormSettings } from '../../app/Support/formSettings'
import { embedCode, FORM_QUESTIONS_MAX, questionsOf, settingsChanged, settingsError, settingsPayload, toFormSettings } from '../../resources/data/form-settings'

const document = {
  fields: [{ name: 'email', type: 'email', required: true }, { name: 'firstName' }, { name: 'co', label: 'Company', width: 'half' }],
  listName: 'The Shop',
  senderIdentityId: 3,
  successUrl: 'https://shop.example/thanks',
  allowedOrigins: ['https://shop.example'],
  smsOptIn: true,
  connectedApp: '6bc2b588-f818-4d4a-9b8d-fe102802cf6b',
}
const row = { name: 'Newsletter', double_opt_in: 1, audience_id: '7', schema_document: JSON.stringify(document) }
const settings = toFormSettings(row)

describe('the settings of a form', () => {
  test('are read from its row, from text or an object', () => {
    expect(settings).toEqual({ name: 'Newsletter', doubleOptIn: true, audienceId: 7, listName: 'The Shop', senderIdentityId: 3, successUrl: 'https://shop.example/thanks', askFirstName: true, askLastName: false, askTexts: true, questions: 'Company', sites: 'https://shop.example' })
    expect(toFormSettings({ ...row, schema_document: document })).toEqual(settings)
    expect(toFormSettings({ schema_document: 'not json' })).toMatchObject({ audienceId: 0, questions: '', sites: '' })
  })

  test('saved unchanged mean the same to the server, and keep what this page does not edit', () => {
    const payload = settingsPayload(settings, row.schema_document)
    expect(payload).toMatchObject({ name: 'Newsletter', double_opt_in: true, audience_id: 7 })
    expect(parseFormSettings(payload.schema_document)).toEqual(parseFormSettings(document))
    const saved = JSON.parse(payload.schema_document)
    expect(saved.connectedApp).toBe(document.connectedApp)
    expect(saved.fields).toContainEqual({ name: 'co', label: 'Company', width: 'half' })
    expect(settingsChanged(settings, { ...settings })).toBe(false)
    expect(settingsChanged({ ...settings, askTexts: false }, settings)).toBe(true)
  })

  test('cleared are cleared', () => {
    const payload = settingsPayload({ ...settings, audienceId: 0, listName: ' ', senderIdentityId: 0, successUrl: '', askFirstName: false, askTexts: false, questions: '', sites: '' }, document)
    expect(payload.audience_id).toBeNull()
    expect(JSON.parse(payload.schema_document)).toEqual({ fields: [{ name: 'email', type: 'email', required: true }], connectedApp: document.connectedApp })
  })

  test('a new question gets a name the server keeps answers under', () => {
    const payload = settingsPayload({ ...settings, questions: 'Company\n How did you hear about us? \n会社' }, document)
    expect(parseFormSettings(payload.schema_document).extraFields).toEqual(['co', 'how_did_you_hear_about_us', 'question_3'])
    expect(questionsOf(payload.schema_document).map(question => question.label)).toEqual(['Company', 'How did you hear about us?', '会社'])
  })

  test('an address is kept as the site it is on', () => {
    const payload = settingsPayload({ ...settings, sites: 'https://a.example/page\nhttps://a.example\nhttps://www.a.example' }, document)
    expect(parseFormSettings(payload.schema_document).allowedOrigins).toEqual(['https://a.example', 'https://www.a.example'])
  })

  test('what cannot be kept is said', () => {
    const problem = (change: object) => settingsError({ ...settings, ...change }, document)
    expect(problem({})).toBe('')
    expect(problem({ name: 'x' })).toContain('between 2 and 160')
    expect(problem({ successUrl: 'shop.example' })).toContain('https://')
    expect(problem({ sites: 'shop.example' })).toContain('shop.example is not a full web address')
    for (const taken of ['Email', 'First name', 'Phone'])
      expect(problem({ questions: taken })).toContain('already part of the form')
    expect(problem({ questions: 'Your password' })).toContain('password')
    expect(problem({ questions: 'City\ncity' })).toContain('twice')
    expect(problem({ questions: Array.from({ length: FORM_QUESTIONS_MAX + 1 }, (_, i) => `Q${i}`).join('\n') })).toContain('at most')
  })
})

describe('the code for a page', () => {
  const make = (doc: unknown, name = 'Newsletter') => embedCode({ origin: 'https://commshq.org/', submitPath: '/forms/abc/submit', name, document: doc })

  test('posts to the form with a required address, and asks what the form asks', () => {
    const code = make(document)
    expect(code).toStartWith('<form action="https://commshq.org/forms/abc/submit" method="post"')
    expect(code).toContain('<input type="email" name="email" autocomplete="email" required>')
    expect(code).toContain('name="firstName"')
    expect(code).not.toContain('name="lastName"')
    expect(code).toContain('<label>Company<br><input type="text" name="co">')
    expect(code).not.toContain('<script')
  })

  test('asks for texts only when the form does, unticked, saying what is agreed to', () => {
    const code = make(document)
    expect(code).toContain('name="smsConsent" value="yes"> Text me marketing messages from The Shop.')
    expect(code).toContain('Reply STOP')
    expect(code).not.toContain('checked')
    expect(make({ fields: [] })).not.toContain('phone')
  })

  test('a label cannot break out of the markup', () => {
    const code = make({ smsOptIn: true, fields: [{ name: 'q', label: '"><script>alert(1)</script>' }] }, '<b>Shop</b>')
    expect(code).not.toContain('<script>')
    expect(code).not.toContain('<b>')
  })
})
