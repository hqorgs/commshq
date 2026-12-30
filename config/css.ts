import type { CrosswindConfig, Theme } from '@cwcss/crosswind'
import { HOME_CSS } from '../resources/data/home-css'
import { INTERACTION_CSS, INTERACTION_SHORTCUTS } from '../resources/data/interaction-css'

/*
 * The editorial palette, and the document defaults that go with it.
 *
 * This was three byte-identical <style> blocks -- resources/views/index.stx,
 * layouts/auth.stx and layouts/marketing.stx -- which is stx-standards rule 3
 * (never write vanilla CSS). The concrete harm was rule 11.1's second
 * mechanism: all three sat inside <head>, and the SPA router never removes the
 * entry page's server-rendered styles, so entering on one marketing page and
 * navigating to another left two :root blocks live at once.
 *
 * It belongs HERE specifically because the `colors` block below already maps
 * ninety-odd component roles onto these seven variables -- `bg-panel` is
 * var(--panel), `text-fg` is var(--ink), `text-accent` is var(--coral). Every
 * one of those utilities resolved to nothing on any page that did not carry one
 * of the three blocks, which is exactly the lie rule 11.2 is about.
 *
 * Two differences were unioned rather than preserved, because the blocks
 * disagreed and a single copy has to pick: `scroll-behavior: smooth` was on
 * index and marketing but not auth, and the serif stack covered h1-h3 on those
 * two but only h1 on auth. Both now apply everywhere. The auth layout has no
 * h2 or h3, so the second is invisible there.
 *
 * A preflight lands in @layer cw-base and therefore LOSES to an unlayered
 * utility of equal specificity. Tokens, element selectors and keyframes are
 * unaffected -- nothing competes with them -- which is why `.field` is a
 * shortcut below rather than another line in here.
 */
/*
 * ## public/component-tokens.css is gone, and it had been winning
 *
 * That file declared these same seven names, plus --comms-success and
 * --comms-danger, under `:where(:root)` and `:where(:root.dark)`. Its own
 * header said why: "Zero specificity lets marketing/auth's existing :root
 * palettes win regardless of stylesheet order." The note below said the other
 * half: component-tokens "supplies dashboard defaults where no palette is
 * declared."
 *
 * Neither was true. :where() removes specificity, and specificity was not what
 * decided it: these rules are a preflight and land in @layer tc-base, while a
 * linked stylesheet is UNLAYERED, and an unlayered rule beats a layered one at
 * any specificity INCLUDING zero. So the file won everywhere, on marketing and
 * auth too, and this palette -- the one the ninety-odd `colors` roles below are
 * written against -- reached no page at all.
 *
 * Measured on the built site before removing it, light and dark:
 *
 *            config (here)   component-tokens   computed
 *   --paper    #f7f1ea          #f6f3ee          #f6f3ee
 *   --panel    #fffaf5          #ffffff          #ffffff
 *   --paper    #191715          #111210          #111210   (dark)
 *   --panel    #24211e          #1b1c1a          #1b1c1a   (dark)
 *
 * Visible as panels painting pure white instead of warm off-white, and the
 * whole app reading cooler and flatter than the editorial palette intends.
 *
 * Resolved in favour of this file, which is also stx-standards §11.2: one
 * declaration site. The two tokens that were only ever in component-tokens.css
 * are folded in below at the values it used, so the success and danger roles
 * are unchanged.
 */
// `--coral` is the accent slot's historical name: it carries the app icon's teal
// now (resources/native/brand.ts), 5.7:1 on the light paper and 9.9:1 on the
// dark one. Renaming it would touch four hundred class strings for no change
// on screen.
const LIGHT = `--paper:#f7f1ea;--ink:#201d1a;--muted:#6f665e;--coral:#0b6b63;`
  + `--coral-ink:#ffffff;--line:#d9cec3;--panel:#fffaf5;color-scheme:light;`
  + `--comms-success:#466833;--comms-danger:#8f3025;`
