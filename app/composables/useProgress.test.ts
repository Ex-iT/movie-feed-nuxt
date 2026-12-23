import type { Programme } from '~~/shared/types/Common'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const CURRENT_TIME = new Date('2024-01-15T12:00:00.000Z')
const CURRENT_EPOCH = 1705320000

let visibilityHandlers: EventListenerOrEventListenerObject[] = []

function createProgramme(overrides: Partial<Programme> = {}): Programme {
  return {
    ps: String(CURRENT_EPOCH - 100),
    pe: String(CURRENT_EPOCH + 900),
    ch_id: '1',
    title: 'Test movie',
    main_id: '1',
    channel_logo: '',
    channel_label: '',
    start: '',
    end: '',
    is_passed: false,
    progress: 0,
    ...overrides,
  }
}

beforeEach(() => {
  vi.resetModules()
  vi.useFakeTimers()
  vi.setSystemTime(CURRENT_TIME)

  visibilityHandlers = []
  const addEventListener = document.addEventListener.bind(document)
  vi.spyOn(document, 'addEventListener').mockImplementation((type, listener, options) => {
    if (type === 'visibilitychange' && listener) {
      visibilityHandlers.push(listener)
    }
    addEventListener(type, listener, options)
  })
})

afterEach(() => {
  for (const handler of visibilityHandlers) {
    document.removeEventListener('visibilitychange', handler)
  }
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('useProgress', () => {
  it('starts inactive with zero progress', async () => {
    const { useProgress } = await import('./useProgress')
    const { progress } = useProgress()

    expect(progress.value).toBe(0)
  })

  it('returns zero before the start time', async () => {
    const { useProgress } = await import('./useProgress')
    const { progress, updateProgress } = useProgress()

    updateProgress(createProgramme({
      ps: String(CURRENT_EPOCH + 100),
      pe: String(CURRENT_EPOCH + 1100),
    }))

    expect(progress.value).toBe(0)
  })

  it('returns zero at or after the end time', async () => {
    const { useProgress } = await import('./useProgress')
    const { progress, updateProgress } = useProgress()

    updateProgress(createProgramme({
      ps: String(CURRENT_EPOCH - 1000),
      pe: String(CURRENT_EPOCH),
    }))

    expect(progress.value).toBe(0)
  })

  it('computes progress during the broadcast window', async () => {
    const { useProgress } = await import('./useProgress')
    const { progress, updateProgress } = useProgress()

    updateProgress(createProgramme({
      ps: String(CURRENT_EPOCH - 100),
      pe: String(CURRENT_EPOCH + 900),
    }))

    expect(progress.value).toBe(10)
  })

  it('returns zero when the programme is already passed', async () => {
    const { useProgress } = await import('./useProgress')
    const { progress, updateProgress } = useProgress()

    updateProgress(createProgramme({
      is_passed: true,
    }))

    expect(progress.value).toBe(0)
  })
})
