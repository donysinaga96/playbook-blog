import { describe, expect, it } from 'vitest'
import { MAX_RELATED_TERMS, relatedTerms, relatedTsQuery } from './related-terms'

describe('relatedTerms', () => {
  it('membuang kata umum, kata khas judul panduan, dan angka tahun', () => {
    expect(relatedTerms('Syarat dan cara membuat SKCK online, lengkap dengan biaya resmi')).toEqual(['skck'])
    expect(relatedTerms('Formasi CPNS 2027 diumumkan: instansi dengan kuota terbanyak')).toEqual([
      'formasi', 'cpns', 'diumumkan', 'instansi', 'kuota', 'terbanyak',
    ])
  })

  it('domain dan singkatan dipecah menjadi kata; duplikat dibuang', () => {
    expect(relatedTerms('Cek bansos PKH lewat cekbansos.kemensos.go.id: bansos PKH')).toEqual([
      'bansos', 'pkh', 'cekbansos', 'kemensos',
    ])
  })

  it('hanya huruf dan angka, jadi tidak ada karakter operator tsquery', () => {
    const terms = relatedTerms("Apa itu 'praperadilan' & (gugatan) | !kasasi <-> :*")
    expect(terms).toEqual(['praperadilan', 'gugatan', 'kasasi'])
    for (const t of terms) expect(t).toMatch(/^[\p{L}\p{N}]+$/u)
  })

  it('huruf non-ASCII tetap utuh', () => {
    expect(relatedTerms('Café Bandung buka cabang')).toEqual(['café', 'bandung', 'buka', 'cabang'])
  })

  it(`paling banyak ${MAX_RELATED_TERMS} kata`, () => {
    const title = Array.from({ length: 20 }, (_, i) => `kata${String.fromCharCode(97 + i)}`).join(' ')
    expect(relatedTerms(title)).toHaveLength(MAX_RELATED_TERMS)
  })

  it('judul tanpa kata kunci -> query null', () => {
    expect(relatedTsQuery('Cara daftar 2027')).toBeNull()
    expect(relatedTsQuery('Perpanjang SIM online')).toBe('perpanjang | sim')
  })
})
