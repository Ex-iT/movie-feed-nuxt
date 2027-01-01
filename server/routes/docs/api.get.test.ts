import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  setResponseHeader: vi.fn(),
}))

let handler: (event: unknown) => string

beforeAll(async () => {
  vi.stubGlobal('defineEventHandler', (fn: unknown) => fn)
  vi.stubGlobal('setResponseHeader', mocks.setResponseHeader)
  const mod = await import('./api.get')
  handler = mod.default as unknown as typeof handler
})

beforeEach(() => {
  mocks.setResponseHeader.mockReset()
})

describe('docs/api.get', () => {
  it('serves HTML API documentation with endpoint and OpenAPI links', () => {
    const event = {}
    const html = handler(event)

    expect(html).toContain('<!doctype html>')
    expect(html).toContain('/api/v1/programmes')
    expect(html).toContain('/api/v1/openapi.json')
    expect(html).toContain('/api/v1/programmes/{mainId}')
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Content-Type', 'text/html; charset=utf-8')
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Cache-Control', 'public, max-age=3600')
  })
})
