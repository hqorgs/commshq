import type { GateUser } from '@stacksjs/auth'
import { defineGates } from '@stacksjs/auth'

/**
 * Authorization gates: checks that depend only on who somebody is.
 *
 * What a person may do in a workspace is not one of them. It depends on their
 * role in the workspace the request acts on, which a gate is not told, so it
 * is decided by the `team` middleware (viewers only read) and by the rules in
 * `app/Support/teamAccess.ts` and `app/Support/workspaceSettings.ts`. Gates
 * for it stood here and read `user.team_role`, which nothing ever sets.
 */
export default defineGates({
  gates: {
    'view-dashboard': (user: GateUser | null) => user !== null,
  },
})
