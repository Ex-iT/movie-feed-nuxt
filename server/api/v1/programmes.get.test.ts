import type { Programmes } from '~~/shared/types/Common'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  getProgrammes: vi.fn(),
  setResponseHeader: vi.fn(),
}))

vi.mock('@/utils/api/getProgrammes', () => ({
  default: mocks.getProgrammes,
}))

let handler: (event: unknown) => Promise<Programmes>

beforeAll(async () => {
  vi.stubGlobal('defineEventHandler', (fn: unknown) => fn)
  vi.stubGlobal('setResponseHeader', mocks.setResponseHeader)
  const mod = await import('./programmes.get')
  handler = mod.default as unknown as (event: unknown) => Promise<Programmes>
})

beforeEach(() => {
  mocks.getProgrammes.mockReset()
  mocks.setResponseHeader.mockReset()
})

describe('programmes.get', () => {
  it('does not set no-store when the fetch succeeded', async () => {
    const data: Programmes = {
      createdAt: 1,
      today: [],
      tomorrow: [],
      log: { message: '', success: true },
    }
    mocks.getProgrammes.mockResolvedValue(data)

    const event = {}
    await expect(handler(event)).resolves.toBe(data)
    expect(mocks.setResponseHeader).not.toHaveBeenCalled()
  })

  it('marks failed responses as uncacheable', async () => {
    const data: Programmes = {
      createdAt: 1,
      today: [],
      tomorrow: [],
      log: { message: 'err', success: false },
    }
    mocks.getProgrammes.mockResolvedValue(data)

    const event = {}
    await expect(handler(event)).resolves.toBe(data)
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Cache-Control', 'no-store')
  })
})
