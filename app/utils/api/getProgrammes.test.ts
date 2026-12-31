import type { Programme } from '~~/shared/types/Common'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Days } from '~~/shared/types/Common'
import getMovies from '~/utils/api/getMovies'
import getProgrammes from './getProgrammes'

vi.mock('~/utils/api/getMovies', () => ({
  default: vi.fn(),
}))

const mockedGetMovies = vi.mocked(getMovies)

function makeProgramme(mainId: string): Programme {
  return {
    ch_id: '1',
    main_id: mainId,
    pe: '200',
    ps: '100',
    title: `Movie ${mainId}`,
    channel_label: 'NPO 1',
    channel_logo: 'logo',
    start: '00:00',
    end: '01:00',
    is_passed: false,
    progress: 0,
  }
}

describe('getProgrammes', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.resetAllMocks()
  })

  it('returns both days with a success log when both requests succeed', async () => {
    const now = new Date('2024-03-10T12:34:56.789Z')
    vi.useFakeTimers()
    vi.setSystemTime(now)

    const today = [makeProgramme('1')]
    const tomorrow = [makeProgramme('2')]
    mockedGetMovies
      .mockResolvedValueOnce(today)
      .mockResolvedValueOnce(tomorrow)

    const result = await getProgrammes()

    expect(mockedGetMovies).toHaveBeenNthCalledWith(1, Days.today)
    expect(mockedGetMovies).toHaveBeenNthCalledWith(2, Days.tomorrow)
    expect(result).toEqual({
      createdAt: Math.round(now.getTime() / 1000),
      today,
      tomorrow,
      log: { message: '', success: true },
    })
  })

  it('keeps the fulfilled day and reports failure when one request rejects', async () => {
    const tomorrow = [makeProgramme('2')]
    mockedGetMovies
      .mockRejectedValueOnce(new Error('network error'))
      .mockResolvedValueOnce(tomorrow)

    const result = await getProgrammes()

    expect(result.today).toEqual([])
    expect(result.tomorrow).toEqual(tomorrow)
    expect(result.log).toEqual({
      message: 'Film informatie kan niet worden opgehaald, probeer het later opnieuw.',
      success: false,
    })
  })

  it('returns empty days and reports failure when both requests reject', async () => {
    mockedGetMovies
      .mockRejectedValueOnce(new Error('today failed'))
      .mockRejectedValueOnce(new Error('tomorrow failed'))

    const result = await getProgrammes()

    expect(result.today).toEqual([])
    expect(result.tomorrow).toEqual([])
    expect(result.log).toEqual({
      message: 'Film informatie kan niet worden opgehaald, probeer het later opnieuw.',
      success: false,
    })
  })
})
