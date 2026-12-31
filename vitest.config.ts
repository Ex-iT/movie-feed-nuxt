import { defineVitestConfig } from '@nuxt/test-utils/config'

export default defineVitestConfig({
  test: {
    environment: 'nuxt',
    maxWorkers: 4,
    // Reuse workers across the small unit-test suite instead of spawning a
    // fresh worker/environment per file (Vitest 5 isolate diagnostic).
    isolate: false,
    include: [
      'app/**/*.test.ts',
      'server/**/*.test.ts',
    ],
  },
})
