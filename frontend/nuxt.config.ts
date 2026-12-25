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
        { name: 'description', content: 'فروشگاه لوازم کوهنوردی و کمپ، با یک روز کوهنوردی سه‌بعدی از روی عکس‌های واقعی.' },
        { name: 'theme-color', content: '#06272e' },
        ...(demo ? [{ name: 'claude:search', content: 'نمونهٔ فروشگاه لوازم کوهنوردی سامیت تریل با صفحهٔ اصلی، فروشگاه، محصول، مقایسه، پرداخت آزمایشی و وبلاگ. بازدیدکننده با اسکرول یک روز کوهنوردی را در صحنه‌های سه‌بعدیِ ساخته‌شده از عکس واقعی می‌بیند، محصول‌ها را جستجو و نشان می‌کند، کفش و صندلی را سه‌بعدی می‌چرخاند و سبد خرید پر می‌کند. پنل مدیریت آزمایشی هم دارد: داشبورد فروش، سفارش‌ها، ویرایش کالا و ساختن نمای سه‌بعدی از عکس. Mountaineering gear store demo with a 3D scroll story and an admin panel.' }] : []),
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: demo ? './icon.svg' : '/icon.svg' }],
    },
  },
  css: [
    '@fontsource-variable/vazirmatn/wght.css',
    '@fontsource/alexandria/arabic-300.css',
    '@fontsource/alexandria/arabic-700.css',
    '~/assets/css/tokens.css',
    '~/assets/css/base.css',
  ],
  router: { options: { hashMode: demo } },
  runtimeConfig: {
    /** Where Django listens, as seen from the Node server. Override with NUXT_API_ORIGIN. */
    apiOrigin: 'http://127.0.0.1:8000',
    public: { demo },
  },
  // the panel is for signed-in staff only, so rendering it on the server gains nothing
  routeRules: { '/panel/**': { ssr: false } },
  experimental: { appManifest: !demo },
  compatibilityDate: '2026-12-01',
  // plain file names, because some static hosts refuse the dots in a catch-all page's name
  vite: { $client: { build: { rolldownOptions: { output: { assetFileNames: 'build/[hash][extname]' } } } } },
  typescript: { strict: true },
  telemetry: false,
  eslint: { config: { stylistic: true } },
})
