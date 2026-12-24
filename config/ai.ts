import type { AiConfig } from '@stacksjs/types'

/**
 * **AI Configuration**
 *
 * This configuration defines all of your AI options. Because Stacks is fully-typed, you
 * may hover any of the options below and the definitions will be provided. In case you
 * have any questions, feel free to reach out via Discord or GitHub Discussions.
 */

/**
 * What writes drafts: the strongest Claude model this AWS account may call.
 * Bedrock lists newer ones, but answers "not available for this account" and
 * gives them a quota of zero until AWS raises it. The key in production is
 * allowed this model only, so changing it here means changing its policy too.
 */
const DRAFTING_MODEL = 'global.anthropic.claude-opus-4-6-v1'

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
