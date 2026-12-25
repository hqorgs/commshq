import { afterAll, describe, expect, mock, test } from 'bun:test'

// Every action below refuses a malformed path id with 422 and a message that
// names its own record, after the caller's workspace and role are known.
// Stand in for that lookup so the refusal can be checked without a database:
// the caller is the owner of workspace 1.
const realActiveTeam = await import('../../app/Support/activeTeam')
mock.module('../../app/Support/activeTeam', () => ({
  ...realActiveTeam,
  activeTeam: async () => ({ teamId: 1, role: 'owner' }),
  activeTeamId: async () => 1,
}))
afterAll(() => {
  mock.module('../../app/Support/activeTeam', () => realActiveTeam)
})

const ACTIONS: Array<[string, string]> = [
  ['Api/V1/Automations/PublishAutomationAction', 'Automation id must be a positive integer'],
  ['Api/V1/Automations/QualifyingContactsAction', 'Automation id must be a positive integer'],
  ['Api/V1/Commerce/UpdateStoreAction', 'Store id must be a positive integer'],
  ['Api/V1/DecideAiDraftAction', 'AI generation id must be a positive integer'],
  ['Api/V1/Integrations/DeleteIntegrationCredentialAction', 'Credential id must be a positive integer'],
  ['Api/V1/Monetization/RecordSponsorPaymentAction', 'Sponsor id must be a positive integer'],
  ['Api/V1/Monetization/ReverseEarningAction', 'Earning id must be a positive integer'],
  ['Api/V1/Reputation/AcknowledgeAlertAction', 'Alert id must be a positive integer'],
  ['Api/V1/Reputation/TriageMentionAction', 'Mention id must be a positive integer'],
  ['Api/V1/Sending/DeleteSenderDomainAction', 'Domain id must be a positive integer'],
  ['Api/V1/Sending/VerifySenderDomainAction', 'Domain id must be a positive integer'],
]

function request(id: unknown) {
  return {
    getParam: () => id,
    get: () => undefined,
    all: () => ({}),
    jsonBody: {},
    headers: new Headers(),
    user: async () => ({ id: 1, email: 'owner@example.com' }),
  } as never
}

describe('a malformed path id', () => {
  for (const [path, message] of ACTIONS) {
    test(`${path.split('/').pop()} answers 422: ${message}`, async () => {
      const { default: action } = await import(`../../app/Actions/${path}`)
      for (const id of ['abc', '0', '-2', '1.5', '', undefined]) {
        const res = await action.handle(request(id)) as Response
        expect(res.status).toBe(422)
        expect(await res.json()).toEqual({ error: message })
      }
    })
  }
})
