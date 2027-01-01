import { SKILL_MARKDOWN } from '~~/server/agent-skills/movie-feed-programmes'
import { setDiscoveryJsonHeaders } from '~~/server/utils/agentDiscovery'

export default defineEventHandler((event) => {
  setDiscoveryJsonHeaders(event, 'text/markdown')
  return SKILL_MARKDOWN
})
