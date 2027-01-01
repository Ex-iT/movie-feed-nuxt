import type { Programme, Programmes } from '~~/shared/types/Common'
import { SITE_URL } from '~/config'
import getProgrammeUrl from '~/utils/getProgrammeUrl'

const ERROR_MESSAGE = 'Film informatie kan niet worden opgehaald, probeer het later opnieuw.'

function escapeMarkdown(value: string): string {
  return value.replace(/[\\[\]()*_`]/g, '\\$&')
}

function renderProgramme(programme: Programme): string {
  const title = escapeMarkdown(programme.title || 'Zonder titel')
  const channel = programme.channel_label || 'Onbekende zender'
  return `- ${programme.start}–${programme.end} · ${channel} — [${title}](${getProgrammeUrl(programme)})`
}

function renderSection(title: string, programmes: Programme[]): string[] {
  if (!programmes.length) {
    return [`## ${title}`, '', '_Geen films gevonden._', '']
  }
  return [`## ${title}`, '', ...programmes.map(renderProgramme), '']
}

export function renderProgrammesMarkdown(data: Programmes): string {
  const lines = [
    '# Films vandaag en morgen op televisie',
    '',
    `Overzicht van de films van vandaag en morgen op de Nederlandse televisie. Meer informatie op [MovieFeed](${SITE_URL}/).`,
    '',
  ]

  if (!data.log.success) {
    lines.push(`> ${data.log.message || ERROR_MESSAGE}`, '')
    return lines.join('\n')
  }

  lines.push(
    ...renderSection('Films vandaag op televisie', data.today),
    ...renderSection('Films morgen op televisie', data.tomorrow),
  )

  return lines.join('\n')
}

export async function getProgrammesMarkdown(
  fetchProgrammes: () => Promise<Programmes>,
): Promise<string> {
  try {
    return renderProgrammesMarkdown(await fetchProgrammes())
  }
  catch {
    return renderProgrammesMarkdown({
      createdAt: Math.floor(Date.now() / 1000),
      today: [],
      tomorrow: [],
      log: { message: ERROR_MESSAGE, success: false },
    })
  }
}
