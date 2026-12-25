import { describe, expect, test } from 'bun:test'
import { defineValidator } from '@stacksjs/validation'
import { validateActionPayload } from '@stacksjs/router/action-validation'
import { checkInput } from '../../app/Support/actionInput'
import { pathId } from '../../app/Support/teamWriter'
import { toPositiveId } from '../../app/Validators/PositiveId'

// Through the router's own resolver, so these prove app/Validators is found by
// name, not only that the function inside it works.
async function check(validations: Record<string, unknown>, data: Record<string, unknown>) {
  return validateActionPayload(data, validations as never)
}

const SEGMENTS: unknown[] = ['1', '42', ' 7 ', '7.0', '0', '-1', '1.5', 'abc', '', '9007199254740993', null, undefined, 3]

describe('PositiveId', () => {
  test('turns a path segment into its number', async () => {
    const result = await check({ id: 'PositiveId' }, { id: ' 42 ' })
    expect(result.valid).toBe(true)
    expect(result.validated.id).toBe(42)
  })

  test('refuses what is not a positive integer, and an omitted id', async () => {
    for (const data of [{ id: '0' }, { id: '-3' }, { id: '1.5' }, { id: 'abc' }, { id: '' }, {}])
      expect((await check({ id: 'PositiveId' }, data)).errors.id).toEqual(['id must be a positive integer'])
  })

  test('an action names its own record in the message', async () => {
    const result = await check({ id: { validator: 'PositiveId', message: 'Store id must be a positive integer' } }, { id: 'x' })
    expect(result.errors.id).toEqual(['Store id must be a positive integer'])
  })

  test('agrees with the inline check every action used to carry', () => {
    for (const value of SEGMENTS) {
      const id = Number(value)
      const old = Number.isSafeInteger(id) && id >= 1 ? id : null
      expect(`${String(value)} ${toPositiveId(value)}`).toBe(`${String(value)} ${old}`)
    }
  })

  test('pathId reads a path segment through the same rule', () => {
    for (const value of SEGMENTS) {
      const request = { getParam: () => value } as never
      expect(pathId(request)).toBe(toPositiveId(value))
    }
  })
})

describe('checkInput', () => {
  test('hands back the number, not the string', async () => {
    expect(await checkInput({ id: '7' }, { id: 'PositiveId' })).toEqual({ ok: true, value: { id: 7 } })
  })

  test('a validator that throws propagates, so the route answers 500 rather than 422', async () => {
    const broken = defineValidator({ name: 'Broken', validate: () => { throw new Error('database unavailable') } })
    await expect(checkInput({ x: 'y' }, { x: { validator: broken } })).rejects.toThrow('database unavailable')
  })
})
