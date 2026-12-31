import { Buffer } from 'node:buffer'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import process from 'node:process'

const MOCK_PORT = Number(process.env.LIGHTHOUSE_MOCK_PORT || 4010)
const APP_PORT = Number(process.env.PORT || 3000)
const CHANNELS = [1, 2, 3, 4, 31, 46, 92]
const START_EPOCH = Math.floor(Date.UTC(2099, 0, 1, 19, 0, 0) / 1000)
// 1x1 transparent PNG used for mocked channel logos
const LOGO = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64',
)

function makeMovies(day) {
  const base = START_EPOCH + Number(day) * 86400
  const movies = []
  for (const ch of CHANNELS) {
    for (let i = 0; i < 3; i++) {
      const ps = base + i * 7200
      movies.push({
        ch_id: String(ch),
        main_id: `${1000 + ch * 10 + i}`,
        title: `Mock Movie ${ch}-${i + 1}`,
        descr: 'Een deterministische mockfilm voor Lighthouse CI met een iets langere omschrijving.',
        subgenre: 'Drama',
        rating: '6.5',
        tvg_rating: 'AL',
        ps: String(ps),
        pe: String(ps + 6600),
      })
    }
  }
  return movies
}

const mockServer = createServer((req, res) => {
  const url = new URL(req.url || '/', `http://127.0.0.1:${MOCK_PORT}`)
  res.setHeader('Access-Control-Allow-Origin', '*')

  if (url.pathname.startsWith('/v6/movies')) {
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ data: makeMovies(url.searchParams.get('day') || '0') }))
    return
  }

  if (url.pathname.includes('/img/channels/')) {
    res.setHeader('Content-Type', 'image/png')
    res.setHeader('Cache-Control', 'public, max-age=3600')
    res.end(LOGO)
    return
  }

  res.statusCode = 404
  res.end('Not found')
})

mockServer.listen(MOCK_PORT, '127.0.0.1', () => {
  const child = spawn(process.execPath, ['.output/server/index.mjs'], {
    env: {
      ...process.env,
      HOST: '127.0.0.1',
      PORT: String(APP_PORT),
      NUXT_API_URI: `http://127.0.0.1:${MOCK_PORT}`,
      NUXT_ASSET_URI: `http://127.0.0.1:${MOCK_PORT}`,
    },
    stdio: 'inherit',
  })

  const shutdown = () => {
    child.kill('SIGTERM')
    mockServer.close()
  }

  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
  child.on('exit', (code) => {
    mockServer.close()
    process.exit(code ?? 0)
  })
})
