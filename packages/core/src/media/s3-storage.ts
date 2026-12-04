// Adapter object storage S3-compatible (Cloudflare R2, MinIO, S3) dengan
// tanda tangan AWS Signature Version 4 memakai node:crypto + fetch bawaan
// Node.js (tanpa SDK eksternal). Memenuhi kontrak MediaStorage yang sama
// dengan local-storage.ts: put, read, size, delete.
import { createHash, createHmac } from 'node:crypto'
import { createLocalMediaStorage, type MediaStorage } from './local-storage'
import { splitStorageKey } from './storage'

const EMPTY_SHA256 = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'

const CONTENT_TYPES: Record<string, string> = {
  avif: 'image/avif',
  gif: 'image/gif',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  png: 'image/png',
  svg: 'image/svg+xml',
  webp: 'image/webp',
}

export interface S3MediaStorageConfig {
  /** Endpoint S3/R2, mis. https://<account-id>.r2.cloudflarestorage.com */
  endpoint: string
  bucket: string
  accessKeyId: string
  secretAccessKey: string
  /** Region S3; bawaan 'auto' (Cloudflare R2). */
  region?: string
  /** Awalan path di dalam bucket (tanpa '/' di awal/akhir), mis. 'media'. */
  prefix?: string
  /** Fetch kustom untuk pengujian. */
  fetch?: typeof globalThis.fetch
  /** Jam kustom untuk pengujian tanda tangan SigV4. */
  now?: () => Date
}

function sha256Hex(data: Uint8Array | string): string {
  return createHash('sha256').update(data).digest('hex')
}

function hmac(key: Uint8Array | string, data: string): Buffer {
  return createHmac('sha256', key).update(data).digest()
}

