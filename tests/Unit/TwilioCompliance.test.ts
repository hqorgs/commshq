import { describe, expect, it } from 'bun:test'
import { smsIntent } from '../../app/Support/smsConsent'
import { signedUrl, twilioComplianceXml } from '../../app/Support/twilioCompliance'

describe('Twilio compliance responses', () => {
  it('returns provider-ready TwiML for every compliance keyword', () => {
    expect(twilioComplianceXml('STOP')).toContain('<Message>CommsHQ: you are unsubscribed.')
    expect(twilioComplianceXml('START')).toContain('<Message>CommsHQ: you are resubscribed.')
    expect(twilioComplianceXml('HELP')).toContain('support@commshq.org')
  })

  it('acknowledges non-compliance messages without sending an automatic reply', () => {
    expect(twilioComplianceXml('What time is the launch?')).toBe('<?xml version="1.0" encoding="UTF-8"?><Response></Response>')
  })

  it('stays quiet when Twilio has already answered', () => {
    expect(twilioComplianceXml('STOP', true)).not.toContain('<Message>')
  })

  it('takes a stop however it is written, and in any language the framework knows', () => {
    for (const body of ['stop', 'STOP.', ' Stop! ', '"stop"', 'STOP please', 'Revoke', 'optout', 'STOPP'])
      expect(smsIntent(body).intent).toBe('opt-out')
    for (const body of ['', '...', 'nonstop fun', 'End-to-end?', 'when do you stop?'])
      expect(smsIntent(body).intent).toBe('message')
  })

  it('checks a signature against the address Twilio was given, not the one behind the proxy', () => {
    expect(new URL(signedUrl('http://127.0.0.1:3031/api/webhooks/twilio/status?ref=1')).pathname).toBe('/api/webhooks/twilio/status')
    expect(signedUrl('http://127.0.0.1:3031/a?ref=1')).toStartWith('https://')
    expect(signedUrl('http://127.0.0.1:3031/a?ref=1')).toEndWith('/a?ref=1')
  })
})
