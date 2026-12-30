import { describe, expect, it } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import docs from '../../config/docs'
import saas from '../../config/saas'

const root = join(import.meta.dir, '../..')
const read = (file: string): string => readFileSync(join(root, file), 'utf8')
const component = (name: string): string => read(`resources/components/CommsHQ/${name}.stx`)

/** What the app cannot do, in the words the site once sold it with. Take one out when it is built. */
const NOT_BUILT = [
  /podcast/i,
  /\bRSS\b/,
  /custom[- ]domain/i,
  /gated/i,
  /payouts?\b/i,
  /commissions?\b/i,
  /referral/i,
  /cohort/i,
  /lifetime value/i,
  /experiments?\b/i,
  /personali[sz]/i,
  /branches|branching/i,
  /dead.letter/i,
  /social (?:handles|mentions)/i,
  /block editor|reusable (?:message )?blocks/i,
  /merge records/i,
]

/** Without the parts that say plainly that something is missing, and without comments. */
function claims(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\{\{--[\s\S]*?--\}\}/g, '')
    .replace(/notYet: \[[^\n]*\]/g, '')
}

const PAGES = ['index', 'features', 'solutions', 'security', 'pricing', 'email', 'sms', 'automation', 'publishing', 'commerce', 'integrations', 'audience', 'forms', 'analytics', 'monetization', 'ai', 'deliverability']

describe('what the public site says CommsHQ does', () => {
  it('sells nothing that is not built', () => {
    const sources = {
      FeatureStory: component('FeatureStory'),
      MarketingNavigation: component('MarketingNavigation'),
      // The homepage's copy is data, not markup.
      home: read('resources/data/home.ts'),
      plans: saas.plans.map(plan => plan.description).join('\n'),
      ...Object.fromEntries(PAGES.map(page => [page, read(`resources/views/${page}.stx`)])),
    }
    for (const [name, source] of Object.entries(sources)) {
      for (const claim of NOT_BUILT)
        expect(claims(source).match(claim)?.[0], `${name} mentions something that is not built`).toBeUndefined()
    }
  })

  it('says our side of each comparison without them', () => {
    const ours = [...component('CompetitorComparison').matchAll(/commshq: '([^\n]*?)', rival/g)].map(match => match[1]!)
    expect(ours.length).toBeGreaterThan(50)
    for (const line of ours) {
      const missing = /not offered|no paid subscriptions|no branches/i.test(line)
      for (const claim of NOT_BUILT)
        expect(!missing && claim.test(line), `"${line}" claims something that is not built`).toBe(false)
    }
  })

  it('says on every feature page what is missing', () => {
    const story = component('FeatureStory')
    const pages = story.match(/^ {2}\w+: \{\n {4}eyebrow:/gm) ?? []
    expect(pages).toHaveLength(12)
    expect(story.match(/^ {4}notYet: \['/gm)).toHaveLength(12)
  })

  it('gives each page its own title and description when it is shared', () => {
    const layout = read('resources/views/layouts/marketing.stx')
    for (const name of ['og:title', 'twitter:title'])
      expect(layout).toMatch(new RegExp(`(?:property|name)="${name}" content="@yield\\('title'\\)"`))
    for (const name of ['og:description', 'twitter:description'])
      expect(layout).toMatch(new RegExp(`(?:property|name)="${name}" content="@yield\\('description'\\)"`))
    const descriptions = PAGES.filter(page => page !== 'index').map(page => read(`resources/views/${page}.stx`).match(/@section\('description', '([^']+)'\)/)?.[1])
    expect(descriptions).not.toContain(undefined)
    expect(new Set(descriptions).size).toBe(descriptions.length)
  })

  it('publishes no post that is about Stacks rather than CommsHQ', () => {
    for (const post of readdirSync(join(root, 'content/blog')).filter(name => name.endsWith('.md')))
      expect(read(`content/blog/${post}`)).toMatch(/^draft: true$|CommsHQ/m)
  })

  it('keeps text on coral readable in both themes', () => {
    for (const source of [component('FeatureStory'), component('CompetitorComparison'), ...PAGES.map(page => read(`resources/views/${page}.stx`))]) {
      for (const [, classes] of source.matchAll(/class="([^"]*\bbg-coral\b[^"]*)"/g)) {
        if (/\bh-/.test(classes!)) continue
        expect(classes).toContain('text-[var(--coral-ink)]')
      }
    }
  })
})

describe('the documentation', () => {
  const sidebar = (docs.markdown?.sidebar as Record<string, { items: { link: string }[] }[]>)['/']!.flatMap(group => group.items.map(item => item.link))

  it('has a page for every link in the menu, and a link for every page', () => {
    for (const link of sidebar)
      expect(existsSync(join(root, 'docs', `${link}.md`)), `${link} has no page`).toBe(true)
    const pages = (readdirSync(join(root, 'docs'), { recursive: true }) as string[])
      .filter(file => file.endsWith('.md') && file !== 'index.md')
      .map(file => `/${file.replace(/\.md$/, '')}`)
    expect(pages.toSorted()).toEqual(sidebar.toSorted())
  })

  it('links only to pages that exist', () => {
    for (const page of ['/index', ...sidebar]) {
      const links = [...read(`docs${page}.md`).matchAll(/(?:\]\(|href="|link: )(\/[a-z/-]+)/g)].map(match => match[1]!)
      for (const link of links)
        expect(existsSync(join(root, 'docs', `${link}.md`)), `${page} links to ${link}`).toBe(true)
    }
  })
})
