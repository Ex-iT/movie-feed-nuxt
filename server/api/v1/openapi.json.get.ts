import { setDiscoveryJsonHeaders } from '../../utils/agentDiscovery'
import { openApiDocument } from '../../utils/openapi'

export default defineEventHandler((event) => {
  setDiscoveryJsonHeaders(event, 'application/openapi+json')
  return openApiDocument
})
