import { CodeBlock } from "./CodeBlock";

const endpoints = [
  {
    method: "GET",
    path: "/health",
    auth: false,
    detail: "Liveness probe. No licence key required.",
  },
  {
    method: "GET",
    path: "/v1/manifest",
    auth: true,
    detail: "Full asset index (JSON) from the private R2 bucket.",
  },
  {
    method: "GET",
    path: "/v1/file/<key>",
    auth: true,
    detail: "Fetch one object. Key must start with assets/. Supports Range.",
  },
];

const curlHealth = `curl https://p5.humza.website/health`;

const curlManifest = `curl -H "Authorization: Bearer $P5_ASSETS_KEY" \\
  https://p5.humza.website/v1/manifest -o remote-manifest.json`;

const fetchSnippet = `const res = await fetch("/v1/file/" + encodeURIComponent(path).replace(/%2F/g, "/"), {
  headers: { Authorization: "Bearer " + licenceKey },
});
const blob = await res.blob();`;

export function EndpointRef() {
  return (
    <section className="section endpoints" id="api">
      <div className="container">
        <h2 className="section-title">Endpoint reference</h2>
        <p className="section-lead">
          Same-origin from this site. The Worker still sends no CORS headers —
          call it from scripts with a bearer token, or explore below with your
          licence key stored only in localStorage.
        </p>

        <div className="endpoints__table" role="table" aria-label="Endpoints">
          <div className="endpoints__head" role="row">
            <span role="columnheader">Method</span>
            <span role="columnheader">Path</span>
            <span role="columnheader">Auth</span>
            <span role="columnheader">Notes</span>
          </div>
          {endpoints.map((ep) => (
            <div className="endpoints__row" role="row" key={ep.path}>
              <span role="cell" className="mono method">
                {ep.method}
              </span>
              <span role="cell" className="mono">
                {ep.path}
              </span>
              <span role="cell">{ep.auth ? "Bearer" : "None"}</span>
              <span role="cell">{ep.detail}</span>
            </div>
          ))}
        </div>

        <div className="endpoints__snippets">
          <CodeBlock label="Health" code={curlHealth} />
          <CodeBlock label="Manifest" code={curlManifest} />
          <CodeBlock label="Fetch file" code={fetchSnippet} language="js" />
        </div>

        <p className="endpoints__docs">
          Full HTTP details, errors, and rate limits live in the{" "}
          <a
            href="https://personaassets.humza.website/worker"
            target="_blank"
            rel="noreferrer"
          >
            Worker docs
          </a>
          .
        </p>
      </div>

      <style>{`
        .endpoints__table {
          display: grid;
          gap: 0.45rem;
          margin-bottom: 1.5rem;
        }
        .endpoints__head,
        .endpoints__row {
          display: grid;
          grid-template-columns: 4.5rem 1fr;
          gap: 0.35rem 1rem;
          padding: 0.85rem 1rem;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--p5-line);
        }
        .endpoints__head {
          font-family: var(--font-mono);
          font-size: 0.7rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--p5-muted);
          background: rgba(230, 0, 18, 0.08);
        }
        .endpoints__row .method {
          color: var(--p5-red-hot);
          font-weight: 600;
        }
        .endpoints__snippets {
          display: grid;
          gap: 0.9rem;
        }
        .endpoints__docs {
          margin: 1.4rem 0 0;
          color: var(--p5-muted);
        }
        .endpoints__docs a {
          color: var(--p5-red-hot);
          font-weight: 600;
        }
        @media (min-width: 820px) {
          .endpoints__head,
          .endpoints__row {
            grid-template-columns: 5rem 14rem 5rem 1fr;
            align-items: center;
          }
          .endpoints__snippets {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  );
}
