import { SITE_URL } from '~/config'

const programmeSchema = {
  type: 'object',
  description: 'An enriched TV movie listing.',
  properties: {
    db_id: { type: 'string', description: 'Legacy identifier.' },
    ps: { type: 'string', description: 'Adjusted start time as a Unix epoch string.' },
    pe: { type: 'string', description: 'Adjusted end time as a Unix epoch string.' },
    ch_id: { type: 'string', description: 'Channel identifier.' },
    title: { type: 'string' },
    descr: { type: 'string', description: 'Synopsis, possibly containing HTML.' },
    rating: { type: 'string' },
    is_type: { type: 'string' },
    subgenre: { type: 'string' },
    tvg_rating: { type: 'string' },
    main_id: { type: 'string', description: 'Movie identifier used by the detail endpoint.' },
    channel_logo: { type: 'string' },
    channel_label: { type: 'string' },
    start: { type: 'string', description: 'Local start time (Europe/Amsterdam), HH:mm.' },
    end: { type: 'string', description: 'Local end time (Europe/Amsterdam), HH:mm.' },
    is_passed: { type: 'boolean' },
    progress: { type: 'number', minimum: 0, maximum: 100 },
  },
  required: ['ps', 'pe', 'ch_id', 'title', 'main_id', 'channel_logo', 'channel_label', 'start', 'end', 'is_passed', 'progress'],
}

const programmesLogSchema = {
  type: 'object',
  properties: {
    message: { type: 'string' },
    success: { type: 'boolean', description: 'False when the upstream TVgids request failed.' },
  },
  required: ['message', 'success'],
}

const genericSchema = {
  type: 'object',
  properties: {
    id: { type: 'integer' },
    title: { type: 'string' },
  },
  additionalProperties: true,
}

const movieDetailsSchema = {
  type: 'object',
  properties: {
    generic: genericSchema,
    metadata: { type: 'object', additionalProperties: true },
    linear: {
      type: 'array',
      description: 'Upcoming linear TV broadcasts.',
      items: {
        type: 'object',
        properties: {
          start: { type: 'integer' },
          end: { type: 'integer' },
          channel: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              logo: { type: 'string' },
            },
            required: ['id', 'name', 'logo'],
          },
        },
        required: ['start', 'end', 'channel'],
      },
    },
  },
  required: ['generic', 'metadata'],
}

const errorSchema = {
  type: 'object',
  properties: {
    statusCode: { type: 'integer' },
    statusMessage: { type: 'string' },
  },
}

export const openApiDocument = {
  openapi: '3.1.0',
  info: {
    title: 'MovieFeed API',
    version: '2.0.0',
    description: 'Public, read-only API for today\'s and tomorrow\'s movies on Dutch television. No authentication is required.',
  },
  servers: [
    { url: SITE_URL, description: 'MovieFeed' },
  ],
  paths: {
    '/api/v1/programmes': {
      get: {
        operationId: 'getProgrammes',
        summary: 'List movies for today and tomorrow',
        description: 'Returns enriched programme listings for today and tomorrow. On a transient upstream failure the response is HTTP 200 with `log.success` set to `false` and `Cache-Control: no-store`.',
        responses: {
          200: {
            description: 'Programme listings',
            headers: {
              'Cache-Control': {
                description: 'SWR caching on success (`s-maxage=120, stale-while-revalidate=120`) or `no-store` on failure.',
                schema: { type: 'string' },
              },
            },
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Programmes' },
              },
            },
          },
        },
      },
    },
    '/api/v1/programmes/{mainId}': {
      get: {
        operationId: 'getProgrammeDetails',
        summary: 'Get movie details',
        parameters: [
          {
            name: 'mainId',
            in: 'path',
            required: true,
            description: 'Numeric movie identifier from the programme list.',
            schema: { type: 'string', pattern: '^[0-9]+$' },
          },
        ],
        responses: {
          200: {
            description: 'Movie details',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/MovieDetails' },
              },
            },
          },
          400: {
            description: 'Missing or invalid programme id',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
          404: {
            description: 'Details not found',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
        },
      },
    },
    '/rss': {
      get: {
        operationId: 'getRssFeed',
        summary: 'RSS 2.0 feed of today\'s movies',
        responses: {
          200: {
            description: 'RSS feed',
            content: {
              'application/rss+xml': {
                schema: { type: 'string' },
              },
            },
          },
        },
      },
    },
    '/api/v1/health': {
      get: {
        operationId: 'getHealth',
        summary: 'Liveness check',
        responses: {
          200: {
            description: 'Service is alive',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Health' },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      Programmes: {
        type: 'object',
        properties: {
          createdAt: { type: 'integer', description: 'Unix epoch seconds.' },
          today: { type: 'array', items: { $ref: '#/components/schemas/Programme' } },
          tomorrow: { type: 'array', items: { $ref: '#/components/schemas/Programme' } },
          log: { $ref: '#/components/schemas/ProgrammesLog' },
        },
        required: ['createdAt', 'today', 'tomorrow', 'log'],
      },
      ProgrammesLog: programmesLogSchema,
      Programme: programmeSchema,
      MovieDetails: movieDetailsSchema,
      Error: errorSchema,
      Health: {
        type: 'object',
        properties: {
          status: { type: 'string' },
          service: { type: 'string' },
        },
        required: ['status', 'service'],
      },
    },
  },
}
