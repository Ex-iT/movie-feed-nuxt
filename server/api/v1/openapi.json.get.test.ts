import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  setResponseHeader: vi.fn(),
}))

let handler: (event: unknown) => { openapi: string, paths: Record<string, unknown>, components: { schemas: Record<string, unknown> } }

beforeAll(async () => {
  vi.stubGlobal('defineEventHandler', (fn: unknown) => fn)
  vi.stubGlobal('setResponseHeader', mocks.setResponseHeader)
  const mod = await import('./openapi.json.get')
  handler = mod.default as unknown as typeof handler
})

beforeEach(() => {
  mocks.setResponseHeader.mockReset()
})

describe('openapi.json.get', () => {
  it('serves an OpenAPI 3.1 document with the public endpoints and schemas', () => {
    const event = {}
    const doc = handler(event)

    expect(doc.openapi).toBe('3.1.0')
    expect(doc.paths).toHaveProperty('/api/v1/programmes')
    expect(doc.paths).toHaveProperty('/api/v1/programmes/{mainId}')
    expect(doc.paths).toHaveProperty('/rss')
    expect(doc.paths).toHaveProperty('/api/v1/health')
    expect(doc.components.schemas).toHaveProperty('Programmes')
    expect(doc.components.schemas).toHaveProperty('MovieDetails')
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Content-Type', 'application/openapi+json; charset=utf-8')
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Access-Control-Allow-Origin', '*')
  })
})
