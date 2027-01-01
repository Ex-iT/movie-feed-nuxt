import { absoluteUrl, AI_CATALOG_PATH, SITEMAP_PATH } from '../utils/agentDiscovery'

export default defineEventHandler((event) => {
  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600')

  return [
    'User-agent: *',
    'Allow: /',
    'Content-Signal: ai-train=no, search=yes, ai-input=yes',
    `Sitemap: ${absoluteUrl(SITEMAP_PATH)}`,
    `Agentmap: ${absoluteUrl(AI_CATALOG_PATH)}`,
    '',
  ].join('\n')
})
