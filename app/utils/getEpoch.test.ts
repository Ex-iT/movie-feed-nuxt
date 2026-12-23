import { afterEach, describe, expect, it, vi } from 'vitest'
import getEpoch from './getEpoch'

describe('getEpoch', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns seconds since the epoch', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-15T11:30:00.500Z'))
    expect(getEpoch()).toBe(1705318201)
  })
})
