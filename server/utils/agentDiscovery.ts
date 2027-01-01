import { SITE_URL } from '~/config'

export const SITEMAP_PATH = '/sitemap.xml'
export const API_CATALOG_PATH = '/.well-known/api-catalog'
export const AI_CATALOG_PATH = '/.well-known/ai-catalog.json'
export const AGENT_SKILLS_INDEX_PATH = '/.well-known/agent-skills/index.json'
export const AGENT_SKILL_PATH = '/.well-known/agent-skills/movie-feed-programmes/SKILL.md'
export const OPENAPI_PATH = '/api/v1/openapi.json'
export const API_DOCS_PATH = '/docs/api'
export const HEALTH_PATH = '/api/v1/health'
export const AUTH_MD_PATH = '/auth.md'

type ResponseHeaderEvent = Parameters<typeof setResponseHeader>[0]

export const LINK_HEADER_VALUE = [
  `<${API_CATALOG_PATH}>; rel="api-catalog"`,
  `<${AI_CATALOG_PATH}>; rel="ai-catalog"`,
  `<${AGENT_SKILLS_INDEX_PATH}>; rel="describedby"`,
  `<${OPENAPI_PATH}>; rel="service-desc"`,
  `<${API_DOCS_PATH}>; rel="service-doc"`,
].join(', ')

export function absoluteUrl(path: string): string {
  const base = SITE_URL.replace(/\/+$/, '')
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${base}${normalized}`
}

export function mergeVary(existing: string | number | string[] | undefined): string {
  const raw = Array.isArray(existing) ? existing.join(',') : String(existing ?? '')
  const values = raw
    .split(',')
    .map(value => value.trim())
    .filter(Boolean)

  if (!values.some(value => value.toLowerCase() === 'accept')) {
    values.push('Accept')
  }

  return values.join(', ')
}

export function setDiscoveryJsonHeaders(
  event: ResponseHeaderEvent,
  contentType: string,
  cacheControl = 'public, max-age=3600',
) {
  setResponseHeader(event, 'Content-Type', `${contentType}; charset=utf-8`)
  setResponseHeader(event, 'Access-Control-Allow-Origin', '*')
  setResponseHeader(event, 'Cache-Control', cacheControl)
}

export function setAgentHomepageHeaders(event: ResponseHeaderEvent) {
  setResponseHeader(event, 'Link', LINK_HEADER_VALUE)
  setResponseHeader(event, 'Vary', mergeVary(getResponseHeader(event, 'vary')))
}
