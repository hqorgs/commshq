import { defineValidator } from '@stacksjs/validation'

/**
 * The positive integer a path segment names, or null. `Number()` semantics, as
 * every route has always parsed ids: ' 7 ' and '7.0' are 7; '', '0', '-1',
 * '1.5' and 'abc' are not ids.
 */
export function toPositiveId(value: unknown): number | null {
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

/**
 * A record id from the path. Each action names its own record in the message,
 * `{ validator: 'PositiveId', message: 'Store id must be a positive integer' }`.
 */
export default defineValidator<number | null>({
  name: 'PositiveId',
  message: 'id must be a positive integer',
  runWhenEmpty: true,
  transform: value => toPositiveId(value),
  validate: id => id !== null || 'id must be a positive integer',
})
