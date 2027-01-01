/** `NUXT_PUBLIC_DEMO=true` builds a static preview that needs no backend and works from any web folder. */
const demo = process.env.NUXT_PUBLIC_DEMO === 'true'

export default defineNuxtConfig({
  modules: ['@pinia/nuxt', '@nuxt/eslint'],
  ssr: !demo,
  components: [{ path: '~/components', pathPrefix: false }],
  devtools: { enabled: false },
  app: {
    cdnURL: demo ? './' : '',
    buildAssetsDir: 'build/',
    head: {
      htmlAttrs: { lang: 'fa', dir: 'rtl' },
      title: 'سامیت تریل، فروشگاه کوهنوردی',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'فروشگاه لوازم کوهنوردی و کمپ: کوله، کفش، چادر، کیسه‌خواب و طناب.' },
        { name: 'theme-color', content: '#1a2a1c' },
        ...(demo ? [{ name: 'claude:search', content: 'نمونهٔ فروشگاه لوازم کوهنوردی سامیت تریل با صفحهٔ اصلی، فروشگاه، محصول، مقایسه، پرداخت آزمایشی، وبلاگ و پنل مدیریت. در صفحهٔ اصلی با اسکرول، دوربین در پنج صحنهٔ سه‌بعدی از صبح تا غروب جلو می‌رود. بعضی کالاها را می‌شود چرخاند.' }] : []),
      ],
      link: [{ rel: 'icon', type: 'image/png', href: demo ? './icon.png' : '/icon.png' }],
    },
  },
  css: [
    '@fontsource-variable/vazirmatn/wght.css',
    '~/assets/css/tokens.css',
    '~/assets/css/base.css',
    '~/assets/css/controls.css',
    '~/assets/css/motion.css',
  ],
  router: { options: { hashMode: demo } },
  runtimeConfig: {
    /** Where Django listens, as seen from the Node server. Override with NUXT_API_ORIGIN. */
    apiOrigin: 'http://127.0.0.1:8000',
    public: {
      demo,
      /** How to reach the shop, for the footer. Each has its own variable, such as NUXT_PUBLIC_SHOP_PHONE; what is empty is not shown. */
      shop: demo
        ? { phone: '021 12345678', email: 'info@example.com', hours: 'شنبه تا پنجشنبه، ۹ تا ۱۸', map: 'https://www.openstreetmap.org/#map=13/35.8840/51.4190', instagram: '', telegram: '', enamad: '', samandehi: '' }
        : { phone: '', email: '', hours: '', map: '', instagram: '', telegram: '', enamad: '', samandehi: '' },
    },
  },
  // the panel is for signed-in staff only, so rendering it on the server gains nothing
  routeRules: {
    '/panel/**': { ssr: false },
    // the site's own pictures and scenes. Files in build/ have a new name when they change, these do not
    ...Object.fromEntries(demo ? [] : ['/brand/**', '/journey/**', '/scenes/**'].map(path => [path, { headers: { 'cache-control': 'public, max-age=86400, stale-while-revalidate=604800' } }])),
    // no other site may show the shop in a frame, move its base address or learn which page one came from, and a browser may not guess the type of a file
    ...(demo ? {} : { '/**': { headers: { 'x-frame-options': 'DENY', 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'content-security-policy': 'base-uri \'self\'; object-src \'none\'; frame-ancestors \'none\'' } } }),
  },
  experimental: { appManifest: !demo },
  compatibilityDate: '2026-12-01',
  nitro: demo
    ? {}
    : {
        // one process for each processor core; NITRO_CLUSTER_WORKERS sets another number
        preset: 'node-cluster',
        // scripts, styles and models are kept packed beside the originals, so no request waits for it
        compressPublicAssets: true,
      },
  // plain file names, because some static hosts refuse the dots in a catch-all page's name
  vite: { $client: { build: { rolldownOptions: { output: { assetFileNames: 'build/[hash][extname]' } } } } },
  typescript: { strict: true },
  telemetry: false,
  eslint: { config: { stylistic: true } },
})
