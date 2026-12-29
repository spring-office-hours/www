// https://nuxt.com/docs/api/configuration/nuxt-config
import { copyFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

// Nitro rewrites raw imports inside node_modules to package specifiers.
// Stage the two binary assets outside node_modules for the Netlify bundle.
const cardAssets = fileURLToPath(new URL('./.cache/share-card/', import.meta.url))
mkdirSync(cardAssets, { recursive: true })
for (const asset of ['@resvg/resvg-wasm/index_bg.wasm', '@fontsource/dm-sans/files/dm-sans-latin-800-normal.woff']) {
  copyFileSync(new URL('./node_modules/' + asset, import.meta.url), cardAssets + asset.split('/').pop())
}

export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
  },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Spring Office Hours',
      titleTemplate: '%s | Spring Office Hours',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'Spring Office Hours - A podcast about Spring Framework, Spring Boot, and the Java ecosystem with Dan Vega and DaShaun Carter',
        },
        { name: 'theme-color', content: '#16a34a' },
        { property: 'og:site_name', content: 'Spring Office Hours' },
        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: 'en_US' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:site', content: '@therealdanvega' },
        { property: 'og:image', content: 'https://springofficehours.io/og-image.png' },
        { name: 'twitter:image', content: 'https://springofficehours.io/og-image.png' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
      ],
      link: [
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
        { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
      ],
    },
  },

  runtimeConfig: {
    transistorApiKey: process.env.TRANSISTOR_API_KEY,
    transistorShowId: process.env.TRANSISTOR_SHOW_ID,
    githubToken: process.env.GITHUB_TOKEN,
    githubDiscussionsCategory: process.env.GITHUB_DISCUSSIONS_CATEGORY || 'Q&A',
    potluckDryRun: process.env.POTLUCK_DRY_RUN,
    public: {
      siteUrl: process.env.SITE_URL || 'https://springofficehours.io',
      githubDiscussionsRepo: process.env.GITHUB_DISCUSSIONS_REPO || 'spring-office-hours/www',
    },
  },

  nitro: {
    preset: 'netlify',
    serverAssets: [
      { baseName: 'content', dir: '../content' },
      { baseName: 'hosts', dir: '../public/images/avatars', pattern: '*_avatar.png' },
      { baseName: 'card', dir: cardAssets },
    ],
  },

  routeRules: {
    '/api/**': { cors: true },
    '/ask': { redirect: '/potluck#ask' },
  },
})
