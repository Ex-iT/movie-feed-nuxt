import { describe, expect, it } from 'vitest'
import { absoluteUrl, LINK_HEADER_VALUE, mergeVary } from './agentDiscovery'

describe('agentDiscovery', () => {
  it('builds absolute URLs from the configured site URL', () => {
    expect(absoluteUrl('/.well-known/api-catalog')).toBe('https://dev.ex-it.nl/.well-known/api-catalog')
    expect(absoluteUrl('docs/api')).toBe('https://dev.ex-it.nl/docs/api')
  })

  it('links to all discovery resources in the homepage Link header', () => {
    expect(LINK_HEADER_VALUE).toContain('rel="api-catalog"')
    expect(LINK_HEADER_VALUE).toContain('rel="ai-catalog"')
    expect(LINK_HEADER_VALUE).toContain('rel="describedby"')
    expect(LINK_HEADER_VALUE).toContain('rel="service-desc"')
    expect(LINK_HEADER_VALUE).toContain('rel="service-doc"')
  })

  it('adds Accept to an existing Vary header without duplicates', () => {
    expect(mergeVary(undefined)).toBe('Accept')
    expect(mergeVary('Accept-Encoding')).toBe('Accept-Encoding, Accept')
    expect(mergeVary('Accept, Accept-Encoding')).toBe('Accept, Accept-Encoding')
    expect(mergeVary(['Accept-Encoding', 'Origin'])).toBe('Accept-Encoding, Origin, Accept')
  })
})
