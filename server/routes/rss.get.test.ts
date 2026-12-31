import type { Programme } from '~~/shared/types/Common'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { Days } from '~~/shared/types/Common'

const mocks = vi.hoisted(() => ({
  getMovies: vi.fn(),
}))

vi.mock('~/utils/api/getMovies', () => ({
  default: mocks.getMovies,
}))

let handler: () => Promise<string>

beforeAll(async () => {
  vi.stubGlobal('defineCachedEventHandler', (fn: unknown) => fn)
  const mod = await import('./rss.get')
  handler = mod.default as unknown as () => Promise<string>
})

beforeEach(() => {
  mocks.getMovies.mockReset()
})

function createProgramme(overrides: Partial<Programme> = {}): Programme {
  return {
    ps: '1705321800',
    pe: '1705329000',
    ch_id: '1',
    title: 'Test Movie',
    main_id: '1',
    channel_logo: 'https://example.com/logo.png',
    channel_label: 'NPO 1',
    start: '20:00',
    end: '22:00',
    is_passed: false,
    progress: 0,
    ...overrides,
  }
}

describe('rss.get', () => {
  it('escapes XML special characters in titles, descriptions and links', async () => {
    mocks.getMovies.mockResolvedValue([
      createProgramme({
        title: `Tom & Jerry <"1"> 'test'`,
        descr: `A & B < C > D "E" 'F'`,
        subgenre: 'Actie & Drama',
      }),
    ])

    const xml = await handler()

    expect(xml).toContain('<title>Tom &amp; Jerry &lt;&quot;1&quot;&gt; &apos;test&apos;</title>')
    expect(xml).toContain(
      'Actie &amp; Drama - A &amp; B &lt; C &gt; D &quot;E&quot; &apos;F&apos;',
    )
    expect(xml).toContain('movie=1&amp;ch=1')
  })

  it('only includes today\'s movies from getMovies', async () => {
    mocks.getMovies.mockResolvedValue([
      createProgramme({ title: 'Today Movie A', main_id: '1' }),
      createProgramme({ title: 'Today Movie B', main_id: '2' }),
    ])

    const xml = await handler()

    expect(mocks.getMovies).toHaveBeenCalledTimes(1)
    expect(mocks.getMovies).toHaveBeenCalledWith(Days.today)
    expect(xml.match(/<item>/g)).toHaveLength(2)
    expect(xml).toContain('<title>Today Movie A</title>')
    expect(xml).toContain('<title>Today Movie B</title>')
  })

  it('propagates upstream failures', async () => {
    const error = new Error('Unable to fetch data')
    mocks.getMovies.mockRejectedValueOnce(error)

    await expect(handler()).rejects.toBe(error)
  })
})
