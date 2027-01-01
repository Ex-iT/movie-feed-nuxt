import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  setResponseHeader: vi.fn(),
}))

let handler: (event: unknown) => string

beforeAll(async () => {
  vi.stubGlobal('defineEventHandler', (fn: unknown) => fn)
  vi.stubGlobal('setResponseHeader', mocks.setResponseHeader)
  const mod = await import('./sitemap.xml.get')
  handler = mod.default as unknown as (event: unknown) => string
})

beforeEach(() => {
  mocks.setResponseHeader.mockReset()
})

describe('sitemap.xml.get', () => {
  it('returns a valid sitemap with the canonical homepage URL', () => {
    const event = {}
    const xml = handler(event)

    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>')
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
    expect(xml).toContain('<loc>https://dev.ex-it.nl/</loc>')
    expect(xml).not.toContain('?movie=')
    expect(xml).not.toContain('<loc>https://dev.ex-it.nl/rss</loc>')
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Content-Type', 'application/xml; charset=utf-8')
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Cache-Control', 'public, max-age=3600')
  })
})
