// Live smoke against workers.dev (also served at https://p5.humza.website).
// Requires gitignored LICENCE_KEY.txt and a local persona5-assets manifest path below.
import fs from "node:fs"; import crypto from "node:crypto";
const K = fs.readFileSync(new URL("../LICENCE_KEY.txt", import.meta.url), "utf8").trim();
const B = "https://persona5-assets-api.humzab.workers.dev";
const m = JSON.parse(fs.readFileSync("C:/Users/Humza/Programming/persona5-assets/manifest.json","utf8"));
const e = m.assets.find(a=>a.type==="art");
const u = B + "/v1/file/" + e.path.split("/").map(encodeURIComponent).join("/");
let r = await fetch(u, { headers: { authorization: "Bearer " + K } });
const buf = Buffer.from(await r.arrayBuffer());
console.log("good key file:", r.status, buf.length === e.bytes, crypto.createHash("sha256").update(buf).digest("hex") === e.sha256);
r = await fetch(u, { headers: { authorization: "Bearer " + K, range: "bytes=0-99" } }); console.log("range:", r.status, r.headers.get("content-range"), (await r.arrayBuffer()).byteLength);
r = await fetch(B + "/v1/manifest", { headers: { authorization: "Bearer " + K } }); const mj = await r.json(); console.log("manifest:", r.status, mj.assets.length);
r = await fetch(u, { headers: { authorization: "Bearer p5a_wrong" } }); console.log("bad key:", r.status);
r = await fetch(u); console.log("no key:", r.status, "cors:", r.headers.get("access-control-allow-origin"));
r = await fetch(B + "/v1/admin/upload/x", { method: "PUT", body: "x" }); console.log("old upload route:", r.status);
r = await fetch("https://pub-x.r2.dev").catch(()=>null);
