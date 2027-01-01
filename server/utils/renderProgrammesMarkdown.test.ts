import type { Programme, Programmes } from '~~/shared/types/Common'
import { describe, expect, it, vi } from 'vitest'
import { getProgrammesMarkdown, renderProgrammesMarkdown } from './renderProgrammesMarkdown'

function makeProgramme(overrides: Partial<Programme> = {}): Programme {
  return {
    ch_id: '1',
    main_id: '123',
    title: 'Test Film',
    channel_label: 'NPO 1',
    channel_logo: 'logo',
    start: '20:00',
    end: '22:00',
    ps: '100',
    pe: '200',
    is_passed: false,
    progress: 0,
    ...overrides,
  }
}

function makeProgrammes(overrides: Partial<Programmes> = {}): Programmes {
  return {
    createdAt: 1,
    today: [],
    tomorrow: [],
    log: { message: '', success: true },
    ...overrides,
  }
}

describe('renderProgrammesMarkdown', () => {
  it('renders today and tomorrow listings with title, time, channel and deep links', () => {
    const markdown = renderProgrammesMarkdown(makeProgrammes({
      today: [makeProgramme({ title: 'Film [Vandaag]' })],
      tomorrow: [makeProgramme({ main_id: '456', title: 'Film Morgen', start: '21:00', end: '23:30', channel_label: 'RTL 4' })],
    }))

    expect(markdown).toContain('# Films vandaag en morgen op televisie')
    expect(markdown).toContain('## Films vandaag op televisie')
    expect(markdown).toContain('- 20:00–22:00 · NPO 1 — [Film \\[Vandaag\\]](https://dev.ex-it.nl/?movie=123&ch=1&ps=100&pe=200)')
    expect(markdown).toContain('## Films morgen op televisie')
    expect(markdown).toContain('- 21:00–23:30 · RTL 4 — [Film Morgen](https://dev.ex-it.nl/?movie=456&ch=1&ps=100&pe=200)')
    expect(markdown).not.toContain('descr')
  })

  it('renders an empty section when there are no films', () => {
    const markdown = renderProgrammesMarkdown(makeProgrammes())

    expect(markdown).toContain('_Geen films gevonden._')
  })

  it('renders the Dutch error message on upstream failure', () => {
    const markdown = renderProgrammesMarkdown(makeProgrammes({
      log: { message: 'Film informatie kan niet worden opgehaald, probeer het later opnieuw.', success: false },
    }))

    expect(markdown).toContain('> Film informatie kan niet worden opgehaald, probeer het later opnieuw.')
    expect(markdown).not.toContain('Unable to fetch')
  })
})

describe('getProgrammesMarkdown', () => {
  it('renders the failure state when fetching rejects', async () => {
    const markdown = await getProgrammesMarkdown(vi.fn().mockRejectedValue(new Error('network')))

    expect(markdown).toContain('Film informatie kan niet worden opgehaald, probeer het later opnieuw.')
  })
})
