/**
 * Asking before unsaved work is thrown away.
 *
 * A page can be left two ways: by the browser, closing or reloading, and by
 * the site's own router, which swaps the page without the browser noticing.
 * Both are asked about, in the browser's own dialog, since the page being left
 * is not a place to put a question.
 *
 *     useEventListener('beforeunload', event => holdUnload(event, dirty()))
 *     useEventListener('stx:before-navigate', event => holdNavigation(event, dirty(), confirm))
 */
export const UNSAVED_QUESTION = 'What you wrote here has not been saved. Leave without saving it?'

/** The browser shows its own words; asking at all is up to the page. */
export function holdUnload(event: Pick<Event, 'preventDefault'>, dirty: boolean): void {
  if (dirty)
    event.preventDefault()
}

export function holdNavigation(event: Pick<Event, 'preventDefault'>, dirty: boolean, ask: (question: string) => boolean): void {
  if (dirty && !ask(UNSAVED_QUESTION))
    event.preventDefault()
}
