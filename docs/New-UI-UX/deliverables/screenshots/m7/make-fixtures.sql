-- Tambahan data contoh M7 (database lokal sekali pakai saja), di atas data M5/M6.
BEGIN;
INSERT INTO pages (site_id,title,slug,body,status,published_at)
SELECT id,'Tentang Kami','tentang-kami',$j${"version":3,"blocks":[
{"type":"paragraph","text":"BeritaKonoha.id adalah portal panduan layanan publik. Kami menjelaskan cara mengurus dokumen, memeriksa bantuan, dan menyiapkan seleksi aparatur dengan bahasa sehari-hari."},
{"type":"heading","level":2,"text":"Cara kami menulis"},
{"type":"paragraph","text":"Setiap panduan merujuk pada sumber resmi yang dicantumkan di bawah artikel. Bila aturan berubah, tanggal pembaruan ditampilkan di artikel."},
{"type":"paragraph","text":"Kami tidak memungut biaya pengurusan dan tidak menerima pengajuan dokumen atas nama instansi mana pun."}]}$j$::jsonb,'PUBLISHED',now() FROM sites WHERE code='beritakonoha';
INSERT INTO tags (site_id,name,slug) SELECT id,'Syarat Dokumen','syarat-dokumen' FROM sites WHERE code='beritakonoha';
INSERT INTO article_tags (site_id,article_id,tag_id) SELECT a.site_id,a.id,t.id FROM articles a JOIN tags t ON t.site_id=a.site_id AND t.slug='syarat-dokumen' WHERE a.slug IN ('cara-membuat-skck-online','mengganti-ktp-elektronik-rusak','daftar-paspor-online-m-paspor','kartu-keluarga-baru-setelah-menikah','dokumen-pendaftaran-cpns');
UPDATE categories SET description='Cara mengurus bantuan, memeriksa status penerima, dan mengenali penipuan.' WHERE slug='bantuan-sosial' AND site_id=(SELECT id FROM sites WHERE code='beritakonoha');
UPDATE categories SET description='Jadwal, dokumen, dan cara belajar untuk seleksi CPNS.' WHERE slug='cpns' AND site_id=(SELECT id FROM sites WHERE code='beritakonoha');
UPDATE categories SET description='Langkah mengurus dokumen dan izin yang sering ditanyakan warga.' WHERE slug='panduan-layanan' AND site_id=(SELECT id FROM sites WHERE code='beritakonoha');
COMMIT;
