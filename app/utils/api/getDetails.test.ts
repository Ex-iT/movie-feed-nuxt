import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DETAIL_URI } from '../../config'
import getDetails from './getDetails'

const fetchMock = vi.fn()

function mockFetch(data: unknown, ok = true) {
  fetchMock.mockResolvedValue({
    ok,
    json: async () => ({ data }),
  })
}

describe('getDetails', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetAllMocks()
  })

  it('throws when the response is not ok', async () => {
    mockFetch({}, false)

    await expect(getDetails('123')).rejects.toThrow('Unable to fetch details for 123.')
    expect(fetchMock).toHaveBeenCalledWith(`${DETAIL_URI}/123`)
  })

  it('throws when the response has no data', async () => {
    mockFetch(undefined)

    await expect(getDetails('456')).rejects.toThrow('Unable to fetch details for 456.')
  })

  it('removes unwanted fields and keeps the rest', async () => {
    mockFetch({
      generic: { id: 42, title: 'Film' },
      metadata: {},
      linear: [{ start: 1, end: 2 }],
      linearMore: [],
      streaming: [],
      streamingMore: [],
      tags: ['tag'],
      seasons: [],
      viewMore: [],
      news: [],
    })

    const result = await getDetails('42')

    expect(result).toEqual({
      generic: { id: 42, title: 'Film' },
      metadata: {},
      linear: [{ start: 1, end: 2 }],
    })
    expect(result).not.toHaveProperty('linearMore')
    expect(result).not.toHaveProperty('streaming')
    expect(result).not.toHaveProperty('streamingMore')
    expect(result).not.toHaveProperty('tags')
    expect(result).not.toHaveProperty('seasons')
    expect(result).not.toHaveProperty('viewMore')
    expect(result).not.toHaveProperty('news')
  })

  it('provides default generic and metadata values', async () => {
    mockFetch({})

    const result = await getDetails('1')

    expect(result).toEqual({
      generic: { id: 0, title: '' },
      metadata: {},
    })
  })

  it('merges provided generic values with the defaults', async () => {
    mockFetch({
      generic: { title: 'Film', year: '2024' },
      metadata: { items: [] },
    })

    const result = await getDetails('2')

    expect(result).toEqual({
      generic: { id: 0, title: 'Film', year: '2024' },
      metadata: { items: [] },
    })
  })

  it('converts a guidance object into an array', async () => {
    mockFetch({
      generic: { id: 1, title: 'Film' },
      metadata: {
        guidance: {
          violence: { name: 'Violence', short: 'V', icon: '/violence.svg' },
          language: { name: 'Language', short: 'L', icon: '/language.svg' },
        },
      },
    })

    const result = await getDetails('3')

    expect(result.metadata.guidance).toEqual([
      { name: 'Violence', short: 'V', icon: '/violence.svg' },
      { name: 'Language', short: 'L', icon: '/language.svg' },
    ])
  })
})
