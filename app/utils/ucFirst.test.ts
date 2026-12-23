import { describe, expect, it } from 'vitest'
import ucFirst from './ucFirst'

describe('ucFirst', () => {
  it('capitalizes the first character', () => {
    expect(ucFirst('hello')).toBe('Hello')
  })

  it('keeps the rest of the string unchanged', () => {
    expect(ucFirst('hELLO world')).toBe('HELLO world')
  })

  it('returns an empty string for empty input', () => {
    expect(ucFirst('')).toBe('')
  })
})
