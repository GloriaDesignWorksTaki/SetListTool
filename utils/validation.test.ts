import { describe, expect, it } from 'vitest'
import { validatePassword } from '@/utils/validation'

describe('validatePassword', () => {
  it('rejects passwords shorter than 8 characters', () => {
    expect(validatePassword('1234567').isValid).toBe(false)
    expect(validatePassword('1234567').errorKey).toBe('validation.passwordMin')
  })

  it('accepts passwords with 8 or more characters', () => {
    expect(validatePassword('12345678').isValid).toBe(true)
  })
})
