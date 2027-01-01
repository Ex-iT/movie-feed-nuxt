import { createHash } from 'node:crypto'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { SKILL_MARKDOWN } from '~~/server/agent-skills/movie-feed-programmes'

const mocks = vi.hoisted(() => ({
  setResponseHeader: vi.fn(),
}))

interface SkillIndex {
  $schema: string
  skills: Array<{
    name: string
    type: string
    description: string
    url: string
    digest: string
  }>
}

let indexHandler: (event: unknown) => SkillIndex
let skillHandler: (event: unknown) => string

beforeAll(async () => {
  vi.stubGlobal('defineEventHandler', (fn: unknown) => fn)
  vi.stubGlobal('setResponseHeader', mocks.setResponseHeader)
  const indexMod = await import('./index.json.get')
  const skillMod = await import('./movie-feed-programmes/SKILL.md.get')
  indexHandler = indexMod.default as unknown as typeof indexHandler
  skillHandler = skillMod.default as unknown as typeof skillHandler
})

beforeEach(() => {
  mocks.setResponseHeader.mockReset()
})

describe('agent-skills discovery', () => {
  it('serves the index with a matching SHA-256 digest', () => {
    const event = {}
    const index = indexHandler(event)
    const skill = index.skills[0]!
    const expectedDigest = createHash('sha256').update(SKILL_MARKDOWN, 'utf8').digest('hex')

    expect(index.$schema).toBe('https://schemas.agentskills.io/discovery/0.2.0/schema.json')
    expect(skill.name).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    expect(skill.type).toBe('skill-md')
    expect(skill.url).toBe('https://dev.ex-it.nl/.well-known/agent-skills/movie-feed-programmes/SKILL.md')
    expect(skill.digest).toBe(`sha256:${expectedDigest}`)
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Content-Type', 'application/json; charset=utf-8')
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Access-Control-Allow-Origin', '*')
  })

  it('serves the exact markdown artifact used for the digest', () => {
    const event = {}
    const markdown = skillHandler(event)

    expect(markdown).toBe(SKILL_MARKDOWN)
    expect(markdown.startsWith('# MovieFeed Programmes')).toBe(true)
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Content-Type', 'text/markdown; charset=utf-8')
    expect(mocks.setResponseHeader).toHaveBeenCalledWith(event, 'Cache-Control', 'public, max-age=3600')
  })
})
