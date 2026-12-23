import { describe, expect, it } from 'vitest'
import formatTime from './formatTime'

describe('formatTime', () => {
  it('returns an empty string for an invalid Date', () => {
    expect(formatTime(new Date('invalid'))).toBe('')
  })

  it('returns an empty string for NaN', () => {
    expect(formatTime(Number.NaN)).toBe('')
  })

  it('formats a number timestamp as HH:mm in nl-NL Europe/Amsterdam', () => {
    // 2024-01-15T10:00:00Z -> 11:00 in Amsterdam
    expect(formatTime(1705312800)).toBe('11:00')
  })

  it('accepts a Date instance', () => {
    expect(formatTime(new Date('2024-01-15T10:00:00Z'))).toBe('11:00')
  })

  it('uses the Europe/Amsterdam timezone across the UTC day boundary', () => {
    // 2024-01-15T23:30:00Z -> 00:30 in Amsterdam
    expect(formatTime(1705361400)).toBe('00:30')
  })
})