const DARK = `--paper:#191715;--ink:#f8f0e8;--muted:#b9aca1;--coral:#5fd3c5;`
  + `--coral-ink:#191715;--line:#403a35;--panel:#24211e;color-scheme:dark;`
  + `--comms-success:#acd294;--comms-danger:#ffab9a;`

/*
 * ## Why these stacks survive, which is not the reason this comment used to give
 *
 * It said the single quotes were load-bearing -- that a double-quoted family
 * name made the engine replace the stack with its own default and swallow the
 * rules after it. Both halves are wrong, and the measurement that disproves
 * them is three lines against the installed @stacksjs/ts-css:
 *
 *   body { font-family: ui-sans-serif, -apple-system, 'Segoe UI', sans-serif; }
 *     -> font-family: ui-sans-serif, system-ui, sans-serif
 *   body { font-family: ui-sans-serif, -apple-system, "Segoe UI", sans-serif; }
 *     -> the same substitution
 *   body{font-family:ui-sans-serif, -apple-system, 'Segoe UI', sans-serif}
 *     -> unchanged
 *
 * The trigger is the SPACED rule form -- `sel { prop: value; }` -- with a stack
 * that begins with `ui-sans-serif`. Quoting is irrelevant, and nothing is
 * swallowed: a rule written after the substituted one survives intact.
 *
 * What protects this file is that every PREFLIGHT_RULES entry below is written
 * TIGHT, `body{margin:0;...}`, which the engine passes through as text. The
 * quoting is a style choice and the two forms mean the same thing in CSS, so
 * keeping single quotes costs nothing -- but it is not what makes this work,
 * and writing one of these rules spaced would silently repaint the body.
 *
 * A stack that does not start with `ui-sans-serif` is never touched, which is
 * why SERIF below would be safe either way. Anything behind `var()` or
 * declared as a custom property is never touched either, and that is the only
 * form that does not depend on remembering any of this -- see bughq's
 * `--sans-system`.
 */
const SANS = 'ui-sans-serif, -apple-system, BlinkMacSystemFont, \'Segoe UI\', sans-serif'
const SERIF = '\'Iowan Old Style\', \'Palatino Linotype\', Palatino, Georgia, serif'

/*
 * One entry per rule, kept for readability rather than necessity.
 *
 * An earlier version of this comment said the split was load-bearing, on the
 * strength of a measurement taken against @cwcss/crosswind -- which this file
 * imports its TYPES from and which does not render the app. stx loads
 * @stacksjs/ts-css on every path, and that engine keeps every rule in a
 * multi-rule getCSS().
 *
 * The corruption that prompted the split was real, and the cause was the
 * QUOTING below rather than the structure. See the note on SANS and SERIF.
 */
