// Historical one-off uploader (Humza machine paths). Hashed every asset, wrote sha256 into
// manifest.json, and PUT to R2 via a temporary Worker /v1/admin/upload route that no longer exists.
// Prefer `npx wrangler r2 object put` (or dashboard) for new uploads — do not re-enable admin routes.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
const PKG = "C:/Users/Humza/Programming/persona5-assets";
const BASE = "https://persona5-assets-api.humzab.workers.dev";
const UPLOAD_KEY = fs.readFileSync(new URL("../UPLOAD_KEY.txt", import.meta.url), "utf8").trim();
const manifestPath = path.join(PKG, "manifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const enc = (k) => k.split("/").map(encodeURIComponent).join("/");
const types = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", zip: "application/zip", csv: "text/csv", txt: "text/plain" };
const ctype = (p) => types[p.split(".").pop().toLowerCase()] || "application/octet-stream";
const sha = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

const jobs = manifest.assets.map((e) => ({ key: e.path, entry: e }));
for (const p of manifest.extraFiles) jobs.push({ key: p, entry: null });

let done = 0, bytes = 0, failed = [];
async function put(key, buf, hash) {
  for (let i = 1; i <= 5; i++) {
    try {
      const r = await fetch(BASE + "/v1/admin/upload/" + enc(key), { method: "PUT", body: buf, headers: { "x-upload-key": UPLOAD_KEY, "x-sha256": hash, "content-type": ctype(key) } });
      if (r.ok) { const j = await r.json(); if (j.size !== buf.length) throw new Error("size mismatch " + j.size); return; }
      throw new Error("HTTP " + r.status + " " + (await r.text()).slice(0, 200));
    } catch (err) {
      if (i === 5) throw err;
      await new Promise((s) => setTimeout(s, 1000 * i * i));
    }
  }
}
let idx = 0;
async function worker() {
  while (idx < jobs.length) {
    const j = jobs[idx++];
    const buf = fs.readFileSync(path.join(PKG, j.key));
    const h = sha(buf);
    if (j.entry) { j.entry.sha256 = h; if (j.entry.bytes !== buf.length) console.log("bytes differ", j.key); }
    try { await put(j.key, buf, h); bytes += buf.length; } catch (e) { failed.push(j.key + ": " + e.message); }
    if (++done % 100 === 0) console.log(done + "/" + jobs.length);
  }
}
await Promise.all(Array.from({ length: 8 }, worker));
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
const mbuf = fs.readFileSync(manifestPath);
await put("manifest.json", mbuf, sha(mbuf));
console.log(JSON.stringify({ uploaded: done - failed.length, total: jobs.length, bytes, failed }));
