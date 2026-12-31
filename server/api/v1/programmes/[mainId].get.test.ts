import type { MovieDetails } from '~~/shared/types/Common'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  getDetails: vi.fn(),
  getRouterParams: vi.fn(),
  createError: vi.fn((input: unknown) => input),
}))

vi.mock('@/utils/api/getDetails', () => ({
  default: mocks.getDetails,
}))

let handler: (event: unknown) => Promise<MovieDetails>

beforeAll(async () => {
  vi.stubGlobal('defineCachedEventHandler', (fn: unknown) => fn)
  vi.stubGlobal('getRouterParams', mocks.getRouterParams)
  vi.stubGlobal('createError', mocks.createError)
  const mod = await import('./[mainId].get')
  handler = mod.default as unknown as (event: unknown) => Promise<MovieDetails>
})

beforeEach(() => {
  mocks.getDetails.mockReset()
  mocks.getRouterParams.mockReset()
  mocks.createError.mockClear()
})

describe('[mainId].get', () => {
  it.each([undefined, '', 'abc', '12abc', '1.5', '-1'])(
    'returns 400 for invalid mainId %j',
    async (mainId) => {
      mocks.getRouterParams.mockReturnValue({ mainId })

      await expect(handler({})).rejects.toMatchObject({
        statusCode: 400,
        statusMessage: 'Missing or invalid programme id',
      })
      expect(mocks.getDetails).not.toHaveBeenCalled()
    },
  )

  it('returns 404 when getDetails fails', async () => {
    mocks.getRouterParams.mockReturnValue({ mainId: '123' })
    mocks.getDetails.mockRejectedValueOnce(new Error('Upstream failure'))

    await expect(handler({})).rejects.toMatchObject({
      statusCode: 404,
      statusMessage: 'Details not found',
    })
  })

  it('returns details for a valid mainId', async () => {
    const details: MovieDetails = {
      generic: { id: 123, title: 'Test Movie' },
      metadata: {},
    }
    mocks.getRouterParams.mockReturnValue({ mainId: '123' })
    mocks.getDetails.mockResolvedValueOnce(details)

    await expect(handler({})).resolves.toBe(details)
    expect(mocks.getDetails).toHaveBeenCalledWith('123')
  })
})