const PREFLIGHT_RULES: string[] = [
  `:root{${LIGHT}}`,
  `:root.dark{${DARK}}`,
  `html{background:var(--paper);scroll-behavior:smooth}`,
  `body{margin:0;background:var(--paper);color:var(--ink);font-family:${SANS}}`,
  `h1,h2,h3{font-family:${SERIF}}`,
  // The theme picker's chosen card (#54): the card the cookie names, ringed in the accent.
  `.theme-card.is-on{border-color:var(--coral);box-shadow:0 0 0 1px var(--coral)}`,
  // Focus rings. The interaction baseline reads --focus-ring, then --accent,
  // which this app never declares, so a filled button fell back to its own
  // ink: a white ring on the light paper, 1.1:1. The ring is the teal accent,
  // and anything inside a teal panel takes the panel's ink instead, since a
  // teal ring on teal is 1:1. The panel itself keeps the page's ring.
  `:root{--focus-ring:var(--coral)}`,
  `:where(.bg-coral,.bg-accent) *{--focus-ring:var(--coral-ink)}`,
  // Keep copy at full contrast even when scrolling stops mid-animation.
  `@keyframes reveal{from{transform:translateY(18px)}to{transform:translateY(0)}}`,
  `@media (prefers-reduced-motion: reduce){html{scroll-behavior:auto}}`,

  /*
   * MarketingNavigation's three structural selectors. None can be a utility on
   * the element it styles: the chevron is rotated by an ancestor's [open]
   * state, and the scroll lock is on <body> while the trigger is in the
   * component.
   *
   * The marker reset also looked like it could be an arbitrary-variant
   * utility, [&::-webkit-details-marker]:hidden, and once could not: the
   * extractor rejected any class whose variant is an arbitrary selector, so
   * the class never reached the generator and emitted nothing at all.
   * [&>p]:underline was dropped the same way.
   *
   * **That is fixed** (stacksjs/ts-css#37, in 0.3.16, which this app now
   * resolves). No engine move is needed or pending: @cwcss/crosswind supplies
   * this project's config TYPES and nothing else, and stx loads
   * @stacksjs/ts-css on every path -- see the note in
   * tests/Unit/MobileLayout.test.ts. Measured through that same loader and
   * merge on 0.3.16, with this config:
   *
   *   [&::-webkit-details-marker]:hidden
   *     -> .…::-webkit-details-marker { display: none }
   *   [&>p]:underline  -> .…>p { text-decoration-line: underline }
   *
   * So the marker reset COULD be a utility now. It stays a preflight for the
   * reason the first paragraph gives, which never depended on the defect: it
   * is one of three rules that belong together, and the other two cannot be
   * utilities at all.
   */
  `.feature-summary::-webkit-details-marker{display:none}`,
  `.feature-menu[open] > .feature-summary .feature-chevron{transform:rotate(180deg)}`,
  `@media (max-width: 767px){body:has(.mobile-menu[open]){overflow:hidden}}`,
]

/**
 * Component roles use the editorial palette above, on every page. They used to
 * be documented as using it "on marketing/auth pages", with
 * component-tokens.css supplying "dashboard defaults where no palette is
 * declared" -- see the note on LIGHT for why that split never happened.
 * Use theme entries rather than layered preflight overrides of library tokens.
 */
// Shared error layout, scoped to its body class. HTTP fallback HTML is standalone.
const ERROR_PAGE_CSS = `
/* Standalone error shell, shared by STX pages and the HTTP error fallback. */
.hq-error-page { box-sizing: border-box; min-height: 100dvh; margin: 0; padding: 32px 24px; background: #fafbfc; color: #17202e; font: 16px/1.6 ui-sans-serif, system-ui, sans-serif; }
.hq-error-page * { box-sizing: border-box; }
.hq-error-page .error-shell { max-width: 1040px; margin: 0 auto; }
.hq-error-page .error-brand { display: inline-flex; gap: 12px; align-items: center; color: inherit; font-size: 20px; font-weight: 700; text-decoration: none; }
.hq-error-page .error-brand img { width: 36px; height: 36px; }
.hq-error-page main { padding: clamp(56px, 12vh, 132px) 0 64px; max-width: 650px; }
.hq-error-page .error-code { display: inline-block; margin: 0 0 24px; padding: 4px 12px; border: 1px solid #ccd3de; border-radius: 8px; font: 600 14px/1.6 ui-monospace, monospace; }
.hq-error-page h1 { margin: 0 0 20px; font: 650 clamp(32px, 6vw, 54px)/1.1 ui-sans-serif, system-ui, sans-serif; letter-spacing: -0.035em; text-wrap: balance; }
.hq-error-page .error-message { max-width: 52ch; margin: 0 0 32px; color: #526074; }
.hq-error-page .error-actions { display: flex; flex-wrap: wrap; gap: 12px; }
.hq-error-page .error-actions a { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 10px 18px; border: 1px solid #ccd3de; border-radius: 9px; color: inherit; font-size: 14px; font-weight: 600; text-decoration: none; }
.hq-error-page .error-actions .error-primary { border-color: #0b6b63; background: #0b6b63; color: #fff; }
.hq-error-page a:hover { text-decoration: underline; text-underline-offset: 4px; }
.hq-error-page a:focus-visible { outline: 3px solid #0b6b63; outline-offset: 4px; }
.hq-error-page footer { padding-top: 24px; border-top: 1px solid #dce1e8; color: #526074; font-size: 14px; }
.hq-error-page footer a { color: inherit; text-underline-offset: 4px; }
@media (prefers-color-scheme: dark) {
  .hq-error-page { background: #10141c; color: #f1f5f9; }
  .hq-error-page .error-message, .hq-error-page footer { color: #aebbd0; }
  .hq-error-page .error-code, .hq-error-page .error-actions a, .hq-error-page footer { border-color: #394455; }
  .hq-error-page a:focus-visible { outline-color: #cbd5e1; }
}

:root:is([data-theme="dark"], [data-color-mode="dark"], .dark) .hq-error-page { background: #10141c; color: #f1f5f9; }
:root:is([data-theme="dark"], [data-color-mode="dark"], .dark) .hq-error-page :is(.error-message, footer) { color: #aebbd0; }
:root:is([data-theme="dark"], [data-color-mode="dark"], .dark) .hq-error-page :is(.error-code, .error-actions a, footer) { border-color: #394455; }
:root:is([data-theme="light"], [data-color-mode="light"]) .hq-error-page { background: #fafbfc; color: #17202e; }
:root:is([data-theme="light"], [data-color-mode="light"]) .hq-error-page :is(.error-message, footer) { color: #526074; }
:root:is([data-theme="light"], [data-color-mode="light"]) .hq-error-page :is(.error-code, .error-actions a, footer) { border-color: #ccd3de; }
`

