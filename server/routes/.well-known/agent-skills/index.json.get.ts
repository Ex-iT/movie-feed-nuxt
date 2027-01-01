import { createHash } from 'node:crypto'
import { SKILL_DESCRIPTION, SKILL_MARKDOWN, SKILL_NAME } from '~~/server/agent-skills/movie-feed-programmes'
import { absoluteUrl, AGENT_SKILL_PATH, setDiscoveryJsonHeaders } from '~~/server/utils/agentDiscovery'

const digest = createHash('sha256').update(SKILL_MARKDOWN, 'utf8').digest('hex')

const index = {
  $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
  skills: [
    {
      name: SKILL_NAME,
      type: 'skill-md',
      description: SKILL_DESCRIPTION,
      url: absoluteUrl(AGENT_SKILL_PATH),
      digest: `sha256:${digest}`,
    },
  ],
}

export default defineEventHandler((event) => {
  setDiscoveryJsonHeaders(event, 'application/json')
  return index
})
