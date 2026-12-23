import { describe, expect, it } from 'vitest'
import formatHours from './formatHours'

describe('formatHours', () => {
  it('extracts the hour in nl-NL Europe/Amsterdam', () => {
    // 2024-01-15T10:00:00Z -> 11:00 in Amsterdam
    expect(formatHours(1705312800)).toBe('11')
  })

  it('pads single-digit hours with a leading zero', () => {
    // 2024-01-05T05:06:07Z -> 06:06 in Amsterdam
    expect(formatHours(1704431167)).toBe('06')
  })

  it('uses the Europe/Amsterdam hour across the UTC day boundary', () => {
    // 2024-01-15T23:30:00Z -> 00:30 in Amsterdam
    expect(formatHours(1705361400)).toBe('00')
  })
})