const DESKTOP_VIEWS_CSS = `
:root:has(meta[name="stx-layout-group"][content="desktop-settings"]) {
&, body {
        margin: 0;
        padding: 0;
        height: 100%;
        overflow: hidden;
        background: transparent;
        -webkit-font-smoothing: antialiased;
      }
      .hq-account-btn {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        padding: 7px 8px;
        border: 0;
        border-radius: 10px;
        background: transparent;
        color: var(--stx-mac-ink);
        font: inherit;
        text-align: left;
        cursor: default;
      }
      .hq-account-btn:hover { background: var(--stx-mac-hover); }
      .hq-account-avatar {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        border-radius: 9999px;
        background: linear-gradient(145deg, #0ea5e9, #0284c7);
        color: #ffffff;
        font-size: 16px;
        flex: none;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);
      }
      .hq-account-meta { min-width: 0; flex: 1; }
      .hq-account-name {
        font-size: 13px;
        font-weight: 600;
        line-height: 1.25;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .hq-account-sub {
        font-size: 11px;
        color: var(--stx-mac-ink-secondary);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .hq-mac-kbd {
        display: inline-flex;
        align-items: center;
        padding: 2px 7px;
        border-radius: 5px;
        background: var(--stx-mac-well);
        color: var(--stx-mac-ink);
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 11px;
        font-weight: 500;
      }
      .hq-mac-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 2px 8px;
        border-radius: 9999px;
        font-size: 11px;
        font-weight: 500;
      }
      .hq-mac-badge-ok { background: color-mix(in srgb, #34c759 18%, transparent); color: #1b8a3a; }
      .dark .hq-mac-badge-ok { color: #4cd964; }
      .hq-mac-badge-muted { background: var(--stx-mac-well); color: var(--stx-mac-ink-secondary); }
      .hq-mac-value { color: var(--stx-mac-ink-secondary); font-size: 12.5px; }
      .hq-mac-mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11.5px; color: var(--stx-mac-ink-secondary); }
      .hq-mac-field-wrap { width: 240px; }
      .hq-mac-banner { margin-bottom: 12px; padding: 8px 12px; border-radius: 8px; font-size: 12px; }
      .hq-mac-banner-ok { background: color-mix(in srgb, #34c759 16%, transparent); color: #166534; }
      .dark .hq-mac-banner-ok { color: #86efac; }
      .hq-mac-banner-err { background: color-mix(in srgb, #ff3b30 15%, transparent); color: #b91c1c; }
      .dark .hq-mac-banner-err { color: #fca5a5; }

}
:root:has(meta[name="stx-layout-group"][content="desktop-index"]) {
[data-hq-theme] {
        color-scheme: light;
        --bg: #f7fafa;
        --sidebar: rgba(238, 245, 245, 0.72);
        --surface: #ffffff;
        --surface-2: #f0f6f6;
        --line: rgba(15, 23, 42, 0.09);
        --line-strong: rgba(15, 23, 42, 0.2);
        --fg: #0f172a;
        --fg-2: #475569;
        --fg-3: #64748b;
        --accent: #0d9488;
        --accent-soft: rgba(13, 148, 136, 0.11);
        --accent-fg: #0f766e;
        --ok: #059669;
        --ok-soft: rgba(5, 150, 105, 0.12);
        --warn: #d97706;
        --warn-soft: rgba(217, 119, 6, 0.12);
        --danger: #e11d48;
        --danger-soft: rgba(225, 29, 72, 0.12);
        --stx-mac-card: var(--surface);
        --stx-mac-ink: var(--fg);
        --stx-mac-ink-secondary: var(--fg-2);
        --stx-mac-accent: var(--accent);
        --stx-mac-separator: var(--line);
      }
      [data-hq-theme].dark {
        color-scheme: dark;
        --bg: #0c1213;
        --sidebar: rgba(16, 24, 26, 0.72);
        --surface: #152022;
        --surface-2: #1c2a2d;
        --line: rgba(255, 255, 255, 0.08);
        --line-strong: rgba(255, 255, 255, 0.18);
        --fg: #f0fdfa;
        --fg-2: #99b2b5;
        --fg-3: #668085;
        --accent: #14b8a6;
        --accent-soft: rgba(20, 184, 166, 0.16);
        --accent-fg: #2dd4bf;
        --ok: #34d399;
        --ok-soft: rgba(52, 211, 153, 0.14);
        --warn: #fbbf24;
        --warn-soft: rgba(251, 191, 36, 0.14);
        --danger: #fb7185;
        --danger-soft: rgba(251, 113, 133, 0.15);
      }
      &, body { background: #f7fafa; margin: 0; padding: 0; }
      @media (prefers-color-scheme: dark) { &, body { background: #0c1213; } }
      body {
        font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter', system-ui, sans-serif;
        overflow: hidden;
        height: 100vh;
      }
      .mono-num {
        font-family: 'SF Mono', 'JetBrains Mono', ui-monospace, Menlo, monospace;
        font-variant-numeric: tabular-nums;
      }
      .hq-shell { background: var(--bg); color: var(--fg); }
      .hq-sidebar { background: var(--sidebar); border-right: 1px solid var(--line); }
      .hq-surface { background: var(--surface); border: 1px solid var(--line); }
      .hq-surface-2 { background: var(--surface-2); }
      .hq-line { border-color: var(--line); }
      .hq-fg-2 { color: var(--fg-2); }
      .hq-fg-3 { color: var(--fg-3); }
      .hq-accent-btn { background: var(--accent); color: #ffffff; }
      .hq-accent-btn:hover:not(:disabled) { filter: brightness(1.07); }
      .hq-ghost-btn { border: 1px solid var(--line); background: var(--surface); color: var(--fg); }
      .hq-ghost-btn:hover { border-color: var(--line-strong); background: var(--surface-2); }
      .hq-titlebar {
        height: max(44px, calc(var(--craft-window-controls-inset-y, 0px) * 2 + var(--craft-window-controls-height, 0px)));
        padding: 0 14px 0 calc(var(--craft-window-controls-inset-x, 0px) + var(--craft-window-controls-width, 0px) + 14px);
        border-bottom: 1px solid var(--line);
        background: var(--sidebar);
        user-select: none;
        -webkit-user-select: none;
      }
      .hq-nav-item { color: var(--fg-2); border-radius: 8px; }
      .hq-nav-item:hover { background: var(--surface-2); color: var(--fg); }
      .hq-nav-active { background: var(--accent-soft); color: var(--accent-fg); font-weight: 600; }
      .chq-pill-ok { background: var(--ok-soft); color: var(--ok); }
      .chq-pill-warn { background: var(--warn-soft); color: var(--warn); }
      .chq-pill-danger { background: var(--danger-soft); color: var(--danger); }
      .chq-pill-muted { background: var(--surface-2); color: var(--fg-3); }
      .hq-input { background: var(--surface); border: 1px solid var(--line); color: var(--fg); }
      .hq-input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }

}
`

