// GET /ads.txt: penjual iklan resmi site ini (AdSense). 404 bila site belum
// memakai AdSense, agar crawler tidak menganggap ada penjual yang sah.
import { renderAdsTxt } from '@framework/core'
import { defineEventHandler, setResponseStatus } from 'nuxt/server'
import { setPublicCache } from '../utils/cache-control'

export default defineEventHandler((event) => {
  const body = renderAdsTxt(event.context.site?.settings.ads.adsense?.client)
  const status = body === null ? 404 : 200
  setResponseStatus(event, status)
  event.res.headers.set('content-type', 'text/plain; charset=utf-8')
  setPublicCache(event, status)
  return body ?? ''
})
