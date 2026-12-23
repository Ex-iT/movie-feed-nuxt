const env = (Reflect.get(globalThis, 'process') as { env?: Record<string, string | undefined> } | undefined)?.env ?? {}
const API_URI = env.NUXT_API_URI || 'https://json.tvgids.nl'
const API_VERSION = 'v6'
const ASSET_URI = env.NUXT_ASSET_URI || 'https://tvgidsassets.nl'
const ASSET_VERSION = 'v388'
const ASSET_DIMENSIONS = '40x40'

export const MOVIES_URI = `${API_URI}/${API_VERSION}/movies`
export const DETAIL_URI = `${API_URI}/${API_VERSION}/detail`
export const CHANNEL_LOGO_SRC = `${ASSET_URI}/${ASSET_VERSION}/img/channels/${ASSET_DIMENSIONS}/%s_dark.png`
export const DAY_STARTS_AT = 6 // 06:00 at night the next day
export const CHANNELS: { [key: number]: string } = {
  1: 'NPO 1',
  2: 'NPO 2',
  3: 'NPO 3',
  4: 'RTL 4',
  31: 'RTL 5',
  34: 'Veronica',
  36: 'SBS 6',
  37: 'NET 5',
  46: 'RTL 7',
  91: 'Comedy Central',
  92: 'RTL 8',
  440: 'FOX',
  460: 'SBS 9',
  496: 'Paramount Network',
}
export const EMPTY_IMG = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
export const HALF_HOUR_SEC = 1800
export const DAY_SEC = 86400
export const TICK_TIME = 1e3
export const IMDB_URL = 'https://www.imdb.com/title/'
export const YT_URL = 'https://www.youtube.com/watch?v='
export const SITE_URL = 'https://moviefeed.ex-it.nl'
