// Membuat ulang data.json (salinan cadangan bila API SSCASN sedang tidak bisa diakses).
// Pakai:  node scripts/snapshot.js            -> ambil langsung dari SSCASN
//         node scripts/snapshot.js spf.json   -> dari file respons API yang sudah diunduh

const fs = require("fs");
const path = require("path");
const { SOURCE_URL, transform } = require("../lib/transform");

(async () => {
  const file = process.argv[2];
  const json = file
    ? JSON.parse(fs.readFileSync(file, "utf8"))
    : await (await fetch(SOURCE_URL)).json();
  const updated = process.argv[3] || new Date().toISOString();
  const data = transform(json, updated);
  const out = path.join(__dirname, "..", "data.json");
  fs.writeFileSync(out, JSON.stringify(data));
  console.log(`${data.rows.length} formasi, ${data.rows.reduce((a, r) => a + r.n, 0)} kebutuhan -> ${out}`);
})();
