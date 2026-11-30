// @vitest-environment node
import { expect, test } from 'vitest'
import { configuredPinPepper } from './configuration.js'

const pepper = 'test-only-stable-secret-for-name-migration'

test('retains the original PIN pepper while adopting the MindAtom setting', () => {
  expect(configuredPinPepper({ SQLFLASHCARDS_PIN_PEPPER: pepper })).toBe(pepper)
  expect(configuredPinPepper({ MINDATOM_PIN_PEPPER: pepper })).toBe(pepper)
  expect(configuredPinPepper({ MINDATOM_PIN_PEPPER: pepper, SQLFLASHCARDS_PIN_PEPPER: pepper })).toBe(pepper)
  expect(configuredPinPepper({})).toBeUndefined()
})

test('refuses conflicting current and legacy secrets without exposing their values', () => {
  const other = 'another-test-only-stable-secret'
  expect(() => configuredPinPepper({ MINDATOM_PIN_PEPPER: other, SQLFLASHCARDS_PIN_PEPPER: pepper }))
    .toThrow('The current and legacy PIN pepper settings must contain the same stable secret.')
  expect(() => configuredPinPepper({ MINDATOM_PIN_PEPPER: '', SQLFLASHCARDS_PIN_PEPPER: pepper })).toThrow()
})
