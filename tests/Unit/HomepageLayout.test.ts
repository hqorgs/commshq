import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { HOME_CSS, HOME_TAB_IDS } from '../../resources/data/home-css'
import {
  composerLines,
  deliveryRows,
  explorerTabs,
  faqs,
  heroBlocks,
  phoneText,
  pillars,
  SAMPLE,
  sampleEmbed,
  timingClasses,
  visibleText,
} from '../../resources/data/home'
import { embedCode } from '../../resources/data/form-settings'

const read = (file: string): string => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8')
const home = read('resources/views/index.stx')
const template = home.replace(/<script server>[\s\S]*?<\/script>/, '')
const DASHES = /[\u2013\u2014]/

describe('the homepage cinema bento', () => {
  test('keeps the headline the deploy smoke test and Lighthouse audit wait for', () => {
    expect(home).toContain('<h1 id="hero-heading" class="home-title">Grow an audience worth knowing.</h1>')
    expect(read('scripts/smoke-deployment.ts')).toContain('Grow an audience worth knowing.')
  })

  test('has a :checked rule for every explorer tab, and a tab for every rule', () => {
    expect(explorerTabs.map(tab => tab.id)).toEqual([...HOME_TAB_IDS])
    for (const id of HOME_TAB_IDS)
      expect(HOME_CSS).toContain(`#it-${id}:checked ~ .tabs-ui .tab-panel[data-tab="${id}"]`)
  })

  test('times the story with classes, never a style attribute', () => {
    expect(template).not.toMatch(/\sstyle=/)
    expect(timingClasses.length).toBeGreaterThan(10)
    for (const name of timingClasses)
      expect(HOME_CSS).toContain(`.${name} {`)
  })

  test('ships one script, the structured data, with an FAQ entry per question', () => {
    const scripts = template.match(/<script\b[^>]*>/g) ?? []
    expect(scripts).toEqual(['<script type="application/ld+json">'])
    expect(home).toContain('\'@type\': \'FAQPage\'')
    expect(template).toContain('@foreach(faqs as item)')
    expect(faqs.length).toBeGreaterThanOrEqual(4)
  })

  test('routes internal links through StxLink', () => {
    const anchors = [...template.matchAll(/<a\s[^>]*href="([^"]+)"/g)].map(match => match[1])
    expect(anchors.filter(href => href.startsWith('/'))).toEqual([])
    for (const item of [...explorerTabs, ...pillars])
      expect(item.href.startsWith('/')).toBe(true)
  })

  test('tells a sample story that adds up', () => {
    expect(SAMPLE.delivered + SAMPLE.deferred + SAMPLE.bounced).toBe(SAMPLE.canEmail)
    expect(heroBlocks.skipped.message).toContain(String(SAMPLE.audience - SAMPLE.canEmail))
    expect(deliveryRows.map(row => row.label)).toEqual(['Delivered', 'Deferred', 'Bounced'])
    expect(template).toContain('sample data')
    expect(template).toContain('Sample data')
  })

  test('shows the form code the Forms page hands out, spaces intact', () => {
    expect(sampleEmbed).toBe(embedCode({ origin: 'https://commshq.org', submitPath: '/forms/your-form-id/submit', name: 'Field Notes', document: { fields: ['email', 'firstName'], smsOptIn: true } }))
    const forms = explorerTabs.find(tab => tab.id === 'forms')!
    expect(forms.lines.map(line => line.text).join('\n')).toBe(sampleEmbed)
    // The build drops whitespace-only text between tags, so spaces travel as entities.
    expect(forms.lines[0]!.html).toContain('&#32;<span class="tok-attr">action</span>')
  })

  test('fits the phone and the composer lines on their panes', () => {
    for (const line of phoneText)
      expect(line.text.length).toBeLessThanOrEqual(24)
    for (const line of composerLines)
      expect(visibleText(line.html).length).toBeLessThanOrEqual(36)
  })

  test('writes no em or en dashes', () => {
    const copy = [home, JSON.stringify({ explorerTabs, pillars, faqs, heroBlocks })]
    for (const text of copy)
      expect(text).not.toMatch(DASHES)
  })
})
