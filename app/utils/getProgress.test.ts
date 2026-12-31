import { describe, expect, it } from 'vitest'
import getProgress from './getProgress'

describe('getProgress', () => {
  it('returns 0 before the start', () => {
    expect(getProgress(900, 1000, 2000)).toBe(0)
  })

  it('returns the percentage during the window rounded to 2 decimals', () => {
    expect(getProgress(1500, 1000, 2000)).toBe(50)
    expect(getProgress(1333.33, 1000, 2000)).toBe(33.33)
    expect(getProgress(1666.6667, 1000, 2000)).toBe(66.67)
  })

  it('returns 0 after the end and exactly at the end', () => {
    expect(getProgress(2500, 1000, 2000)).toBe(0)
    expect(getProgress(2000, 1000, 2000)).toBe(0)
  })

  it('returns 0 for NaN inputs', () => {
    expect(getProgress(Number.NaN, 1000, 2000)).toBe(0)
    expect(getProgress(1500, Number.NaN, 2000)).toBe(0)
    expect(getProgress(1500, 1000, Number.NaN)).toBe(0)
  })

  it('returns 0 for a zero-length window', () => {
    expect(getProgress(1000, 1000, 1000)).toBe(0)
  })
})
