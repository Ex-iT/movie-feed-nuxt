import type { ProgrammesRaw } from '~~/shared/types/Common'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Days } from '~~/shared/types/Common'
import { CHANNEL_LOGO_SRC, CHANNELS, MOVIES_URI } from '~/config'
import getMovies from './getMovies'

const fetchMock = vi.fn()

const at = (iso: string) => String(Date.parse(iso) / 1000)

function mockResponse(data: unknown, ok = true) {
  fetchMock.mockResolvedValue({
    ok,
    json: async () => ({ data }),
  })
}

function rawMovie(
  overrides: Partial<ProgrammesRaw> & Pick<ProgrammesRaw, 'ch_id' | 'ps' | 'pe'>,
): ProgrammesRaw {
  return {
    title: 'Movie',
    main_id: '1',
    ...overrides,
  }
}

describe('getMovies', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-15T12:00:00Z'))
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.resetAllMocks()
  })

  it('throws when the response is not ok', async () => {
    mockResponse({}, false)

    await expect(getMovies(Days.tomorrow)).rejects.toThrow(
      `Unable to fetch data from: ${MOVIES_URI}/?day=${Days.tomorrow}`,
    )
  })

  it('returns an empty list when data is null', async () => {
    mockResponse(null)

    await expect(getMovies()).resolves.toEqual([])
  })

  it('filters out channels not present in the config', async () => {
    mockResponse([
      rawMovie({
        ch_id: '999',
        ps: at('2024-01-15T10:00:00Z'),
        pe: at('2024-01-15T10:30:00Z'),
        main_id: 'unknown',
      }),
      rawMovie({
        ch_id: '1',
        ps: at('2024-01-15T10:00:00Z'),
        pe: at('2024-01-15T10:30:00Z'),
        main_id: 'known',
      }),
    ])

    const results = await getMovies()

    expect(fetchMock).toHaveBeenCalledWith(`${MOVIES_URI}/?day=${Days.today}`)
    expect(results.map(result => result.main_id)).toEqual(['known'])
  })

  it('enriches movie data with channel info, times and progress', async () => {
    const ps = at('2024-01-15T11:30:00Z')
    const pe = at('2024-01-15T12:30:00Z')
    mockResponse([
      rawMovie({ ch_id: '1', ps, pe, main_id: 'airing' }),
    ])

    const results = await getMovies(Days.today)

    expect(results).toHaveLength(1)
    expect(results[0]).toMatchObject({
      main_id: 'airing',
      channel_logo: CHANNEL_LOGO_SRC.replace('%s', '1'),
      channel_label: CHANNELS[1],
      start: '12:30',
      end: '13:30',
      ps,
      pe,
      is_passed: false,
      progress: 50,
    })
  })

  it('marks movies that have already ended as passed', async () => {
    mockResponse([
      rawMovie({
        ch_id: '1',
        ps: at('2024-01-15T09:00:00Z'),
        pe: at('2024-01-15T10:00:00Z'),
        main_id: 'passed',
      }),
    ])

    const [result] = await getMovies()

    expect(result).toMatchObject({
      is_passed: true,
      progress: 0,
    })
  })

  it('adds a day to the end time when end is before start', async () => {
    const ps = at('2024-01-15T22:00:00Z')
    const pe = at('2024-01-14T23:30:00Z')
    mockResponse([
      rawMovie({ ch_id: '1', ps, pe, main_id: 'overnight' }),
    ])

    const [result] = await getMovies()

    expect(result).toMatchObject({
      ps,
      pe: String(Number(pe) + 86400),
      start: '23:00',
      end: '00:30',
      is_passed: false,
      progress: 0,
    })
  })

  it('shifts early-morning movies by one day', async () => {
    const ps = at('2024-01-15T01:00:00Z')
    const pe = at('2024-01-15T02:00:00Z')
    mockResponse([
      rawMovie({ ch_id: '1', ps, pe, main_id: 'early' }),
    ])

    const [result] = await getMovies()

    expect(result).toMatchObject({
      ps: String(Number(ps) + 86400),
      pe: String(Number(pe) + 86400),
      start: '02:00',
      end: '03:00',
      is_passed: false,
      progress: 0,
    })
  })

  it('sorts by channel id and then by start time', async () => {
    mockResponse([
      rawMovie({
        ch_id: '3',
        ps: at('2024-01-15T10:00:00Z'),
        pe: at('2024-01-15T10:30:00Z'),
        main_id: 'ch3',
      }),
      rawMovie({
        ch_id: '1',
        ps: at('2024-01-15T11:00:00Z'),
        pe: at('2024-01-15T11:30:00Z'),
        main_id: 'ch1-later',
      }),
      rawMovie({
        ch_id: '31',
        ps: at('2024-01-15T10:00:00Z'),
        pe: at('2024-01-15T10:30:00Z'),
        main_id: 'ch31',
      }),
      rawMovie({
        ch_id: '1',
        ps: at('2024-01-15T10:00:00Z'),
        pe: at('2024-01-15T10:30:00Z'),
        main_id: 'ch1-earlier',
      }),
    ])

    const results = await getMovies()

    expect(results.map(result => result.main_id)).toEqual([
      'ch1-earlier',
      'ch1-later',
      'ch3',
      'ch31',
    ])
  })
})
