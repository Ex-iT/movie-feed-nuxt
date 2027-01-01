import { registerWebMcpTools } from '~/utils/webmcp'

export default defineNuxtPlugin(() => {
  if (typeof window === 'undefined') {
    return
  }

  const controller = new AbortController()
  window.addEventListener('pagehide', () => controller.abort(), { once: true })
  registerWebMcpTools({ signal: controller.signal })
})
