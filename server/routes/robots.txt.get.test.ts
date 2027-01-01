import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  setResponseHeader: vi.fn(),
}))

let handler: (event: unknown) => string

beforeAll(async () => {
  vi.stubGlobal('defineEventHandler', (fn: unknown) => fn)
  vi.stubGlobal('setResponseHeader', mocks.setResponseHeader)
  const mod = await import('./robots.txt.get')
  handler = mod.default as unknown as (event: unknown) => string
})

beforeEach(() => {
  mocks.setResponseHeader.mockReset()
})

describe('robots.txt.get', () => {
  it('serves crawl rules with Content Signals, Sitemap and Agentmap for the configured site URL', () => {
    const event = {}
    const robots = handler(event)

    expect(robots).toContain('User-agent: *')
    expect(robots).toContain('Allow: /')
    expect(robots).toContain('Content-Signal: ai-train=no, search=yes, ai-input=yes')
    expect(robots).toContain('Sitemap: https://dev.ex-it.nl/sitemap.xml')
    expect(robots).toContain('Agentmap: https://dev.ex-it.nl/.well-known/ai-catalog.json')
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Content-Type', 'text/plain; charset=utf-8')
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Cache-Control', 'public, max-age=3600')
  })
})
