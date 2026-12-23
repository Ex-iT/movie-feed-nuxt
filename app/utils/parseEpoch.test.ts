import { describe, expect, it } from 'vitest'
import parseEpoch from './parseEpoch'

describe('parseEpoch', () => {
  it('returns null for undefined', () => {
    expect(parseEpoch(undefined)).toBeNull()
  })

  it('returns null for an empty string', () => {
    expect(parseEpoch('')).toBeNull()
  })

  it('returns null for an invalid string', () => {
    expect(parseEpoch('not-a-number')).toBeNull()
  })

  it('parses a numeric string as seconds', () => {
    const result = parseEpoch('1705312800')
    expect(result).toBeInstanceOf(Date)
    expect(result?.getTime()).toBe(1705312800000)
  })

  it('parses a number as seconds', () => {
    const result = parseEpoch(1705312800)
    expect(result).toBeInstanceOf(Date)
    expect(result?.getTime()).toBe(1705312800000)
  })

  it('returns null for NaN', () => {
    expect(parseEpoch(Number.NaN)).toBeNull()
  })
})
