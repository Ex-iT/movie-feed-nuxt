import type { Programme, Programmes } from '~~/shared/types/Common'
import getProgrammeUrl from '~/utils/getProgrammeUrl'

type JsonSchema = Record<string, unknown>
type ToolExecute = (input: Record<string, unknown>, context?: { signal?: AbortSignal }) => unknown

interface ToolDefinition {
  name: string
  title?: string
  description?: string
  inputSchema?: JsonSchema
  outputSchema?: JsonSchema
  naturalLanguageProperties?: {
    title?: string
    description: string
    inputSchema: JsonSchema
    outputSchema: JsonSchema
  }
  execute: ToolExecute
  signal?: AbortSignal
}

interface ToolManagerLike {
  registerTool: (tool: ToolDefinition, options?: unknown) => unknown
  waitForToolsUntil?: (promise: Promise<unknown>) => void
}

interface ModelContextLike {
  registerTool: (tool: ToolDefinition, options?: unknown) => unknown
}

export interface WebMcpDependencies {
  fetchProgrammes?: () => Promise<Programmes>
  navigate?: (url: string) => void
  signal?: AbortSignal
}

interface CompactProgramme {
  main_id: string
  ch_id: string
  ps: string
  pe: string
  title: string
  channel_label: string
  start: string
  end: string
}

const DAY_VALUES = ['today', 'tomorrow', 'both'] as const

const compactProgrammeSchema: JsonSchema = {
  type: 'object',
  properties: {
    main_id: { type: 'string' },
    ch_id: { type: 'string' },
    ps: { type: 'string' },
    pe: { type: 'string' },
    title: { type: 'string' },
    channel_label: { type: 'string' },
    start: { type: 'string' },
    end: { type: 'string' },
  },
  required: ['main_id', 'ch_id', 'ps', 'pe', 'title', 'channel_label', 'start', 'end'],
}

const getProgrammesInputSchema: JsonSchema = {
  type: 'object',
  properties: {
    day: {
      type: 'string',
      enum: [...DAY_VALUES],
      description: 'Which day of listings to return. Defaults to both.',
    },
  },
  additionalProperties: false,
}

const getProgrammesOutputSchema: JsonSchema = {
  type: 'object',
  properties: {
    today: { type: 'array', items: compactProgrammeSchema },
    tomorrow: { type: 'array', items: compactProgrammeSchema },
    error: { type: 'string' },
  },
  required: ['today', 'tomorrow'],
}

const openProgrammeInputSchema: JsonSchema = {
  type: 'object',
  properties: {
    main_id: { type: 'string', description: 'Movie identifier from a programme listing.' },
    ch_id: { type: 'string', description: 'Channel identifier.' },
    ps: { type: 'string', description: 'Start time as a Unix epoch string.' },
    pe: { type: 'string', description: 'End time as a Unix epoch string.' },
  },
  required: ['main_id', 'ch_id', 'ps', 'pe'],
  additionalProperties: false,
}

const openProgrammeOutputSchema: JsonSchema = {
  type: 'object',
  properties: {
    url: { type: 'string' },
  },
  required: ['url'],
}

function compactProgramme(programme: Programme): CompactProgramme {
  return {
    main_id: programme.main_id,
    ch_id: programme.ch_id,
    ps: programme.ps,
    pe: programme.pe,
    title: programme.title,
    channel_label: programme.channel_label,
    start: programme.start,
    end: programme.end,
  }
}

export function registerWebMcpTools(deps: WebMcpDependencies = {}): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return
  }

  const toolManager = (window as unknown as { toolManager?: ToolManagerLike }).toolManager
  const modelContext = (document as unknown as { modelContext?: ModelContextLike }).modelContext
  if (!toolManager?.registerTool && !modelContext?.registerTool) {
    return
  }

  const fetchProgrammes = deps.fetchProgrammes ?? (() => $fetch<Programmes>('/api/v1/programmes'))
  const navigate = deps.navigate ?? ((url: string) => {
    window.location.assign(url)
  })

  const executeGetProgrammes: ToolExecute = async (input) => {
    const day = typeof input.day === 'string' && (DAY_VALUES as readonly string[]).includes(input.day)
      ? input.day
      : 'both'

    try {
      const data = await fetchProgrammes()
      if (!data.log.success) {
        return {
          today: [],
          tomorrow: [],
          error: data.log.message || 'Unable to fetch programmes',
        }
      }

      return {
        today: day === 'tomorrow' ? [] : data.today.map(compactProgramme),
        tomorrow: day === 'today' ? [] : data.tomorrow.map(compactProgramme),
      }
    }
    catch {
      return {
        today: [],
        tomorrow: [],
        error: 'Unable to fetch programmes',
      }
    }
  }

  const executeOpenProgramme: ToolExecute = (input) => {
    const values = Object.fromEntries(
      (['main_id', 'ch_id', 'ps', 'pe'] as const).map((key) => {
        const value = input[key]
        if (typeof value !== 'string' || !value) {
          throw new Error(`Missing ${key}`)
        }
        return [key, value]
      }),
    ) as Record<'main_id' | 'ch_id' | 'ps' | 'pe', string>

    const url = getProgrammeUrl(values)
    navigate(url)
    return { url }
  }

  const description = 'Get today\'s and tomorrow\'s film listings on Dutch television.'
  const openDescription = 'Open a MovieFeed film detail modal using a programme from the listings.'

  const getProgrammesTool: ToolDefinition = {
    name: 'get_programmes',
    signal: deps.signal,
    naturalLanguageProperties: {
      title: 'Get TV movie listings',
      description,
      inputSchema: getProgrammesInputSchema,
      outputSchema: getProgrammesOutputSchema,
    },
    execute: executeGetProgrammes,
  }

  const openProgrammeTool: ToolDefinition = {
    name: 'open_programme',
    signal: deps.signal,
    naturalLanguageProperties: {
      title: 'Open a TV movie',
      description: openDescription,
      inputSchema: openProgrammeInputSchema,
      outputSchema: openProgrammeOutputSchema,
    },
    execute: executeOpenProgramme,
  }

  const legacyGetProgrammesTool: ToolDefinition = {
    name: 'get_programmes',
    title: 'Get TV movie listings',
    description,
    inputSchema: getProgrammesInputSchema,
    execute: executeGetProgrammes,
    signal: deps.signal,
  }

  const legacyOpenProgrammeTool: ToolDefinition = {
    name: 'open_programme',
    title: 'Open a TV movie',
    description: openDescription,
    inputSchema: openProgrammeInputSchema,
    execute: executeOpenProgramme,
    signal: deps.signal,
  }

  const registrations: Promise<unknown>[] = []

  const register = (tool: ToolDefinition) => {
    try {
      const result = toolManager?.registerTool
        ? toolManager.registerTool(tool, { signal: deps.signal })
        : modelContext!.registerTool(tool, { signal: deps.signal })
      registrations.push(Promise.resolve(result).catch(() => undefined))
    }
    catch {
      // Ignore registration failures from unsupported or experimental implementations.
    }
  }

  if (toolManager?.registerTool) {
    register(getProgrammesTool)
    register(openProgrammeTool)
  }
  else if (modelContext?.registerTool) {
    register(legacyGetProgrammesTool)
    register(legacyOpenProgrammeTool)
  }

  if (toolManager?.waitForToolsUntil && registrations.length) {
    try {
      toolManager.waitForToolsUntil(Promise.all(registrations).then(() => undefined))
    }
    catch {
      // Ignore readiness hook failures.
    }
  }
}
