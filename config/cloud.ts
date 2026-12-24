import type { CloudConfig } from '@stacksjs/types'
import type { CloudConfig as TsCloudConfig } from '@stacksjs/ts-cloud'
import { env } from '@stacksjs/env'

const domain = env.APP_DOMAIN || 'commshq.org'

export const tsCloud: TsCloudConfig = {
  project: { name: 'commshq', slug: 'commshq', region: 'us-east-1' },
  stateDir: 'storage/cloud',
  cloud: { provider: 'ssh', attachTo: 'hq' },
  ssh: { hosts: [{ host: '184.197.11.148', user: 'ubuntu' }], sudo: true, hostKey: 'accept-new' },
  mode: 'server',
  environments: {
    production: {
      type: 'production',
      deployBranch: 'main',
      region: 'us-east-1',
      variables: {
        APP_ENV: 'production',
        NODE_ENV: 'production',
        LOG_LEVEL: 'info',
        DB_CONNECTION: 'postgres',
        QUEUE_DRIVER: 'redis',
        CACHE_DRIVER: 'redis',
        QUEUE_PREFIX: 'commshq:queue',
        CACHE_PREFIX: 'commshq:cache',
        MAIL_MAILER: 'smtp',
      },
    },
  },
  infrastructure: {
    compute: {
      instances: 1,
      size: 'small',
      disk: { size: 20, type: 'ssd', encrypted: true },
      webServer: 'rpx',
      proxy: { engine: 'rpx', onDemandTls: true, onDemandTlsEmail: 'hello@commshq.org' },
    },
    appDatabase: {
      engine: 'postgres',
      name: 'commshq',
      username: 'commshq',
      password: env.DB_PASSWORD,
      port: 5432,
    },
    ssl: {
      enabled: true,
      provider: 'letsencrypt',
      domains: [domain, `www.${domain}`, `mail.${domain}`],
      redirectHttp: true,
      letsEncrypt: { email: 'postmaster@commshq.org', staging: false, autoRenew: true },
    },
    dns: { provider: 'cloudflare', domain },
    storage: {
      uploads: { public: false, encryption: true, versioning: true },
      assets: { public: true, encryption: true, versioning: true },
      logs: { public: false, encryption: true, versioning: false },
    },
    ai: {
      models: ['global.anthropic.claude-opus-4-6-v1'],
      allowStreaming: true,
      service: 'ec2',
    },
  },
  sites: {
    docs: {
      root: './dist/docs/.bunpress',
      path: '/docs',
      domain,
      deploy: 'server',
      build: 'PATH="$PWD/node_modules/.bin:$PATH" bun node_modules/@stacksjs/buddy/dist/cli.js build docs && test -d dist/docs/.bunpress',
    },
    main: {
      root: '.',
      path: '/',
      domain,
      start: 'bun --smol node_modules/@stacksjs/buddy/dist/serve-entry.js',
      port: 3030,
      framework: 'stacks',
      // `queue:table` after `migrate`: it creates the queue's own safeguard
      // tables (job_idempotency, job_quarantine, queue_circuit_state,
      // dead_letter_jobs, job_batches), which no model migration does. Without
      // them an idempotent dispatch errors and the workers log a failure every
      // second. Every statement is IF NOT EXISTS, so it is safe on each deploy.
      //
      // `migrate:align` next: it brings columns the database made long ago up
      // to what the models say now. The first tables were made when text with
      // no length became varchar(255), so a campaign or an email longer than
      // that was refused, and no migration says so because the model snapshot
      // already reads `text`. It only widens and adds, in one transaction, and
      // does nothing once they agree.
      //
      // `check-migrations` last: it fails unless every migration in this
      // release is applied and in effect. preStart runs before ts-cloud
      // switches the release live, so a failure keeps the previous release
      // serving. scripts/check-migrations.ts says what counts as a failure.
      preStart: [
        'bun install --frozen-lockfile',
        'bun node_modules/@stacksjs/buddy/dist/cli.js migrate',
        'bun node_modules/@stacksjs/buddy/dist/cli.js queue:table',
        'bun node_modules/@stacksjs/buddy/dist/cli.js migrate:align --apply --force',
        'bun scripts/check-migrations.ts',
      ],
      // `emails` is where mail.queue() and SendEmail go: the double opt-in
      // confirmations wait there, and no worker was reading it.
      // Include `integrations` and `scheduler` so inbound webhooks, profile sync,
      // and scheduled jobs actually drain instead of accumulating in Redis.
      queues: [
        { connection: 'redis', queue: 'campaigns,automations,mail,emails,sms,commerce,integrations,scheduler,default', processes: 1, timeout: 120, tries: 5, memory: 256, stopWaitSecs: 120 },
      ],
      scheduler: true,
      memoryHigh: '384M',
      memoryMax: '768M',
      env: { APP_ENV: 'production', NODE_ENV: 'production', API_URL: 'http://127.0.0.1:3031', PORT_API: '3031' },
    },
    api: {
      root: '.',
      start: 'bun --smol node_modules/@stacksjs/actions/dist/serve/api.js',
      port: 3031,
      preStart: ['bun install --frozen-lockfile'],
      memoryHigh: '512M',
      memoryMax: '1024M',
      env: { HOST: '127.0.0.1', APP_ENV: 'production', NODE_ENV: 'production' },
    },
    www: { domain: `www.${domain}`, redirect: `https://${domain}` },
  },
}

const config: CloudConfig = {}
export default config
