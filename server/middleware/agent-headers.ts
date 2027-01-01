import { setAgentHomepageHeaders } from '../utils/agentDiscovery'

export default defineEventHandler((event) => {
  if (event.method !== 'GET' && event.method !== 'HEAD') {
    return
  }

  if (event.path.split('?')[0] !== '/') {
    return
  }

  setAgentHomepageHeaders(event)
})
