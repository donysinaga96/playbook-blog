// GET /manifest.webmanifest: web app manifest site ini (ikon 192/512/maskable,
// warna). Hanya site yang punya brand.json (ADR-016); site lain 404, sama
// seperti sebelum ada route ini.
import { defineEventHandler, setResponseStatus } from 'nuxt/server'
import { setPublicCache } from '../utils/cache-control'
import { siteManifest } from '../utils/site-brand'

export default defineEventHandler(async (event) => {
  const site = event.context.site
  const manifest = site
    ? await siteManifest({ code: site.code, name: site.name, tagline: site.settings.tagline ?? null }, site.defaultLocale.split('-')[0] ?? 'id', event.context.requestId)
    : null
  if (!manifest) {
    setResponseStatus(event, 404)
    event.res.headers.set('content-type', 'text/plain; charset=utf-8')
    event.res.headers.set('cache-control', 'no-store')
    return 'Tidak ditemukan.\n'
  }
  event.res.headers.set('content-type', 'application/manifest+json; charset=utf-8')
  setPublicCache(event, 200)
  return JSON.stringify(manifest)
})
