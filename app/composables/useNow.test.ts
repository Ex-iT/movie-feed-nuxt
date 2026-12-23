import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TICK_TIME } from '~/config'

const INITIAL_TIME = new Date('2024-01-15T11:30:00.500Z')
const INITIAL_EPOCH = 1705318201

let hiddenValue = false
let hiddenDescriptor: PropertyDescriptor | undefined
let visibilityHandlers: EventListenerOrEventListenerObject[] = []
let rafCallbacks = new Map<number, FrameRequestCallback>()
let nextRafId = 0

function runRaf() {
  const callbacks = [...rafCallbacks.values()]
  rafCallbacks.clear()
  for (const callback of callbacks) {
    callback(0)
  }
}

function setHidden(hidden: boolean) {
  hiddenValue = hidden
}

function dispatchVisibilityChange() {
  document.dispatchEvent(new Event('visibilitychange'))
}

beforeEach(() => {
  vi.resetModules()
  vi.useFakeTimers()
  vi.setSystemTime(INITIAL_TIME)

  hiddenDescriptor = Object.getOwnPropertyDescriptor(document, 'hidden')
  hiddenValue = false
  Object.defineProperty(document, 'hidden', {
    configurable: true,
    get: () => hiddenValue,
  })

  visibilityHandlers = []
  const addEventListener = document.addEventListener.bind(document)
  vi.spyOn(document, 'addEventListener').mockImplementation((type, listener, options) => {
    if (type === 'visibilitychange' && listener) {
      visibilityHandlers.push(listener)
    }
    addEventListener(type, listener, options)
  })

  rafCallbacks = new Map()
  nextRafId = 0
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
    const id = ++nextRafId
    rafCallbacks.set(id, callback)
    return id
  })
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
    rafCallbacks.delete(id)
  })
})

afterEach(() => {
  for (const handler of visibilityHandlers) {
    document.removeEventListener('visibilitychange', handler)
  }
  if (hiddenDescriptor) {
    Object.defineProperty(document, 'hidden', hiddenDescriptor)
  }
  else {
    Reflect.deleteProperty(document, 'hidden')
  }
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('useNow', () => {
  it('initializes with the current epoch in seconds', async () => {
    const { useNow } = await import('./useNow')

    const now = useNow()

    expect(now.value).toBe(INITIAL_EPOCH)
  })

  it('advances after a timeout followed by an animation frame', async () => {
    const { useNow } = await import('./useNow')
    const now = useNow()

    expect(now.value).toBe(INITIAL_EPOCH)

    vi.advanceTimersByTime(TICK_TIME)
    expect(now.value).toBe(INITIAL_EPOCH)
    expect(rafCallbacks.size).toBe(1)

    runRaf()
    expect(now.value).toBe(INITIAL_EPOCH + 1)

    vi.advanceTimersByTime(TICK_TIME)
    runRaf()
    expect(now.value).toBe(INITIAL_EPOCH + 2)
  })

  it('pauses when the document becomes hidden and resumes when visible', async () => {
    const { useNow } = await import('./useNow')
    const now = useNow()

    expect(now.value).toBe(INITIAL_EPOCH)
    expect(vi.getTimerCount()).toBe(1)

    setHidden(true)
    dispatchVisibilityChange()

    expect(vi.getTimerCount()).toBe(0)
    vi.advanceTimersByTime(TICK_TIME * 5)
    runRaf()
    expect(now.value).toBe(INITIAL_EPOCH)

    setHidden(false)
    dispatchVisibilityChange()

    expect(now.value).toBe(INITIAL_EPOCH + 5)
    expect(vi.getTimerCount()).toBe(1)

    vi.advanceTimersByTime(TICK_TIME)
    runRaf()
    expect(now.value).toBe(INITIAL_EPOCH + 6)
  })
})
