import { describe, expect, it } from 'vitest'
import getProgrammeUrl from './getProgrammeUrl'

describe('getProgrammeUrl', () => {
  it('builds a deep-link URL from a programme', () => {
    const url = getProgrammeUrl({
      main_id: '12345',
      ch_id: '1',
      ps: '1705312800',
      pe: '1705316400',
    })
    expect(url).toBe('https://moviefeed.ex-it.nl/?movie=12345&ch=1&ps=1705312800&pe=1705316400')
  })

  it('encodes special characters in query values', () => {
    const url = getProgrammeUrl({
      main_id: '12 34',
      ch_id: '1',
      ps: '1000',
      pe: '2000',
    })
    expect(url).toBe('https://moviefeed.ex-it.nl/?movie=12+34&ch=1&ps=1000&pe=2000')
  })
})
