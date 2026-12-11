// Entry ./manifest template civic: data dan skema saja, tanpa .vue/.css
// (ADR-008). Komponen ada di ./index.ts.
//
// Civic (ADR-015) = portal panduan. Token, opsi, layout section, dan slot
// iklan sementara diwarisi utuh dari base; yang ditambahkan baru lokasi menu
// `shortcuts` (tautan cepat).
import baseManifest from '@framework/template-base/manifest'
import { defineManifest } from '@framework/template-kit'

export default defineManifest({
  key: 'civic',
  version: '1.0.0',
  name: 'Civic',
  extends: baseManifest,
  // Menimpa milik induk, jadi header dan footer disebut ulang.
  menuLocations: ['header', 'footer', 'shortcuts'],
})