export default {
  // INTERACTION_CSS: hover, press and focus easing for every link and control,
  // at zero specificity, so anything that names its own transition wins.
  preflights: [...PREFLIGHT_RULES, INTERACTION_CSS, ERROR_PAGE_CSS, DESKTOP_VIEWS_CSS, HOME_CSS].map(css => ({ getCSS: () => css })),
  shortcuts: {
    // link-underline, link-quiet, link-fade: see resources/data/interaction-css.ts.
    ...INTERACTION_SHORTCUTS,
    // Button flavours for the utility-styled views: solid (coral or paper)
    // deepens and glows, outline fills and casts a shadow, both lift a pixel
    // and press only with motion allowed and never while disabled.
    'cta-solid': 'not-disabled:hover:[filter:brightness(0.92)] '
      + 'not-disabled:hover:shadow-[0_8px_22px_-10px_rgba(0,0,0,0.45)] '
      + 'motion-safe:not-disabled:hover:[translate:0_-1px] motion-safe:not-disabled:active:[translate:0_0] motion-safe:not-disabled:active:[scale:0.985]',
    'cta-outline': 'not-disabled:hover:bg-[color-mix(in_srgb,var(--ink)_5%,transparent)] '
      + 'not-disabled:hover:border-[color-mix(in_srgb,var(--ink)_35%,transparent)] '
      + 'not-disabled:hover:shadow-[0_6px_18px_-12px_rgba(0,0,0,0.45)] '
      + 'motion-safe:not-disabled:hover:[translate:0_-1px] motion-safe:not-disabled:active:[translate:0_0] motion-safe:not-disabled:active:[scale:0.985]',
    'card-hover': 'hover:bg-[color-mix(in_srgb,var(--ink)_3%,transparent)]',
    /*
     * Seven hand-written utility shims, lifted out of the same three <style>
     * blocks. Each expands to the native utility this config's own colour
     * roles already provide, with byte-identical output -- verified by
     * generating both -- so roughly 390 call sites keep working while the
     * vanilla CSS goes away.
     *
     * They are deliberately transitional. The markup should read `bg-panel`
     * and `text-fg`, and these should then be deleted; doing that rename in
     * the same change as the de-vanilling would have put a 390-token
     * search-and-replace in a commit that also moves the tokens. Note
     * `.text-balance` is NOT here: `text-wrap: balance` is a built-in
     * utility, so that shim was dead weight shadowing a real class.
     */
    'paper': 'bg-page',
    'panel': 'bg-panel',
    'ink': 'text-fg',
    'muted': 'text-fg-muted',
    'coral': 'text-accent',
    'bg-coral': 'bg-accent',
    'border-tone': 'border-line',

    // The logo on the signed-out pages: a teal tile carrying the initial, above
    // the wordmark.
    'auth-mark': 'flex items-center justify-center w-11 h-11 rounded-[13px] bg-accent text-[var(--coral-ink)] text-[24px] font-bold leading-none select-none',

    // index.stx's two editorial treatments. `reveal`'s reduced-motion guard is
    // `motion-reduce:animate-none` and not `motion-reduce:[animation:none]`,
    // which is a choice now rather than a constraint: the engine used to drop
    // a variant on an arbitrary property entirely, and 0.3.16 fixes that
    // (stacksjs/ts-css#37 after #36). Measured through this app's own loader:
    // the arbitrary spelling emits the right @media block today. `animate-none`
    // stays because it is the idiomatic one, not because it is the only one.
    'editorial-grid': '[background-image:linear-gradient(to_right,color-mix(in_srgb,var(--line)_45%,transparent)_1px,transparent_1px)] '
      + '[background-size:min(8vw,6rem)_100%]',
    'reveal': '[animation:reveal_700ms_both] [animation-timeline:view()] '
      + '[animation-range:entry_8%_cover_28%] motion-reduce:animate-none',

    /*
     * auth.stx's text input. A shortcut rather than a preflight line because
     * `.field:focus` in @layer cw-base loses to an unlayered `.field`, which is
     * a mistake bughq already made and recorded.
     *
     * The font shorthand is decomposed rather than carried as
     * `[font:400_16px/1.4_...]`. That spelling WORKS on the engine that renders
     * this app -- ts-css fixed arbitrary properties named after a utility
     * family in 0.3.14, and 0.3.15 is installed -- so this is a readability
     * choice, not a workaround; an earlier note here claimed otherwise after
     * measuring @cwcss/crosswind, which only supplies this file's types. The
     * decomposed form emits the same four declarations, and the focus ring is
     * four utilities for the same reason.
     */
    'field': 'w-full box-border py-[0.65rem] px-[0.8rem] border border-solid border-line '
      + 'rounded-control bg-page text-fg font-normal text-[16px]/[1.4] '
      + '[font-family:ui-sans-serif,-apple-system,sans-serif] '
      + 'focus:outline-2 focus:outline-solid focus:outline-accent focus:outline-offset-1',

    /*
     * A `.field` that is a <select>. The browser's own arrow sat against the
     * right edge with the input's 0.8rem padding, so it is turned off and a
     * chevron is drawn instead: two gradient triangles in currentColor, so it
     * follows the text in light and dark, sitting 1rem in from the edge. The
     * right padding leaves room for it so a long label never runs under it.
     *
     * Not ts-css's `form-select`: it draws its arrow as a data-URI SVG with a
     * fixed grey, which cannot follow the text colour (stacksjs/ts-css#45).
     * And `[background-size:...]` rather than `bg-[size:...]`, which ts-css
     * emits as an invalid background-color.
     */
    'field-select': 'appearance-none [-webkit-appearance:none] cursor-pointer pr-[2.75rem] bg-no-repeat '
      + '[background-image:linear-gradient(45deg,transparent_50%,currentColor_50%),linear-gradient(135deg,currentColor_50%,transparent_50%)] '
      + '[background-position:calc(100%-1.3rem)_55%,calc(100%-1rem)_55%] '
      + '[background-size:0.3rem_0.3rem,0.3rem_0.3rem]',

    // Preserve the existing consent pill while Badge owns its markup. Explicit
    // precedence is required: class attribute order does not decide CSS order.
    'audience-consent-badge': 'sm:!inline !px-2.5 !py-1 !font-bold !text-[#466833] !bg-[#edf5e8] '
      + 'dark:!text-[#acd294] dark:!bg-[#75a65a]/15',
    // `workspace-record-badge` and `workspace-check-badge` stood here, worn only
    // by `WorkspaceSurface`, the component that rendered mock figures for the
    // pages that had no endpoint yet. The last of those pages reads the API
    // now, the component is gone, and so are the shortcuts nothing wears.
  },
  theme: {
    extend: {
      borderRadius: {
        control: '10px',
        panel: '12px',
        pill: '999px',
      },
      colors: {
        'panel': 'var(--panel)',
        'line': 'var(--line)',
        'accent': 'var(--coral)',
        'accent-ink': 'var(--coral-ink)',
        'accent-soft': 'color-mix(in srgb, var(--coral) 8%, var(--panel))',
        'surface': 'var(--panel)',
        'surface-sunken': 'var(--paper)',
        'surface-raised': 'color-mix(in srgb, var(--coral) 8%, var(--panel))',
        'surface-hover': 'color-mix(in srgb, var(--ink) 6%, var(--panel))',
        'surface-raised-hover': 'color-mix(in srgb, var(--coral) 14%, var(--panel))',
        'surface-sunken-hover': 'color-mix(in srgb, var(--ink) 6%, var(--paper))',
        'page': 'var(--paper)',
        'content': 'var(--panel)',
        'field': 'var(--panel)',
        'field-hover': 'color-mix(in srgb, var(--ink) 6%, var(--panel))',
        'fg': 'var(--ink)',
        'fg-strong': 'var(--ink)',
        /*
         * The library asks for four steps of quiet text - fg, fg-muted,
         * fg-soft, fg-subtle - and this palette has TWO: --ink and --muted. So the
         * three quiet roles all take the same value, and that is a statement
         * rather than an oversight.
         *
         * The other four HQ apps have a third text step and point fg-soft at
         * it, because <Breadcrumb> paints separators with fg-soft and links
         * with fg-muted, and equal values make a divider as loud as the labels
         * it divides. There is nothing to point at here. Inventing a third
         * grey with color-mix would be a design decision, not a mapping, so it
         * stays a deliberate collapse until this palette grows one.
         */
        'fg-muted': 'var(--muted)',
        'fg-soft': 'var(--muted)',
        'fg-subtle': 'var(--muted)',
        'line-strong': 'color-mix(in srgb, var(--muted) 55%, var(--line))',
        'line-hover': 'color-mix(in srgb, var(--muted) 70%, var(--line))',
        'link': 'var(--coral)',
        'link-hover': 'color-mix(in srgb, var(--coral) 85%, var(--ink))',
        'accent-solid': 'var(--coral)',
        'accent-solid-hover': 'color-mix(in srgb, var(--coral) 92%, var(--ink))',
        'accent-soft-ink': 'color-mix(in srgb, var(--coral) 85%, var(--ink))',
        'success': 'var(--comms-success)',
        'success-solid': 'var(--comms-success)',
        'success-solid-hover': 'color-mix(in srgb, var(--comms-success) 92%, var(--ink))',
        'success-ink': 'var(--coral-ink)',
        'success-soft': 'color-mix(in srgb, var(--comms-success) 8%, var(--panel))',
        'success-soft-ink': 'color-mix(in srgb, var(--comms-success) 85%, var(--ink))',
        'danger': 'var(--comms-danger)',
        'danger-solid': 'var(--comms-danger)',
        'danger-solid-hover': 'color-mix(in srgb, var(--comms-danger) 92%, var(--ink))',
        'danger-ink': 'var(--coral-ink)',
        'danger-soft': 'color-mix(in srgb, var(--comms-danger) 8%, var(--panel))',
        'danger-soft-ink': 'color-mix(in srgb, var(--comms-danger) 85%, var(--ink))',
        'warning': 'var(--muted)',
        'warning-solid': 'var(--muted)',
        'warning-solid-hover': 'color-mix(in srgb, var(--muted) 92%, var(--ink))',
        'warning-ink': 'var(--coral-ink)',
        'warning-soft': 'color-mix(in srgb, var(--muted) 8%, var(--panel))',
        'warning-soft-ink': 'color-mix(in srgb, var(--muted) 85%, var(--ink))',
        'info': 'var(--muted)',
        'info-solid': 'var(--muted)',
        'info-solid-hover': 'color-mix(in srgb, var(--muted) 92%, var(--ink))',
        'info-ink': 'var(--coral-ink)',
        'info-soft': 'color-mix(in srgb, var(--muted) 8%, var(--panel))',
        'info-soft-ink': 'color-mix(in srgb, var(--muted) 85%, var(--ink))',
        'secondary': 'var(--muted)',
        'secondary-solid': 'var(--muted)',
        'secondary-solid-hover': 'color-mix(in srgb, var(--muted) 92%, var(--ink))',
        'secondary-ink': 'var(--coral-ink)',
        'secondary-soft': 'color-mix(in srgb, var(--muted) 8%, var(--panel))',
        'secondary-soft-ink': 'color-mix(in srgb, var(--muted) 85%, var(--ink))',
        'danger-fg': 'var(--comms-danger)',
        'danger-fg-subtle': 'var(--comms-danger)',
        'danger-line': 'var(--comms-danger)',
        'danger-focus': 'var(--comms-danger)',
        'inverse': 'var(--ink)',
        'inverse-ink': 'var(--paper)',
      },
    },
  },
} satisfies Partial<Omit<CrosswindConfig, 'theme'>> & { theme?: Pick<Theme, 'extend'> }
