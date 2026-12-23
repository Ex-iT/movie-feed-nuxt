import { describe, expect, it } from 'vitest'
import formatDate from './formatDate'

describe('formatDate', () => {
  it('returns an empty string for an invalid Date', () => {
    expect(formatDate(new Date('invalid'))).toBe('')
  })

  it('returns an empty string for NaN', () => {
    expect(formatDate(Number.NaN)).toBe('')
  })

  it('formats a number timestamp as weekday day month in nl-NL Europe/Amsterdam', () => {
    // 2024-01-15T10:00:00Z is a Monday
    expect(formatDate(1705312800)).toBe('maandag 15 januari')
  })

  it('accepts a Date instance', () => {
    expect(formatDate(new Date('2024-01-15T10:00:00Z'))).toBe('maandag 15 januari')
  })

  it('uses the Europe/Amsterdam date across the UTC day boundary', () => {
    // 2024-01-15T23:30:00Z -> Tuesday 16 January in Amsterdam
    expect(formatDate(1705361400)).toBe('dinsdag 16 januari')
  })
})
