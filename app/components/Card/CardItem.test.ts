import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'

const CURRENT_TIME = new Date('2024-01-15T12:00:00.000Z')
const CURRENT_EPOCH = 1705320000
const PAST_PE = String(CURRENT_EPOCH - 60)
const FUTURE_PE = String(CURRENT_EPOCH + 60)

let visibilityHandlers: EventListenerOrEventListenerObject[] = []

async function loadCardItem() {
  const { default: CardItem } = await import('./CardItem.vue')
  return CardItem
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

describe('cardItem', () => {
  it('does not apply passed without a pe prop', async () => {
    const CardItem = await loadCardItem()
    const wrapper = mount(CardItem, {
      slots: { default: 'Movie' },
    })

    expect(wrapper.text()).toBe('Movie')
    expect(wrapper.classes()).not.toContain('passed')
  })

  it('does not apply passed when pe is in the future', async () => {
    const CardItem = await loadCardItem()
    const wrapper = mount(CardItem, {
      props: { pe: FUTURE_PE },
      slots: { default: 'Movie' },
    })

    expect(wrapper.classes()).not.toContain('passed')
  })

  it('applies passed after mount when pe is in the past', async () => {
    const CardItem = await loadCardItem()
    const wrapper = mount(CardItem, {
      props: { pe: PAST_PE },
      slots: { default: 'Movie' },
    })

    await wrapper.vm.$nextTick()

    expect(wrapper.classes()).toContain('passed')
  })

  it('does not apply passed during server rendering before mount', async () => {
    const CardItem = await loadCardItem()
    const html = await renderToString(createSSRApp(CardItem, {
      pe: PAST_PE,
    }))

    expect(html).toContain('class="card"')
    expect(html).not.toContain('passed')
  })
})
