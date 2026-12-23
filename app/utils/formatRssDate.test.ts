import { describe, expect, it } from 'vitest'
import formatRssDate from './formatRssDate'

describe('formatRssDate', () => {
  it('formats an epoch as an RFC-2822-like UTC string with +0000', () => {
    // 2024-01-15T10:00:00Z (Monday)
    expect(formatRssDate(1705312800)).toBe('Mon, 15 Jan 2024 10:00:00 +0000')
  })

  it('pads day, hour, minute and second to two digits', () => {
    // 2024-01-05T05:06:07Z (Friday)
    expect(formatRssDate(1704431167)).toBe('Fri, 05 Jan 2024 05:06:07 +0000')
  })

  it('uses UTC day and month names even when Amsterdam is on the next day', () => {
    // 2024-01-15T23:30:00Z is Tuesday in Amsterdam but Monday in UTC
    expect(formatRssDate(1705361400)).toBe('Mon, 15 Jan 2024 23:30:00 +0000')
  })
})
