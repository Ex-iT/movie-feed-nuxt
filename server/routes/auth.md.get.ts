import {
  absoluteUrl,
  AGENT_SKILLS_INDEX_PATH,
  AI_CATALOG_PATH,
  API_CATALOG_PATH,
  API_DOCS_PATH,
  HEALTH_PATH,
  OPENAPI_PATH,
} from '../utils/agentDiscovery'

const content = [
  '# MovieFeed auth.md',
  '',
  'MovieFeed is a public, read-only movie listings service. No authentication, registration, API keys, or OAuth flow are required.',
  '',
  '## Audience',
  '',
  'AI agents and automated clients retrieving Dutch TV movie listings.',
  '',
  '## Access',
  '',
  `- Base URL: ${absoluteUrl('/')}`,
  '- No `Authorization` header or credentials are needed.',
  '- No registration or provisioning endpoint exists, and no credentials are issued.',
  '- Public endpoints are read-only and cached for polite automated access.',
  '',
  '## Endpoints',
  '',
  `- \`GET ${absoluteUrl('/api/v1/programmes')}\``,
  `- \`GET ${absoluteUrl('/api/v1/programmes/{mainId}')}\``,
  `- \`GET ${absoluteUrl('/rss')}\``,
  `- \`GET ${absoluteUrl(HEALTH_PATH)}\``,
  '',
  '## Documentation',
  '',
  `- OpenAPI: ${absoluteUrl(OPENAPI_PATH)}`,
  `- API docs: ${absoluteUrl(API_DOCS_PATH)}`,
  `- API catalog: ${absoluteUrl(API_CATALOG_PATH)}`,
  `- Agent skills: ${absoluteUrl(AGENT_SKILLS_INDEX_PATH)}`,
  `- ARD manifest: ${absoluteUrl(AI_CATALOG_PATH)}`,
  '',
].join('\n')

export default defineEventHandler((event) => {
  setResponseHeader(event, 'Content-Type', 'text/markdown; charset=utf-8')
  setResponseHeader(event, 'Access-Control-Allow-Origin', '*')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600')
  return content
})
