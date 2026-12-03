// Membuat ulang data.json dari file respons API SSCASN yang kamu simpan dari browser.
// Pakai:  node scripts/snapshot.js spf.json
// (BKN memblokir akses otomatis, jadi file spf.json harus diunduh manual lewat browser.)

const fs = require("fs");
const path = require("path");
const { transform } = require("../lib/transform");

const file = process.argv[2];
if (!file) {
  console.error("Sebutkan file respons SSCASN, contoh: node scripts/snapshot.js spf.json");
  process.exit(1);
}
const updated = new Date(fs.statSync(file).mtime).toISOString();
const data = transform(JSON.parse(fs.readFileSync(file, "utf8")), updated);
const out = path.join(__dirname, "..", "data.json");
fs.writeFileSync(out, JSON.stringify(data));
console.log(`${data.rows.length} formasi, ${data.rows.reduce((a, r) => a + r.n, 0)} kebutuhan -> ${out}`);
