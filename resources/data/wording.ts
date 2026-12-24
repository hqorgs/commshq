/** Words the dashboard pages share. What only one page says stays with that page. */

/** `order_refunded` as `Order refunded`. */
export function titleCase(value: string): string {
  const spaced = value.replace(/[_-]+/g, ' ').trim()
  return spaced.charAt(0).toUpperCase() + spaced.slice(1)
}

/** What to tell someone when a list could not be read. `what` is the plural the page uses, such as "forms". */
export function listError(status: number, what: string): string {
  const title = what.charAt(0).toUpperCase() + what.slice(1)
  if (status === 401)
    return `Your session has ended. Sign in again to see your ${what}.`
  if (status === 403)
    return `This account is not an active member of a workspace, so it has no ${what} to show.`
  if (status === 429)
    return 'Too many requests just now. Wait a moment and try again.'
  if (status >= 500)
    return `${title} could not be loaded because the API is not answering.`
  return `${title} could not be loaded (${status}).`
}
