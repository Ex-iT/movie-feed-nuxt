import { DAY_SEC, HALF_HOUR_SEC } from './app/config'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-08-16',
  devtools: { enabled: false },
  telemetry: false,

  app: {
    head: {
      title: 'Films vandaag op de Nederlandse Televisie - MovieFeed',
      htmlAttrs: {
        lang: 'nl',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'Overzicht van de films van vandaag en morgen op TV',
        },
        {
          name: 'theme-color',
          content: '#000000',
        },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        {
          rel: 'preconnect',
          href: 'https://tvgidsassets.nl',
        },
        {
          rel: 'manifest',
          href: '/manifest.json',
        },
        {
          rel: 'alternate',
          type: 'application/rss+xml',
          title: 'MovieFeed RSS',
          href: '/rss',
        },
      ],
    },
  },

  css: ['@/assets/css/tokens.css', '@/assets/css/main.css'],

  features: {
    // Inline the global CSS (tokens + main) into the SSR head to remove the
    // render-blocking entry stylesheet request.
    inlineStyles: true,
  },

  modules: ['@vite-pwa/nuxt'],

  pwa: {
    // Reuse public/manifest.json instead of generating a second manifest.
    manifest: false,
    registerType: 'autoUpdate',
    strategies: 'generateSW',
    generateSW: {
      globPatterns: ['**/*.{js,css,json,ico,png,svg,jpg,webp}'],
      // SSR HTML is never precached; keep navigations network-only.
      navigateFallback: null,
      skipWaiting: true,
      clientsClaim: true,
      cleanupOutdatedCaches: true,
    },
  },

  nitro: {
    // Use runtime Cache-Control headers (s-maxage + stale-while-revalidate)
    // for routeRules cache/swr on Vercel instead of legacy ISR mapping, which
    // otherwise emits ISR routes with expiration: false (never revalidate).
    future: {
      nativeSWR: true,
    },
    devStorage: {
      cache: {
        driver: 'memory',
      },
    },
  },

  routeRules: {
    '/**': {
      headers: {
        'Permissions-Policy': 'camera=(), display-capture=(), fullscreen=(), geolocation=(), microphone=()',
      },
    },
    '/': { headers: { 'Cache-Control': 'no-store, max-age=0' } },
    '/rss': { swr: HALF_HOUR_SEC, headers: { 'content-type': 'application/rss+xml; charset=utf-8' } },
    '/api/v1/programmes': { cache: { swr: true, maxAge: 120, staleMaxAge: 120 } },
    '/api/v1/programmes/**': { swr: DAY_SEC },
    '/_nuxt/**': { headers: { 'Cache-Control': 'public, max-age=31536000, immutable' } },
    '/assets/**': { headers: { 'Cache-Control': 'public, max-age=0, must-revalidate' } },
  },

  typescript: {
    typeCheck: true,
    strict: true,
  },
})
