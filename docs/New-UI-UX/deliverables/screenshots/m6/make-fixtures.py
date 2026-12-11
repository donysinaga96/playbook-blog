import json
def p(t): return {"type":"paragraph","text":t}
def h(t,l=2): return {"type":"heading","level":l,"text":t}
def ol(*i): return {"type":"list","style":"numbered","items":list(i)}
def ul(*i): return {"type":"list","style":"bullet","items":list(i)}
def facts(items,src=None):
    b={"type":"facts","title":"Intinya","items":items}
    if src: b["source"]=src
    return b
def f(l,v,hl=False): return {"label":l,"value":v,**({"highlight":True} if hl else {})}
arts={
 'cara-membuat-skck-online':[
  facts([f("Biaya","Rp30.000 (PNBP)",True),f("Waktu","Umumnya selesai di hari yang sama"),f("Berlaku","6 bulan sejak diterbitkan"),f("Tempat","Polsek atau Polres sesuai domisili KTP")],{"label":"Layanan SKCK Polri","url":"https://skck.polri.go.id"}),
  p("SKCK diurus dengan mengisi data secara online, memilih jadwal, lalu datang membawa dokumen asli. Pastikan keperluan SKCK Anda sudah jelas karena menentukan kantor yang dituju."),
  h("Dokumen yang disiapkan"),
  ul("KTP asli dan satu lembar fotokopi","Kartu Keluarga","Akta kelahiran atau ijazah terakhir","Pasfoto 4×6 berlatar merah sebanyak 6 lembar"),
  h("Langkah mengurus"),
  ol("Pasang aplikasi resmi Polri atau buka situs layanan SKCK, lalu buat akun.","Isi data diri, riwayat pendidikan, dan keperluan SKCK dengan teliti.","Pilih kantor pelayanan dan jadwal kedatangan.","Bayar biaya sesuai petunjuk yang tampil dan simpan buktinya.","Datang sesuai jadwal membawa dokumen asli untuk verifikasi dan sidik jari."),
  h("Jika data tidak cocok"),
  p("Perbedaan penulisan nama antara KTP, KK, dan akta sering membuat berkas ditahan. Betulkan lebih dulu di kantor kependudukan sebelum mengajukan ulang."),
  p("Bila aplikasi gagal memuat, coba di luar jam sibuk atau datang langsung ke loket dan tanyakan pendaftaran di tempat."),
  h("Memperpanjang SKCK"),
  p("SKCK yang habis masa berlakunya bisa diperpanjang dengan membawa SKCK lama beserta dokumen yang sama. Biayanya mengikuti tarif penerbitan."),
  p("Simpan beberapa salinan legalisir bila Anda akan melamar di lebih dari satu tempat."),
 ],
 'cek-penerima-pkh-bpnt':[
  facts([f("Biaya","Gratis",True),f("Yang dibutuhkan","Data wilayah dan nama sesuai KTP"),f("Hasil","Status penerima dan periode penyaluran")],{"label":"Cek Bansos Kemensos","url":"https://cekbansos.kemensos.go.id"}),
  p("Pengecekan dilakukan sendiri lewat situs resmi. Tidak ada petugas yang boleh meminta uang atau kode rahasia untuk memeriksakan status Anda."),
  h("Langkah mengecek"),
  ol("Buka situs Cek Bansos Kemensos.","Pilih provinsi, kabupaten, kecamatan, dan desa sesuai KTP.","Isi nama lengkap persis seperti di KTP, lalu salin kode yang tampil.","Tekan tombol cari data dan baca hasilnya."),
  h("Bila nama tidak ditemukan"),
  p("Belum tentu Anda ditolak. Data bisa belum dimutakhirkan. Tanyakan ke kantor desa atau kelurahan tentang usulan data."),
  h("Waspada tautan palsu"),
  p("Pesan berantai yang menjanjikan pencairan lewat tautan pendaftaran patut dicurigai. Jangan mengirim foto KTP ke nomor yang tidak dikenal."),
  p("Laporkan penipuan ke kanal pengaduan resmi."),
  h("Sanggahan data"),
  p("Sanggahan diajukan lewat kanal resmi disertai bukti keadaan keluarga yang sebenarnya."),
  p("Hasil verifikasi dilakukan petugas dan tidak langsung berubah di hari yang sama."),
 ],
 'revisi-aturan-layanan-publik':[
  p("Revisi memuat batas waktu layanan dan kanal pengaduan yang seragam di seluruh instansi, menurut keterangan yang disampaikan setelah rapat pembahasan."),
  p("Pembahasan masih akan dilanjutkan sebelum disahkan. Naskah akhir belum diumumkan."),
  h("Apa yang berubah untuk warga"),
  p("Setiap loket diwajibkan mencantumkan batas waktu penyelesaian dan alur pengaduan yang mudah ditemukan."),
  h("Tahap berikutnya"),
  p("Rancangan akan diharmonisasi, lalu dijadwalkan kembali pada masa sidang berikutnya."),
 ],
 'dokumen-pendaftaran-cpns':[
  facts([f("Waktu","Siapkan sebelum portal dibuka",True),f("Bentuk","Hasil pindai sesuai ukuran yang diminta")],{"label":"Portal SSCASN","url":"https://sscasn.bkn.go.id"}),
  p("Pindai ijazah, transkrip, KTP, dan pasfoto sesuai ukuran. Salah format sering membuat berkas ditolak."),
  h("Berkas utama"),
  ul("KTP dan Kartu Keluarga","Ijazah dan transkrip nilai","Pasfoto berlatar merah","Surat pernyataan sesuai ketentuan instansi"),
  h("Periksa sebelum mengunggah"),
  ol("Baca pengumuman instansi yang dilamar.","Cocokkan ukuran dan format berkas.","Beri nama berkas yang jelas, lalu unggah."),
  p("Simpan berkas asli untuk verifikasi."),
 ],
}
refs={
 'cara-membuat-skck-online':[("Layanan Surat Keterangan Catatan Kepolisian","https://skck.polri.go.id","Polri"),("PP Nomor 76 Tahun 2020 tentang jenis dan tarif PNBP Polri","https://peraturan.bpk.go.id","BPK RI")],
 'cek-penerima-pkh-bpnt':[("Cek Bansos","https://cekbansos.kemensos.go.id","Kementerian Sosial")],
 'revisi-aturan-layanan-publik':[("Siaran pers pembahasan rancangan","https://www.dpr.go.id","DPR RI")],
 'dokumen-pendaftaran-cpns':[("Sistem Seleksi Calon ASN","https://sscasn.bkn.go.id","BKN")],
}
q=lambda s:"'"+s.replace("'","''")+"'"
out=["BEGIN;"]
for slug,b in arts.items():
    out.append(f"UPDATE articles SET body={q(json.dumps({'version':3,'blocks':b},ensure_ascii=False))}::jsonb WHERE slug={q(slug)};")
    out.append(f"DELETE FROM article_references WHERE article_id=(SELECT id FROM articles WHERE slug={q(slug)});")
    for i,(t,u,pub) in enumerate(refs[slug]):
        out.append(f"INSERT INTO article_references (site_id,article_id,position,title,url,publisher) SELECT site_id,id,{i+1},{q(t)},{q(u)},{q(pub)} FROM articles WHERE slug={q(slug)};")
out.append("COMMIT;")
open('m6fix.sql','w').write("\n".join(out))
