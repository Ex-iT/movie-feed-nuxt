import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  setResponseHeader: vi.fn(),
}))

interface CatalogEntry {
  identifier: string
  displayName: string
  type: string
  url?: string
  data?: unknown
  representativeQueries: string[]
}

interface Catalog {
  specVersion: string
  host: { displayName: string, identifier: string }
  entries: CatalogEntry[]
}

let handler: (event: unknown) => Catalog

beforeAll(async () => {
  vi.stubGlobal('defineEventHandler', (fn: unknown) => fn)
  vi.stubGlobal('setResponseHeader', mocks.setResponseHeader)
  const mod = await import('./ai-catalog.json.get')
  handler = mod.default as unknown as typeof handler
})

beforeEach(() => {
  mocks.setResponseHeader.mockReset()
})

describe('ai-catalog.json.get', () => {
  it('serves a valid ARD manifest for the API and skills index', () => {
    const event = {}
    const catalog = handler(event)

    expect(catalog.specVersion).toBe('0.9')
    expect(catalog.host.displayName).toBe('MovieFeed')
    expect(catalog.host.identifier).toBe('did:web:dev.ex-it.nl')
    expect(catalog.entries).toHaveLength(2)

    for (const entry of catalog.entries) {
      expect(entry.identifier).toMatch(/^urn:air:dev\.ex-it\.nl(?::[a-z0-9/-]+){1,3}$/)
      expect(entry.identifier).toBe(entry.identifier.toLowerCase())
      expect(Boolean(entry.url) !== Boolean(entry.data)).toBe(true)
      expect(entry.type).toBeTruthy()
      expect(entry.representativeQueries.length).toBeGreaterThanOrEqual(2)
      expect(entry.representativeQueries.length).toBeLessThanOrEqual(5)
    }

    expect(catalog.entries[0]?.url).toBe('https://dev.ex-it.nl/api/v1/openapi.json')
    expect(catalog.entries[1]?.url).toBe('https://dev.ex-it.nl/.well-known/agent-skills/index.json')
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Content-Type', 'application/ai-catalog+json; charset=utf-8')
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Access-Control-Allow-Origin', '*')
  })
})
