import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  setResponseHeader: vi.fn(),
}))

interface ApiCatalog {
  linkset: Array<Record<string, unknown>>
}

let handler: (event: unknown) => ApiCatalog

beforeAll(async () => {
  vi.stubGlobal('defineEventHandler', (fn: unknown) => fn)
  vi.stubGlobal('setResponseHeader', mocks.setResponseHeader)
  const mod = await import('./api-catalog.get')
  handler = mod.default as unknown as typeof handler
})

beforeEach(() => {
  mocks.setResponseHeader.mockReset()
})

describe('api-catalog.get', () => {
  it('serves an RFC 9727 linkset with service-desc, service-doc and status links', () => {
    const event = {}
    const catalog = handler(event)
    const entry = catalog.linkset[0] as Record<string, Array<{ href: string, type: string }>>

    expect(catalog.linkset).toHaveLength(1)
    expect(entry.anchor).toBe('https://dev.ex-it.nl/api/v1')
    expect(entry['service-desc']?.[0]).toEqual({
      href: 'https://dev.ex-it.nl/api/v1/openapi.json',
      type: 'application/openapi+json',
    })
    expect(entry['service-doc']?.[0]?.href).toBe('https://dev.ex-it.nl/docs/api')
    expect(entry.status?.[0]?.href).toBe('https://dev.ex-it.nl/api/v1/health')
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Content-Type', 'application/linkset+json; charset=utf-8')
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Access-Control-Allow-Origin', '*')
  })
})
