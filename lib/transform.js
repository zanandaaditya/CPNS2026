// Mengubah respons API SSCASN menjadi data ringkas untuk tabel formasi.
// Dipakai oleh update.html (di browser) dan scripts/snapshot.js (Node).

// Sejak Desember 2026 SSCASN memakai dua langkah: daftar seleksi di EVENT_URL,
// lalu formasi per seleksi di SPF_URL/<event_id>.
const EVENT_URL = "https://api-rekrutmen.bkn.go.id/portal/api/event";
const SPF_URL = "https://api-rekrutmen.bkn.go.id/portal/api/spf";
const DEFAULT_EVENT_LABEL = "CASN Nasional 2026";
const EVENT_FILTER = /CASN Nasional/i; // hanya Seleksi CASN Nasional

const STD = /^(pasfoto|ijazah asli|transkrip nilai|surat lamaran diketik|scan berwarna surat lamaran|surat pernyataan 10|surat lamaran yang ditujukan)/i;

const LABELS = [
  [/tidak aktif mengajar/i, "Bukti pengalaman/aktif mengajar + surat izin atau penugasan"],
  [/bertempat tinggal di sekitar/i, "Surat pernyataan bersedia tinggal di sekitar lokasi kerja"],
  [/bebas dari permasalahan hukum/i, "Surat pernyataan bebas masalah hukum, sehat & tidak mengajukan mutasi"],
  [/TOEFL/i, "Sertifikat TOEFL / IELTS / TOEIC yang masih berlaku"],
  [/cum laude/i, "Bukti cum laude + akreditasi PT & prodi A/Unggul"],
  [/Body Mass Index/i, "Surat keterangan dokter PNS (tinggi, berat, BMI)"],
  [/indeks massa tubuh/i, "Surat sehat dokter pemerintah (tinggi, berat, IMT)"],
  [/Akta Kelahiran/i, "Akta kelahiran / surat keterangan lahir"],
  [/asli Papua/i, "Surat keterangan asli Papua dari kepala desa/suku"],
  [/belum (pernah )?menikah/i, "Surat keterangan belum menikah dari kelurahan/desa"],
  [/Buta Warna/i, "Surat keterangan tidak buta warna"],
  [/Rapor/i, "Scan rapor asli"],
  [/bela diri/i, "Sertifikat bela diri"],
  [/akreditasi (program studi|perguruan)/i, "Bukti akreditasi prodi/PT saat lulus (BAN-PT)"],
  [/Kesejahteraan Sosial/i, "Sertifikat SDM Kesejahteraan Sosial"],
];

function clean(t) {
  return String(t || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*/g, "\n")
    .trim();
}

function label(t) {
  for (const [re, lab] of LABELS) if (re.test(t)) return lab;
  return t.length > 90 ? t.slice(0, 90) + "…" : t;
}

function jenjang(j) {
  const p = j.split(" ")[0];
  if (["S-1", "D-III", "D-IV", "S-2"].includes(p)) return p;
  if (["SMA", "SMK", "SLTA", "SLTA/SMA", "MADRASAH"].includes(p)) return "SLTA/SMK";
  return "Profesi";
}

// Nama seleksi yang ada di respons (untuk pesan galat bila tidak ada CASN Nasional).
function eventNames(apiJson) {
  const d = apiJson && Array.isArray(apiJson.data) ? apiJson.data : [];
  return [...new Set(d.map((r) => r && r.nama_event).filter(Boolean))];
}

function transform(apiJson, updated, opts = {}) {
  if (!apiJson || apiJson.error !== false || !Array.isArray(apiJson.data)) {
    throw new Error("Format respons SSCASN tidak dikenali");
  }
  const teks = [];
  const idx = new Map();
  const tid = (t) => {
    if (!idx.has(t)) { idx.set(t, teks.length); teks.push(t); }
    return idx.get(t);
  };

  const rows = [];
  for (const r of apiJson.data) {
    // Respons per event bisa tanpa nama_event: anggap sudah satu seleksi pilihan pengguna.
    if (r.nama_event && !EVENT_FILTER.test(r.nama_event)) continue;
    const sy = [];
    const kt = [];
    for (const p of r.persyaratan || []) {
      const t = clean(p.nama);
      const opt = p.mandatory === 0;
      sy.push([tid(t), opt ? 1 : 0]);
      if (!STD.test(t)) kt.push(label(t) + (opt ? " (opsional)" : ""));
    }
    if (String(r.is_butuh_str) === "1") {
      sy.push([tid("Surat Tanda Registrasi (STR) Tenaga Kesehatan"), 0]);
      kt.push("STR tenaga kesehatan");
    }
    if (r.jenis_formasi === "PENYANDANG DISABILITAS") {
      sy.push([tid("Surat Keterangan Disabilitas dari Unit Kesehatan Pemerintah + Surat Disabilitas"), 0]);
      sy.push([tid("Link video disabilitas"), 0]);
      kt.push("Surat keterangan disabilitas + link video");
    }
    const jr = String(r.nama_pendidikan || "").split("|").map((s) => s.trim()).filter(Boolean);
    rows.push({
      jb: String(r.nama_jabatan || "").trim(),
      in: r.instansi,
      lk: String(r.lokasi_formasi || "").split("|").map((s) => s.trim()).join(" › "),
      jr,
      jj: [...new Set(jr.map(jenjang))].sort(),
      jf: r.jenis_formasi,
      pg: r.jenis_pengadaan,
      ev: r.nama_event ? String(r.nama_event).replace("Seleksi CASN ", "") : (opts.eventLabel || DEFAULT_EVENT_LABEL),
      g0: r.penghasilan_min ? Number(r.penghasilan_min) : null,
      g1: r.penghasilan_max ? Number(r.penghasilan_max) : null,
      n: Number(r.jumlah) || 0,
      u0: r.usia_min ?? null,
      u1: r.usia_max ?? null,
      jd: r.jobdesc ? tid(clean(r.jobdesc)) : null,
      sy,
      kt: [...new Set(kt)],
    });
  }
  return { updated: updated || new Date().toISOString(), teks, rows };
}

if (typeof module !== "undefined" && module.exports) module.exports = { EVENT_URL, SPF_URL, transform, eventNames };
else window.FormasiTransform = { EVENT_URL, SPF_URL, transform, eventNames };
