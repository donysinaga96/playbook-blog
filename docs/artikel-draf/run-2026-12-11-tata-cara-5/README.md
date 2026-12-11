# Draf artikel run-2026-12-11-tata-cara-5 (belum masuk Antrian terbit)

Dibuat dengan skill tulis-artikel dalam **mode offline**: VPS produksi tidak terjangkau (SSH ditolak), jadi belum ada penulisan ke `generated_articles`.

Status: kelima artikel lulus `articles:check` dan pemeriksaan fakta (maks. 2 putaran).

Belum dikerjakan, perlu dilakukan saat VPS hidup:
- `prod.sh context`: cocokkan kategori ACTIVE, ejaan tag (tag di payload belum diverifikasi), penulis `redaksi`.
- `prod.sh slugs`: cek bentrok slug; cek duplikasi dengan judul terbaru.
- `prod.sh urls`: cek URL dari VPS.
- Sampul AI (ilustrator-sampul) + `prod.sh upload`; payload belum punya `cover`/`images`.
- `prod.sh upsert <folder> run-2026-12-11-tata-cara-5` lalu `prod.sh queue`.
