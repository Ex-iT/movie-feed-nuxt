import {
  absoluteUrl,
  API_DOCS_PATH,
  HEALTH_PATH,
  OPENAPI_PATH,
  setDiscoveryJsonHeaders,
} from '../../utils/agentDiscovery'

const catalog = {
  linkset: [
    {
      'anchor': absoluteUrl('/api/v1'),
      'service-desc': [
        { href: absoluteUrl(OPENAPI_PATH), type: 'application/openapi+json' },
      ],
      'service-doc': [
        { href: absoluteUrl(API_DOCS_PATH), type: 'text/html' },
      ],
      'status': [
        { href: absoluteUrl(HEALTH_PATH), type: 'application/json' },
      ],
    },
  ],
}

export default defineEventHandler((event) => {
  setDiscoveryJsonHeaders(event, 'application/linkset+json')
  return catalog
})
