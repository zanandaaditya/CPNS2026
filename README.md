# CPNS 2026: Tips Memilih Formasi CASN Nasional

Website statis. Data formasi ada di `data.json`, disalin dari daftar formasi publik SSCASN BKN.

## Struktur

```
index.html          website utama (tips + carousel instansi + tabel formasi)
data.json           data formasi yang tampil di website
update.html         alat untuk membuat data.json baru dari file SSCASN (jalan di browser)
lib/transform.js    aturan pengolahan data (jurusan, keterangan, dll.), dipakai update.html dan script
scripts/snapshot.js versi baris perintah dari update.html
logos/              logo instansi (aset resmi dari laman SSCASN)
```

## Kenapa tidak otomatis lagi?

Sejak awal Desember 2026, API SSCASN menolak akses otomatis dari server
("bot access not allowed"), jadi Vercel tidak bisa mengambil data sendiri.
Website kini selalu memakai `data.json`, dan tanggal salinannya tampil di hero dan footer.

## Cara memperbarui data

1. Buka `https://cpns2026.vercel.app/update.html` dan ikuti langkah di sana:
   - Simpan respons formasi dari browser sebagai `spf.json`
     Sejak Desember 2026 alamatnya dua langkah: ambil `event_id` Seleksi CASN Nasional 2026 dari
     `https://api-rekrutmen.bkn.go.id/portal/api/event`, lalu buka `.../portal/api/spf/<event_id>`.
     (Atau salin respons `spf/...` lewat DevTools di halaman daftar formasi SSCASN.)
   - Pilih file itu (atau tempel isinya), periksa ringkasan perubahan, lalu unduh `data.json`.
2. Ganti `data.json` di repo GitHub dengan file baru. Vercel memasang versi baru otomatis.

Lewat terminal (butuh Node 18+): `node scripts/snapshot.js spf.json` akan menulis ulang `data.json`.

## Catatan

- Filter seleksi ada di `lib/transform.js` (`EVENT_FILTER`).
- Jika suatu saat BKN memberi akses API resmi, pengambilan otomatis bisa dipasang lagi lewat Vercel Function.
