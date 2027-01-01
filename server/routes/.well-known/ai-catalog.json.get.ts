import { SITE_URL } from '~/config'
import {
  absoluteUrl,
  AGENT_SKILLS_INDEX_PATH,
  OPENAPI_PATH,
  setDiscoveryJsonHeaders,
} from '../../utils/agentDiscovery'

const host = new URL(SITE_URL).host

const manifest = {
  specVersion: '0.9',
  host: {
    displayName: 'MovieFeed',
    identifier: `did:web:${host}`,
  },
  entries: [
    {
      identifier: `urn:air:${host}:programmes:api`,
      displayName: 'MovieFeed Programmes API',
      type: 'application/openapi+json',
      url: absoluteUrl(OPENAPI_PATH),
      representativeQueries: [
        'Which films are on Dutch television today?',
        'What movies are on TV tomorrow in the Netherlands?',
        'Get details for a TV movie by its MovieFeed id',
      ],
    },
    {
      identifier: `urn:air:${host}:skills:index`,
      displayName: 'MovieFeed Agent Skills',
      type: 'application/json',
      url: absoluteUrl(AGENT_SKILLS_INDEX_PATH),
      representativeQueries: [
        'How can an agent fetch today\'s Dutch TV movie listings from MovieFeed?',
        'What API endpoints does MovieFeed expose for AI agents?',
      ],
    },
  ],
}

export default defineEventHandler((event) => {
  setDiscoveryJsonHeaders(event, 'application/ai-catalog+json')
  return manifest
})
