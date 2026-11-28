// Vercel Serverless Function: GET /api/formasi
// Mengambil daftar formasi terbaru dari SSCASN, menyaring Seleksi CASN Nasional,
// lalu menyimpannya di cache CDN Vercel selama 10 menit.

const { SOURCE_URL, transform } = require("../lib/transform");

module.exports = async (req, res) => {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 25000);
    const upstream = await fetch(SOURCE_URL, {
      signal: ctrl.signal,
      headers: { Accept: "application/json" },
    });
    clearTimeout(timer);
    if (!upstream.ok) throw new Error(`SSCASN merespons ${upstream.status}`);

    const data = transform(await upstream.json());

    // Disajikan dari cache selama 10 menit; setelah itu data lama tetap dikirim
    // sambil Vercel mengambil versi baru di belakang layar (maks. 1 hari).
    res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=86400");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.status(200).send(JSON.stringify(data));
  } catch (err) {
    // Halaman akan otomatis memakai data.json (salinan cadangan).
    res.setHeader("Cache-Control", "no-store");
    res.status(502).json({ error: true, message: String(err && err.message || err) });
  }
};
