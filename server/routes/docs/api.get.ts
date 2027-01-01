import { SITE_URL } from '~/config'

const html = `<!doctype html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>MovieFeed API documentatie</title>
</head>
<body>
  <main>
    <h1>MovieFeed API</h1>
    <p>Publieke, alleen-lezen API voor films van vandaag en morgen op de Nederlandse televisie. Geen authenticatie of API-sleutel nodig.</p>
    <p>OpenAPI-specificatie: <a href="/api/v1/openapi.json">/api/v1/openapi.json</a></p>
    <h2>Endpoints</h2>
    <ul>
      <li><code>GET /api/v1/programmes</code> — films van vandaag en morgen (JSON, SWR-cache 2 minuten).</li>
      <li><code>GET /api/v1/programmes/{mainId}</code> — filmdetails op basis van een numeriek <code>mainId</code>.</li>
      <li><code>GET /rss</code> — RSS 2.0-feed met films van vandaag.</li>
      <li><code>GET /api/v1/health</code> — livenesscontrole.</li>
    </ul>
    <h2>Voorbeeld</h2>
    <pre><code>curl ${SITE_URL}/api/v1/programmes</code></pre>
    <p>Bij een tijdelijke upstream-fout retourneert <code>/api/v1/programmes</code> HTTP 200 met <code>log.success: false</code> en <code>Cache-Control: no-store</code>.</p>
    <h2>Discovery</h2>
    <ul>
      <li><a href="/.well-known/api-catalog">/.well-known/api-catalog</a></li>
      <li><a href="/.well-known/ai-catalog.json">/.well-known/ai-catalog.json</a></li>
      <li><a href="/.well-known/agent-skills/index.json">/.well-known/agent-skills/index.json</a></li>
    </ul>
  </main>
</body>
</html>
`

export default defineEventHandler((event) => {
  setResponseHeader(event, 'Content-Type', 'text/html; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600')
  return html
})
