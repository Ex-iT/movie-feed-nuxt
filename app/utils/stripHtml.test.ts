import { describe, expect, it } from 'vitest'
import stripHtml from './stripHtml'

describe('stripHtml', () => {
  it('removes HTML tags', () => {
    expect(stripHtml('<p>Hello <b>world</b></p>')).toBe('Hello world')
  })

  it('removes tags with attributes', () => {
    expect(stripHtml('<a href="https://example.com">link</a>')).toBe('link')
  })

  it('returns the input unchanged when there are no tags', () => {
    expect(stripHtml('plain text')).toBe('plain text')
  })

  it('returns an empty string for empty input', () => {
    expect(stripHtml('')).toBe('')
  })
})
