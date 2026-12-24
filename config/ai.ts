import type { AiConfig } from '@stacksjs/types'

/**
 * **AI Configuration**
 *
 * This configuration defines all of your AI options. Because Stacks is fully-typed, you
 * may hover any of the options below and the definitions will be provided. In case you
 * have any questions, feel free to reach out via Discord or GitHub Discussions.
 */

/**
 * What writes drafts. Claude Opus 5.6 costs the same, but Bedrock refuses it
 * until 30-day data retention is turned on for the whole AWS account.
 */
const DRAFTING_MODEL = 'global.anthropic.claude-opus-5-5'

export default {
  default: 'bedrock',

  // What `requestModelAccess()` makes sure this AWS account may call.
  models: [DRAFTING_MODEL],

  drivers: {
    // The limit covers the model's thinking as well as the draft it writes.
    bedrock: { model: DRAFTING_MODEL, maxTokens: 8_000 },
  },

  deploy: true, // deploys AI endpoints
} satisfies AiConfig