function encodeUriPath(path: string): string {
  return path
    .split('/')
    .map((segment) =>
      encodeURIComponent(segment).replace(/[!'()*]/g, (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`),
    )
    .join('/')
}

function formatAmzDate(date: Date): { amzDate: string; dateStamp: string } {
  const iso = date.toISOString().replace(/[:-]|\.\d{3}/g, '')
  return { amzDate: iso, dateStamp: iso.slice(0, 8) }
}

function contentTypeFor(storageKey: string): string {
  const ext = storageKey.split('.').pop()?.toLowerCase() ?? ''
  return CONTENT_TYPES[ext] ?? 'application/octet-stream'
}

export function createS3MediaStorage(config: S3MediaStorageConfig): MediaStorage {
  const endpointUrl = new URL(config.endpoint.trim())
  const basePath = endpointUrl.pathname.replace(/\/+$/, '')
  const bucket = config.bucket.trim().replace(/^\/+|\/+$/g, '')
  if (!bucket) throw new Error('Bucket S3/R2 tidak boleh kosong')
  const region = (config.region ?? 'auto').trim() || 'auto'
  const prefix = (config.prefix ?? '').trim().replace(/^\/+|\/+$/g, '')
  const fetchImpl = config.fetch ?? globalThis.fetch
  const now = config.now ?? (() => new Date())

  function objectPath(storageKey: string): string {
    const segments = splitStorageKey(storageKey)
    if (!segments) throw new Error(`storage_key tidak valid: ${JSON.stringify(storageKey)}`)
    const parts = [basePath, bucket, ...(prefix ? prefix.split('/') : []), ...segments].filter(Boolean)
    return `/${parts.join('/')}`
  }

  async function signedRequest(
    method: 'PUT' | 'GET' | 'HEAD' | 'DELETE',
    storageKey: string,
    body?: Uint8Array,
    extraHeaders: Record<string, string> = {},
  ): Promise<Response> {
    const canonicalUri = encodeUriPath(objectPath(storageKey))
    const url = `${endpointUrl.origin}${canonicalUri}`
    const { amzDate, dateStamp } = formatAmzDate(now())
    const payloadHash = body ? sha256Hex(body) : EMPTY_SHA256

    const headers: Record<string, string> = {
      host: endpointUrl.host,
      'x-amz-content-sha256': payloadHash,
      'x-amz-date': amzDate,
    }
    for (const [k, v] of Object.entries(extraHeaders)) {
      headers[k.toLowerCase()] = v.trim()
    }

    const sortedKeys = Object.keys(headers).sort()
    const canonicalHeaders = sortedKeys.map((k) => `${k}:${headers[k]}\n`).join('')
    const signedHeaders = sortedKeys.join(';')
    const canonicalRequest = [method, canonicalUri, '', canonicalHeaders, signedHeaders, payloadHash].join('\n')

    const credentialScope = `${dateStamp}/${region}/s3/aws4_request`
    const stringToSign = ['AWS4-HMAC-SHA256', amzDate, credentialScope, sha256Hex(canonicalRequest)].join('\n')

    const kDate = hmac(`AWS4${config.secretAccessKey}`, dateStamp)
    const kRegion = hmac(kDate, region)
    const kService = hmac(kRegion, 's3')
    const kSigning = hmac(kService, 'aws4_request')
    const signature = createHmac('sha256', kSigning).update(stringToSign).digest('hex')

    const requestHeaders: Record<string, string> = {
      ...headers,
      authorization: `AWS4-HMAC-SHA256 Credential=${config.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
    }
    delete requestHeaders['host']

    return fetchImpl(url, {
      method,
      headers: requestHeaders,
      body: body ? Buffer.from(body) : undefined,
    })
  }

  return {
    async put(storageKey, data) {
      const res = await signedRequest('PUT', storageKey, data, {
        'content-type': contentTypeFor(storageKey),
        'cache-control': 'public, max-age=31536000, immutable',
      })
      if (!res.ok) {
        const text = await res.text().catch(() => '')
        throw new Error(`R2/S3 PUT ${storageKey} gagal (${res.status}): ${text.slice(0, 200)}`)
      }
    },

    async read(storageKey) {
      const res = await signedRequest('GET', storageKey)
      if (res.status === 404) return null
      if (!res.ok) {
        const text = await res.text().catch(() => '')
        throw new Error(`R2/S3 GET ${storageKey} gagal (${res.status}): ${text.slice(0, 200)}`)
      }
      return new Uint8Array(await res.arrayBuffer())
    },

    async size(storageKey) {
      const res = await signedRequest('HEAD', storageKey)
      if (res.status === 404) return null
      if (!res.ok) throw new Error(`R2/S3 HEAD ${storageKey} gagal (${res.status})`)
      const raw = res.headers.get('content-length')
      const parsed = raw !== null ? Number(raw) : NaN
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : null
    },

    async delete(storageKey) {
      const res = await signedRequest('DELETE', storageKey)
      if (res.status === 404 || res.status === 204 || res.ok) return
      const text = await res.text().catch(() => '')
      throw new Error(`R2/S3 DELETE ${storageKey} gagal (${res.status}): ${text.slice(0, 200)}`)
    },
  }
}

/**
 * Storage berlapis: semua tulis ke `primary` (mis. R2); baca & ukuran mengecek
 * `primary` dulu lalu jatuh ke `fallback` (mis. disk lokal MEDIA_DIR) agar
 * file lama sebelum migrasi ke R2 tetap terbaca tanpa putus.
 */
export function createLayeredMediaStorage(primary: MediaStorage, fallback: MediaStorage): MediaStorage {
  return {
    put: (storageKey, data) => primary.put(storageKey, data),
    async read(storageKey) {
      const hit = await primary.read(storageKey)
      return hit ?? fallback.read(storageKey)
    },
    async size(storageKey) {
      const hit = await primary.size(storageKey)
      return hit ?? fallback.size(storageKey)
    },
    async delete(storageKey) {
      await primary.delete(storageKey)
      await fallback.delete(storageKey)
    },
  }
}

/**
 * Membangun adapter storage media dari environment variable:
 *  - Bila kredensial R2 lengkap (`MEDIA_R2_*` atau fallback `R2_*`), memakai R2
 *    (dengan awalan bawaan `media` agar terpisah dari `backups/` bila memakai
 *    bucket yang sama). Bila `MEDIA_DIR` juga diatur, disk lokal menjadi
 *    fallback baca untuk file lama.
 *  - Bila hanya `MEDIA_DIR` yang diatur, memakai disk lokal.
 *  - Bila keduanya kosong, mengembalikan null.
 */
export function createMediaStorageFromEnv(
  env: Record<string, string | undefined> = process.env,
): MediaStorage | null {
  const endpoint = env['MEDIA_R2_ENDPOINT']?.trim() || env['R2_ENDPOINT']?.trim() || ''
  const bucket = env['MEDIA_R2_BUCKET']?.trim() || env['R2_BUCKET']?.trim() || ''
  const accessKeyId = env['MEDIA_R2_ACCESS_KEY_ID']?.trim() || env['R2_ACCESS_KEY_ID']?.trim() || ''
  const secretAccessKey = env['MEDIA_R2_SECRET_ACCESS_KEY']?.trim() || env['R2_SECRET_ACCESS_KEY']?.trim() || ''
  const region = env['MEDIA_R2_REGION']?.trim() || 'auto'
  const prefix = env['MEDIA_R2_PREFIX'] !== undefined ? env['MEDIA_R2_PREFIX'].trim() : 'media'
  const localDir = env['MEDIA_DIR']?.trim()

  const local = localDir ? createLocalMediaStorage(localDir) : null
  if (endpoint && bucket && accessKeyId && secretAccessKey) {
    const r2 = createS3MediaStorage({ endpoint, bucket, accessKeyId, secretAccessKey, region, prefix })
    return local ? createLayeredMediaStorage(r2, local) : r2
  }
  return local
}
