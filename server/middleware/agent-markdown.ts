import type { Programmes } from '~~/shared/types/Common'
import { prefersMarkdown } from '../utils/accept'
import { setAgentHomepageHeaders } from '../utils/agentDiscovery'
import { getProgrammesMarkdown } from '../utils/renderProgrammesMarkdown'

export default defineEventHandler(async (event) => {
  if (event.method !== 'GET' && event.method !== 'HEAD') {
    return
  }

  if (event.path.split('?')[0] !== '/') {
    return
  }

  if (!prefersMarkdown(getHeader(event, 'accept'))) {
    return
  }

  const markdown = await getProgrammesMarkdown(() => $fetch<Programmes>('/api/v1/programmes'))

  setResponseHeader(event, 'Content-Type', 'text/markdown; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'no-store, max-age=0')
  setAgentHomepageHeaders(event)

  return event.method === 'HEAD' ? '' : markdown
})
