import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  setResponseHeader: vi.fn(),
}))

let handler: (event: unknown) => string

beforeAll(async () => {
  vi.stubGlobal('defineEventHandler', (fn: unknown) => fn)
  vi.stubGlobal('setResponseHeader', mocks.setResponseHeader)
  const mod = await import('./auth.md.get')
  handler = mod.default as unknown as typeof handler
})

beforeEach(() => {
  mocks.setResponseHeader.mockReset()
})

describe('auth.md.get', () => {
  it('serves a truthful informational auth.md without fake OAuth endpoints', () => {
    const event = {}
    const markdown = handler(event)

    expect(markdown).toContain('# MovieFeed auth.md')
    expect(markdown).toContain('No authentication')
    expect(markdown).toContain('/api/v1/programmes')
    expect(markdown).not.toContain('oauth-authorization-server')
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Content-Type', 'text/markdown; charset=utf-8')
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Access-Control-Allow-Origin', '*')
  })
})
