import type { Programmes } from '~~/shared/types/Common'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { registerWebMcpTools } from './webmcp'

interface RegisteredTool {
  name: string
  title?: string
  description?: string
  inputSchema?: Record<string, unknown>
  naturalLanguageProperties?: {
    title?: string
    description: string
    inputSchema: Record<string, unknown>
    outputSchema: Record<string, unknown>
  }
  execute: (input: Record<string, unknown>) => unknown
  signal?: AbortSignal
}

const windowWithTools = window as unknown as {
  toolManager?: {
    registerTool: (tool: RegisteredTool, options?: unknown) => unknown
    waitForToolsUntil?: (promise: Promise<unknown>) => void
  }
}

const documentWithTools = document as unknown as {
  modelContext?: {
    registerTool: (tool: RegisteredTool, options?: unknown) => unknown
  }
}

const programmes: Programmes = {
  createdAt: 1,
  today: [
    {
      ch_id: '1',
      main_id: '123',
      ps: '100',
      pe: '200',
      title: 'Today Film',
      channel_label: 'NPO 1',
      channel_logo: 'logo',
      start: '20:00',
      end: '22:00',
      is_passed: false,
      progress: 0,
    },
  ],
  tomorrow: [
    {
      ch_id: '2',
      main_id: '456',
      ps: '300',
      pe: '400',
      title: 'Tomorrow Film',
      channel_label: 'NPO 2',
      channel_logo: 'logo',
      start: '21:00',
      end: '23:00',
      is_passed: false,
      progress: 0,
    },
  ],
  log: { message: '', success: true },
}

afterEach(() => {
  delete windowWithTools.toolManager
  delete documentWithTools.modelContext
})

describe('registerWebMcpTools', () => {
  it('does nothing when no WebMCP API is available', () => {
    expect(() => registerWebMcpTools()).not.toThrow()
  })

  it('registers current-spec tools on window.toolManager', async () => {
    const registerTool = vi.fn().mockResolvedValue(undefined)
    const waitForToolsUntil = vi.fn()
    windowWithTools.toolManager = { registerTool, waitForToolsUntil }
    const navigate = vi.fn()
    const controller = new AbortController()

    registerWebMcpTools({
      fetchProgrammes: vi.fn().mockResolvedValue(programmes),
      navigate,
      signal: controller.signal,
    })

    expect(registerTool).toHaveBeenCalledTimes(2)
    const [getTool, openTool] = registerTool.mock.calls.map(call => call[0] as RegisteredTool)
    expect(getTool?.name).toBe('get_programmes')
    expect(getTool?.signal).toBe(controller.signal)
    expect(getTool?.naturalLanguageProperties?.description).toContain('Dutch television')
    expect(openTool?.name).toBe('open_programme')
    expect(waitForToolsUntil).toHaveBeenCalledTimes(1)

    const result = await getTool!.execute({ day: 'today' })
    expect(result).toEqual({
      today: [
        {
          main_id: '123',
          ch_id: '1',
          ps: '100',
          pe: '200',
          title: 'Today Film',
          channel_label: 'NPO 1',
          start: '20:00',
          end: '22:00',
        },
      ],
      tomorrow: [],
    })

    expect(openTool!.execute({ main_id: '123', ch_id: '1', ps: '100', pe: '200' })).toEqual({
      url: 'https://dev.ex-it.nl/?movie=123&ch=1&ps=100&pe=200',
    })
    expect(navigate).toHaveBeenCalledWith('https://dev.ex-it.nl/?movie=123&ch=1&ps=100&pe=200')
  })

  it('returns an error result when programme fetching fails', async () => {
    const registerTool = vi.fn().mockResolvedValue(undefined)
    windowWithTools.toolManager = { registerTool }

    registerWebMcpTools({
      fetchProgrammes: vi.fn().mockRejectedValue(new Error('network')),
    })

    const getTool = registerTool.mock.calls[0]![0] as RegisteredTool
    await expect(getTool.execute({})).resolves.toEqual({
      today: [],
      tomorrow: [],
      error: 'Unable to fetch programmes',
    })
  })

  it('falls back to document.modelContext with the flat tool shape', () => {
    const registerTool = vi.fn().mockResolvedValue(undefined)
    documentWithTools.modelContext = { registerTool }

    registerWebMcpTools({
      fetchProgrammes: vi.fn().mockResolvedValue(programmes),
    })

    expect(registerTool).toHaveBeenCalledTimes(2)
    const tool = registerTool.mock.calls[0]![0] as RegisteredTool
    expect(tool.name).toBe('get_programmes')
    expect(tool.title).toBe('Get TV movie listings')
    expect(tool.description).toContain('Dutch television')
    expect(tool.inputSchema).toHaveProperty('properties')
    expect(tool.naturalLanguageProperties).toBeUndefined()
  })
})
