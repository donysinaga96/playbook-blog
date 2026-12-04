import { describe, expect, it } from 'vitest'
import { createLayeredMediaStorage, createMediaStorageFromEnv, createS3MediaStorage } from './s3-storage'
import type { MediaStorage } from './local-storage'

function createMemoryFetch() {
  const store = new Map<string, { body: Uint8Array; contentType: string }>()
  const requests: Array<{ method: string; url: string; headers: Record<string, string> }> = []

  const fetchMock: typeof globalThis.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
    const method = init?.method ?? 'GET'
    const headers: Record<string, string> = {}
    if (init?.headers && !(init.headers instanceof Headers) && !Array.isArray(init.headers)) {
      for (const [k, v] of Object.entries(init.headers)) headers[k.toLowerCase()] = String(v)
    }
    requests.push({ method, url, headers })

    if (method === 'PUT') {
      const bytes = init?.body ? new Uint8Array(init.body as Uint8Array) : new Uint8Array()
      store.set(url, { body: bytes, contentType: headers['content-type'] ?? 'application/octet-stream' })
      return new Response(null, { status: 200 })
    }
    if (method === 'GET') {
      const hit = store.get(url)
      if (!hit) return new Response('Not Found', { status: 404 })
      return new Response(Buffer.from(hit.body), {
        status: 200,
        headers: { 'content-type': hit.contentType, 'content-length': String(hit.body.byteLength) },
      })
    }
    if (method === 'HEAD') {
      const hit = store.get(url)
      if (!hit) return new Response(null, { status: 404 })
      return new Response(null, {
        status: 200,
        headers: { 'content-length': String(hit.body.byteLength) },
      })
    }
    if (method === 'DELETE') {
      store.delete(url)
      return new Response(null, { status: 204 })
    }
    return new Response(null, { status: 405 })
  }

  return { fetchMock, store, requests }
}

describe('storage media S3 / Cloudflare R2', () => {
  it('put, read, size, delete dengan tanda tangan SigV4 dan prefix', async () => {
    const { fetchMock, requests } = createMemoryFetch()
    const storage = createS3MediaStorage({
      endpoint: 'https://acc123.r2.cloudflarestorage.com',
      bucket: 'blog-backup',
      accessKeyId: 'AKIA_TEST',
      secretAccessKey: 'SECRET_TEST',
      prefix: 'media',
      fetch: fetchMock,
      now: () => new Date('2026-12-04T08:00:00Z'),
    })

    const key = 'beritakonoha/2026/12/sample.webp'
    const payload = new Uint8Array([82, 73, 70, 70, 1, 2, 3, 4])

    await storage.put(key, payload)
    expect(requests[0]?.method).toBe('PUT')
    expect(requests[0]?.url).toBe('https://acc123.r2.cloudflarestorage.com/blog-backup/media/beritakonoha/2026/12/sample.webp')
    expect(requests[0]?.headers['content-type']).toBe('image/webp')
    expect(requests[0]?.headers['x-amz-date']).toBe('20261204T080000Z')
    expect(requests[0]?.headers['authorization']).toMatch(/^AWS4-HMAC-SHA256 Credential=AKIA_TEST\/20261204\/auto\/s3\/aws4_request, SignedHeaders=.*, Signature=[0-9a-f]{64}$/)

    expect(await storage.size(key)).toBe(8)
    expect(await storage.read(key)).toEqual(payload)

    await storage.delete(key)
    expect(await storage.read(key)).toBeNull()
    expect(await storage.size(key)).toBeNull()
  })

  it.each(['../luar.png', 'uji/../../luar.png', 'uji//a.png', '/abs/a.png', 'satu-segmen.png', 'uji/a b.png'])('menolak key %j', async (key) => {
    const { fetchMock } = createMemoryFetch()
    const storage = createS3MediaStorage({
      endpoint: 'https://acc123.r2.cloudflarestorage.com',
      bucket: 'blog-backup',
      accessKeyId: 'AKIA_TEST',
      secretAccessKey: 'SECRET_TEST',
      fetch: fetchMock,
    })
    await expect(storage.put(key, new Uint8Array([1]))).rejects.toThrow(/storage_key tidak valid/)
    await expect(storage.read(key)).rejects.toThrow(/storage_key tidak valid/)
  })

  it('layered storage: menulis ke primary dan fallback baca dari disk lokal untuk file lama', async () => {
    const primaryMap = new Map<string, Uint8Array>()
    const fallbackMap = new Map<string, Uint8Array>([['beritakonoha/brand/logo.png', new Uint8Array([9, 8, 7])]])
    const wrap = (map: Map<string, Uint8Array>): MediaStorage => ({
      async put(k, d) { map.set(k, d) },
      async read(k) { return map.get(k) ?? null },
      async size(k) { return map.get(k)?.byteLength ?? null },
      async delete(k) { map.delete(k) },
    })

    const layered = createLayeredMediaStorage(wrap(primaryMap), wrap(fallbackMap))
    expect(await layered.read('beritakonoha/brand/logo.png')).toEqual(new Uint8Array([9, 8, 7]))
    expect(await layered.size('beritakonoha/brand/logo.png')).toBe(3)

    await layered.put('beritakonoha/2026/12/baru.webp', new Uint8Array([1, 2]))
    expect(primaryMap.has('beritakonoha/2026/12/baru.webp')).toBe(true)
    expect(fallbackMap.has('beritakonoha/2026/12/baru.webp')).toBe(false)

    await layered.delete('beritakonoha/brand/logo.png')
    expect(fallbackMap.has('beritakonoha/brand/logo.png')).toBe(false)
  })

  it('createMediaStorageFromEnv mengembalikan null bila env kosong, dan memilih R2 bila kredensial lengkap (termasuk saat MEDIA_R2_* string kosong dari compose)', () => {
    expect(createMediaStorageFromEnv({})).toBeNull()
    expect(createMediaStorageFromEnv({ MEDIA_DIR: '/tmp/media-test' })).not.toBeNull()
    expect(
      createMediaStorageFromEnv({
        MEDIA_R2_ENDPOINT: '',
        MEDIA_R2_BUCKET: '',
        MEDIA_R2_ACCESS_KEY_ID: '',
        MEDIA_R2_SECRET_ACCESS_KEY: '',
        R2_ENDPOINT: 'https://acc123.r2.cloudflarestorage.com',
        R2_BUCKET: 'blog-backup',
        R2_ACCESS_KEY_ID: 'k',
        R2_SECRET_ACCESS_KEY: 's',
      }),
    ).not.toBeNull()
  })
})
