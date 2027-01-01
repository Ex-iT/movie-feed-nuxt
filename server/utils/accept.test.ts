import { describe, expect, it } from 'vitest'
import { prefersMarkdown } from './accept'

describe('prefersMarkdown', () => {
  it.each([
    [undefined, false],
    ['', false],
    ['text/html', false],
    ['text/html, application/xhtml+xml, */*', false],
    ['*/*', false],
    ['text/markdown', true],
    ['text/markdown, text/html;q=0.9', true],
    ['text/html, text/markdown;q=0.5', false],
    ['text/markdown;q=0', false],
    ['TEXT/MARKDOWN', true],
    ['text/markdown; q=0.8, text/html; q=0.8', true],
    ['text/markdown;q=oops', false],
    ['text/markdown;q=0.5, */*', false],
  ])('handles Accept header %j -> %s', (header, expected) => {
    expect(prefersMarkdown(header)).toBe(expected)
  })
})
