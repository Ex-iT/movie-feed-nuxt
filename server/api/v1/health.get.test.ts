import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  setResponseHeader: vi.fn(),
}))

let handler: (event: unknown) => { status: string, service: string }

beforeAll(async () => {
  vi.stubGlobal('defineEventHandler', (fn: unknown) => fn)
  vi.stubGlobal('setResponseHeader', mocks.setResponseHeader)
  const mod = await import('./health.get')
  handler = mod.default as unknown as typeof handler
})

beforeEach(() => {
  mocks.setResponseHeader.mockReset()
})

describe('health.get', () => {
  it('returns a no-store health payload', () => {
    const event = {}
    expect(handler(event)).toEqual({ status: 'ok', service: 'movie-feed' })
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Content-Type', 'application/json; charset=utf-8')
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Cache-Control', 'no-store')
  })
})
