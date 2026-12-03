// Konten contoh per site: menjalankan scripts/sites/<kode>/demo.ts.
//
//   pnpm --filter @framework/web demo --site <kode> [argumen skrip site]
//   mis. demo --site <kode> --user admin@contoh.id | demo --site <kode> --remove
//   produksi: /srv/blog/bin/tools demo --site <kode> ...
//
// Skrip, data, dan aset yang khusus satu site tinggal di scripts/sites/<kode>/
// (aturan multi-site, docs/audit/multisite.md); skrip bersama di scripts/
// tidak menulis kode atau nama site tertentu.
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const SITES_DIR = join(import.meta.dirname, 'sites')
const available = () => readdirSync(SITES_DIR).filter((name) => existsSync(join(SITES_DIR, name, 'demo.ts'))).sort()

const args = process.argv.slice(2)
const at = args.indexOf('--site')
const code = at >= 0 ? args[at + 1] : undefined
if (!code || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(code)) {
  console.error(`pemakaian: demo --site <kode> [argumen]; site yang punya konten contoh: ${available().join(', ')}`)
  process.exit(1)
}
const script = join(SITES_DIR, code, 'demo.ts')
if (!existsSync(script)) {
  console.error(`site ${code} tidak punya konten contoh (${script}); yang ada: ${available().join(', ')}`)
  process.exit(1)
}
// Skrip site membaca argumennya sendiri (parseArgs dari process.argv): buang --site <kode>.
process.argv.splice(2 + at, 2)
await import(script)
