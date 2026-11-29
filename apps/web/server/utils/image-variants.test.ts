// Pembuat varian dengan sharp sungguhan, ke folder sementara.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createLocalMediaStorage, sniffImage } from '@framework/core'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { deleteImageVariants, writeImageVariants } from './image-variants'

describe('varian gambar (sharp)', () => {
  let dir = ''
  beforeAll(async () => {
    dir = await mkdtemp(join(tmpdir(), 'varian-'))
  })
  afterAll(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('membuat WebP 320/640/960 untuk JPEG 1000 px, tanpa memperbesar; lalu menghapusnya', async () => {
    const storage = createLocalMediaStorage(dir)
    const jpeg = new Uint8Array(await sharp({ create: { width: 1000, height: 500, channels: 3, background: '#336699' } }).jpeg().toBuffer())
    const key = 'uji/2026/11/foto.jpg'
    await storage.put(key, jpeg)

    expect(await writeImageVariants(storage, key, jpeg, 1000)).toEqual([320, 640, 960])
    for (const [w, h] of [[320, 160], [640, 320], [960, 480]] as const) {
      const variant = await storage.read(`uji/2026/11/foto.w${w}.webp`)
      expect(variant && sniffImage(variant)).toMatchObject({ mimeType: 'image/webp', width: w, height: h })
    }

    await deleteImageVariants(storage, key, [320, 640, 960])
    expect(await storage.read('uji/2026/11/foto.w320.webp')).toBeNull()
    expect(await storage.read(key)).not.toBeNull()
  })

  it('gambar kecil (≤ 320 px) tanpa varian; isi rusak tidak melempar dan menghasilkan []', async () => {
    const storage = createLocalMediaStorage(dir)
    const small = new Uint8Array(await sharp({ create: { width: 300, height: 200, channels: 3, background: '#000' } }).png().toBuffer())
    expect(await writeImageVariants(storage, 'uji/2026/11/kecil.png', small, 300)).toEqual([])
    expect(await writeImageVariants(storage, 'uji/2026/11/rusak.jpg', new Uint8Array([0xff, 0xd8, 0xff, 0x00]), 1200)).toEqual([])
  })
})
