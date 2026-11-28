# Tips Memilih Formasi CASN Nasional 2026

Website statis + satu Vercel Function yang mengambil daftar formasi dari SSCASN BKN.

## Struktur

```
index.html          halaman website (tips + tabel formasi)
api/formasi.js      GET /api/formasi: ambil data SSCASN, saring "CASN Nasional", cache 10 menit
lib/transform.js    aturan pengolahan data (jurusan, keterangan, dll.)
data.json           salinan cadangan, dipakai otomatis jika API SSCASN gagal
scripts/snapshot.js perbarui data.json:  node scripts/snapshot.js
```

## Deploy ke Vercel

1. Unggah folder ini ke repo GitHub, lalu di Vercel pilih **Add New → Project** dan import repo tersebut.
   Atau lewat terminal: `npm i -g vercel` lalu `vercel --prod` dari folder ini.
2. Framework Preset: **Other**. Tidak perlu build command maupun output directory.
3. Selesai. Buka `https://nama-project.vercel.app/api/formasi` untuk memastikan data live muncul.

## Seberapa real time?

- Data diambil langsung dari SSCASN dan disimpan di cache Vercel selama **10 menit**.
  Formasi atau instansi baru akan tampil paling lambat sekitar 10 menit setelah muncul di SSCASN.
- Ubah angka `s-maxage=600` di `api/formasi.js` jika ingin lebih cepat/lambat (dalam detik).
- Jika SSCASN tidak bisa diakses, halaman memakai `data.json` dan menulis "Salinan data per …".
  Jalankan `node scripts/snapshot.js` sesekali agar salinan cadangan ikut baru.

## Catatan

- Filter seleksi ada di `lib/transform.js` (`EVENT_FILTER`). Hapus atau ubah jika ingin menampilkan seleksi lain.
- Halaman bergantung pada format API publik SSCASN (`api-rekrutmen.bkn.go.id/portal/api/spf`).
  Jika BKN mengubah alamat atau formatnya, `/api/formasi` akan gagal dan halaman memakai data cadangan.
