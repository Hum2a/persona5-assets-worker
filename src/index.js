// persona5-assets-api: licence-gated access to the private persona5-assets R2 bucket.
// `/` serves the Phantom Thieves UI (Workers static assets). API lives under `/v1/*`.
const enc = new TextEncoder();

async function keyMatches(provided, expected) {
  if (!provided || !expected) return false;
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(provided)),
    crypto.subtle.digest("SHA-256", enc.encode(expected)),
  ]);
  return crypto.subtle.timingSafeEqual(a, b);
}

function json(status, body, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...extra },
  });
}

function bearer(request) {
  const h = request.headers.get("authorization") || "";
  const m = /^Bearer\s+(.+)$/i.exec(h.trim());
  return m ? m[1].trim() : "";
}

async function limited(binding, key) {
  if (!binding) return false;
  try {
    const { success } = await binding.limit({ key });
    return !success;
  } catch {
    return false;
  }
}

function objectResponse(obj, method, fullSize, ranged = false) {
  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set("etag", obj.httpEtag);
  headers.set("accept-ranges", "bytes");
  headers.set("cache-control", "private, no-store");
  if (obj.checksums && obj.checksums.sha256) {
    const hex = [...new Uint8Array(obj.checksums.sha256)].map((x) => x.toString(16).padStart(2, "0")).join("");
    headers.set("x-sha256", hex);
  }
  if (obj.customMetadata && obj.customMetadata.sha256) headers.set("x-sha256", obj.customMetadata.sha256);
  let status = 200;
  if (ranged && obj.range && "offset" in obj.range) {
    const offset = obj.range.offset || 0;
    const length = obj.range.length ?? fullSize - offset;
    headers.set("content-range", `bytes ${offset}-${offset + length - 1}/${fullSize}`);
    headers.set("content-length", String(length));
    status = 206;
  } else {
    headers.set("content-length", String(obj.size));
  }
  return new Response(method === "HEAD" || !("body" in obj) ? null : obj.body, { status, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const ip = request.headers.get("cf-connecting-ip") || "unknown";

    // Public liveness only. The marketing UI is served from the ASSETS binding at `/`.
    if (url.pathname === "/health") {
      return json(200, { ok: true, service: "persona5-assets-api" });
    }

    // Non-API traffic should be handled by static assets (see wrangler `assets.run_worker_first`).
    if (!url.pathname.startsWith("/v1/")) {
      if (env.ASSETS) return env.ASSETS.fetch(request);
      return json(404, { error: "Not found" });
    }

    const token = bearer(request);
    if (!(await keyMatches(token, env.LICENCE_KEY))) {
      if (await limited(env.AUTH_FAIL_LIMITER, "fail:" + ip)) {
        return json(429, { error: "Too many failed attempts. Try again later." }, { "retry-after": "60" });
      }
      return json(401, { error: "Missing or invalid licence key. Send Authorization: Bearer <P5_ASSETS_KEY>." }, { "www-authenticate": 'Bearer realm="persona5-assets"' });
    }

    if (await limited(env.API_LIMITER, "ok:" + ip)) {
      return json(429, { error: "Rate limit exceeded. Slow down and retry." }, { "retry-after": "10" });
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return json(405, { error: "Method not allowed" }, { allow: "GET, HEAD" });
    }

    if (url.pathname === "/v1/manifest") {
      const obj = await env.BUCKET.get("manifest.json");
      if (!obj) return json(404, { error: "manifest.json not found in bucket" });
      return objectResponse(obj, request.method, obj.size);
    }

    if (url.pathname.startsWith("/v1/file/")) {
      let key;
      try {
        key = decodeURIComponent(url.pathname.slice("/v1/file/".length));
      } catch {
        return json(400, { error: "Bad key encoding" });
      }
      if (!key || key.includes("..") || !key.startsWith("assets/")) return json(400, { error: "Invalid key" });
      const head = await env.BUCKET.head(key);
      if (!head) return json(404, { error: "Not found", key });
      if (request.method === "HEAD") return objectResponse(head, "HEAD", head.size);
      const obj = await env.BUCKET.get(key, { range: request.headers, onlyIf: request.headers });
      if (!obj) return json(404, { error: "Not found", key });
      if (!("body" in obj)) return new Response(null, { status: 304, headers: { etag: obj.httpEtag } });
      return objectResponse(obj, "GET", head.size, request.headers.has("range"));
    }

    return json(404, { error: "Not found" });
  },
};
