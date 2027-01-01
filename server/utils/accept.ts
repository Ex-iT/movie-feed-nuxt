interface MediaRange {
  type: string
  q: number
}

function parseAcceptHeader(header: string | undefined): MediaRange[] {
  if (!header) {
    return []
  }

  const ranges: MediaRange[] = []
  for (const part of header.split(',')) {
    const [rawType, ...params] = part.split(';')
    const type = rawType?.trim().toLowerCase()
    if (!type) {
      continue
    }

    let q = 1
    let valid = true
    for (const param of params) {
      const [rawKey, rawValue] = param.split('=')
      if (rawKey?.trim().toLowerCase() !== 'q') {
        continue
      }
      const parsed = Number.parseFloat(rawValue?.trim() ?? '')
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1) {
        valid = false
        break
      }
      q = parsed
    }

    if (!valid || q <= 0) {
      continue
    }

    ranges.push({ type, q })
  }

  return ranges
}

function maxQuality(ranges: MediaRange[], types: string[]): number | undefined {
  const matches = ranges.filter(range => types.includes(range.type))
  if (!matches.length) {
    return undefined
  }
  return Math.max(...matches.map(range => range.q))
}

export function prefersMarkdown(acceptHeader: string | undefined): boolean {
  const ranges = parseAcceptHeader(acceptHeader)
  const markdownQuality = maxQuality(ranges, ['text/markdown'])
  if (markdownQuality === undefined) {
    return false
  }

  const explicitHtmlQuality = maxQuality(ranges, ['text/html', 'application/xhtml+xml'])
  const wildcardHtmlQuality = maxQuality(ranges, ['text/*', '*/*'])
  const htmlQuality = explicitHtmlQuality ?? wildcardHtmlQuality ?? 0

  return markdownQuality >= htmlQuality
}
