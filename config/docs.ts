import type { BunPressOptions } from '@stacksjs/bunpress'
import { readFileSync } from 'node:fs'

const config: BunPressOptions = {
  verbose: false,
  docsDir: './docs',
  outDir: './dist/docs',

  nav: [
    { text: 'Quick start', link: '/getting-started' },
    { text: 'Audience', link: '/audience/contacts-consent' },
    { text: 'Campaigns', link: '/campaigns/email-sms' },
    { text: 'Developers', link: '/developers/api' },
    { text: 'GitHub', link: 'https://github.com/hqorgs/commshq' },
  ],

  markdown: {
    css: readFileSync('config/docs-theme.css', 'utf8'),
    title: 'CommsHQ Docs',
    meta: {
      ogImage: 'https://commshq.org/og.png',
      twitterImage: 'https://commshq.org/og.png',
      twitterCard: 'summary_large_image',
      description: 'Contacts, campaigns, automations, signup forms, stores, reviews and the API.',
      author: 'CommsHQ',
    },
    syntaxHighlightTheme: 'github-dark',
    toc: { enabled: true, minDepth: 2, maxDepth: 3 },
    sidebar: {
      '/': [
        {
          text: 'Introduction',
          items: [
            { text: 'What is CommsHQ', link: '/introduction' },
            { text: 'Quick start', link: '/getting-started' },
          ],
        },
        {
          text: 'Audience',
          items: [
            { text: 'Contacts and consent', link: '/audience/contacts-consent' },
            { text: 'Segments and imports', link: '/audience/segments-imports' },
          ],
        },
        {
          text: 'Campaigns',
          items: [
            { text: 'Email and SMS', link: '/campaigns/email-sms' },
            { text: 'Delivery', link: '/campaigns/delivery' },
          ],
        },
        {
          text: 'Publishing',
          items: [
            { text: 'Publications and pages', link: '/publishing/publications-pages' },
            { text: 'Signup forms', link: '/publishing/forms' },
          ],
        },
        {
          text: 'Automation and AI',
          items: [
            { text: 'Automations', link: '/automation/journeys' },
            { text: 'AI drafts', link: '/automation/ai-drafts' },
          ],
        },
        {
          text: 'Commerce',
          items: [
            { text: 'Store orders and revenue', link: '/commerce/events-attribution' },
            { text: 'Sponsors and earnings', link: '/commerce/sponsors-earnings' },
          ],
        },
        {
          text: 'Reputation',
          items: [
            { text: 'Reviews and alerts', link: '/reputation/monitoring' },
          ],
        },
        {
          text: 'Developers',
          items: [
            { text: 'API', link: '/developers/api' },
            { text: 'Webhooks', link: '/developers/webhooks' },
          ],
        },
        {
          text: 'Operate',
          items: [
            { text: 'Security and compliance', link: '/operate/security-compliance' },
            { text: 'Self-hosting and CLI', link: '/operate/self-hosting-cli' },
          ],
        },
      ],
    },
  },

  themeConfig: {
    darkMode: 'auto',
    footer: {
      message: 'Creator-first communications infrastructure, released under the MIT License.',
      copyright: 'Copyright 2026-present CommsHQ',
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/hqorgs/commshq' }],
  },

  sitemap: { enabled: true, baseUrl: 'https://commshq.org/docs' },
  robots: { enabled: true },
}

export default config
