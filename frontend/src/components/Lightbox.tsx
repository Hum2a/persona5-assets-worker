import { useEffect, useId, useRef, useState } from "react";
import type { AssetEntry } from "../lib/types";
import { formatBytes } from "../lib/format";
import { fetchAssetBlob } from "../lib/api";
import { triggerDownload } from "../lib/exports";

const FOCUSABLE =
  'a[href],button:not([disabled]),textarea,input,select,[tabindex]:not([tabindex="-1"])';

export function Lightbox({
  asset,
  url,
  previewState,
  licenceKey,
  selected,
  onClose,
  onCopyPath,
  onToggleSelect,
  onRetryPreview,
}: {
  asset: AssetEntry;
  url: string | null;
  previewState: "idle" | "loading" | "ready" | "error";
  licenceKey: string;
  selected: boolean;
  onClose: () => void;
  onCopyPath: () => void;
  onToggleSelect: () => void;
  onRetryPreview: () => void;
}) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [dlError, setDlError] = useState<string | null>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const nodes = [
        ...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      ].filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null);
      if (!nodes.length) return;
      const first = nodes[0]!;
      const last = nodes[nodes.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  async function downloadOriginal() {
    setDownloading(true);
    setDlError(null);
    try {
      const blob = await fetchAssetBlob(licenceKey, asset.path);
      triggerDownload(
        asset.filename,
        blob,
        blob.type || "application/octet-stream",
      );
    } catch (err) {
      setDlError(err instanceof Error ? err.message : "Download failed");
    } finally {
      setDownloading(false);
    }
  }

  const metaRows: Array<[string, string]> = [
    ["Type", asset.type],
    ["Game", asset.game || "—"],
    ["Category", asset.category || "—"],
    ["Character", asset.character || "—"],
    ["Size", formatBytes(asset.bytes)],
    ["SHA-256", asset.sha256],
  ];
  if (asset.width && asset.height) {
    metaRows.splice(5, 0, ["Dimensions", `${asset.width} × ${asset.height}`]);
  }
  if (asset.platform) metaRows.push(["Platform", asset.platform]);
  if (asset.outfit) metaRows.push(["Outfit", asset.outfit]);

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <button
        type="button"
        className="lightbox__backdrop"
        aria-label="Close"
        onClick={onClose}
      />
      <div className="lightbox__panel" ref={panelRef}>
        <header>
          <div>
            <p className="mono">{asset.type}</p>
            <h3 id={titleId}>{asset.filename}</h3>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="slash-btn ghost"
            onClick={onClose}
          >
            <span>Close</span>
          </button>
        </header>

        <div className="lightbox__content">
          <div className="lightbox__media">
            {asset.type === "art" && url ? (
              <img src={url} alt="" />
            ) : asset.type === "art" && previewState === "error" ? (
              <div className="lightbox__model">
                <strong>Preview failed</strong>
                <p className="lightbox__hint">
                  Couldn’t load this preview. You can still download the
                  original with your licence key.
                </p>
                <button
                  type="button"
                  className="slash-btn ghost"
                  onClick={onRetryPreview}
                >
                  <span>Retry preview</span>
                </button>
              </div>
            ) : asset.type === "art" ? (
              <div className="lightbox__model">
                <strong>Loading preview…</strong>
              </div>
            ) : (
              <div className="lightbox__model">
                <strong>MODEL ZIP</strong>
                <p>{asset.filename}</p>
                <p className="mono">{formatBytes(asset.bytes)}</p>
                <p className="lightbox__hint">
                  Preview isn’t available for archives — download the original
                  with your licence key, or add it to the selection tray.
                </p>
              </div>
            )}
          </div>

          <aside className="lightbox__meta">
            <h4>Metadata</h4>
            <dl>
              {metaRows.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd
                    className={
                      k === "SHA-256" || k === "Size" ? "mono" : undefined
                    }
                  >
                    {v}
                  </dd>
                </div>
              ))}
              <div>
                <dt>Path</dt>
                <dd className="mono path">{asset.path}</dd>
              </div>
            </dl>
            <div className="lightbox__actions">
              <button type="button" className="slash-btn" onClick={onCopyPath}>
                <span>Copy path</span>
              </button>
              <button
                type="button"
                className="slash-btn ghost"
                onClick={onToggleSelect}
              >
                <span>{selected ? "Deselect" : "Select"}</span>
              </button>
              <button
                type="button"
                className="slash-btn"
                disabled={downloading}
                onClick={() => void downloadOriginal()}
              >
                <span>
                  {downloading ? "Downloading…" : "Download original"}
                </span>
              </button>
            </div>
            {dlError ? <p className="lightbox__error">{dlError}</p> : null}
          </aside>
        </div>
      </div>
      <style>{`
        .lightbox {
          position: fixed;
          inset: 0;
          z-index: 50;
          display: grid;
          place-items: center;
          padding: 1rem;
        }
        .lightbox__backdrop {
          position: absolute;
          inset: 0;
          border: 0;
          background: rgba(0, 0, 0, 0.82);
          cursor: pointer;
        }
        .lightbox__panel {
          position: relative;
          width: min(1100px, 100%);
          max-height: min(94vh, 960px);
          overflow: auto;
          background: #101010;
          border: 2px solid var(--p5-red);
          box-shadow: 12px 12px 0 #000;
          display: grid;
          grid-template-rows: auto 1fr;
        }
        .lightbox__panel header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 0.9rem 1rem;
          border-bottom: 1px solid var(--p5-line);
        }
        .lightbox__panel h3 {
          margin: 0.15rem 0 0;
          font-family: var(--font-headline);
          font-size: 1.1rem;
        }
        .lightbox__panel > header .mono {
          margin: 0;
          color: var(--p5-red-hot);
          font-size: 0.72rem;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }
        .lightbox__content {
          display: grid;
          grid-template-columns: 1fr;
        }
        .lightbox__media {
          min-height: 240px;
          display: grid;
          place-items: center;
          background:
            linear-gradient(135deg, rgba(230, 0, 18, 0.12), transparent 40%),
            #080808;
          padding: 1rem;
        }
        .lightbox__media img {
          max-height: min(70vh, 720px);
          width: auto;
          max-width: 100%;
          object-fit: contain;
          box-shadow: 0 0 0 2px #000, 8px 8px 0 rgba(230, 0, 18, 0.55);
        }
        .lightbox__model {
          text-align: center;
          padding: 2rem 1rem;
          max-width: 28rem;
          display: grid;
          gap: 0.75rem;
          justify-items: center;
        }
        .lightbox__model strong {
          font-family: var(--font-display);
          font-size: 2rem;
          letter-spacing: 0.08em;
          color: var(--p5-red);
        }
        .lightbox__hint {
          margin: 0;
          color: var(--p5-muted);
          line-height: 1.4;
          font-size: 0.9rem;
        }
        .lightbox__meta {
          padding: 1rem;
          border-top: 1px solid var(--p5-line);
          background: #0c0c0c;
        }
        .lightbox__meta h4 {
          margin: 0 0 0.7rem;
          font-family: var(--font-display);
          letter-spacing: 0.08em;
          font-size: 1.3rem;
        }
        .lightbox__meta dl {
          margin: 0;
          display: grid;
          gap: 0.45rem;
        }
        .lightbox__meta dl > div {
          display: grid;
          grid-template-columns: 7rem 1fr;
          gap: 0.5rem;
        }
        .lightbox__meta dt {
          color: var(--p5-muted);
          font-size: 0.72rem;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }
        .lightbox__meta dd {
          margin: 0;
          overflow-wrap: anywhere;
          font-size: 0.88rem;
        }
        .lightbox__meta .path {
          font-size: 0.72rem;
          color: var(--p5-muted);
        }
        .lightbox__actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-top: 1rem;
        }
        .lightbox__error {
          margin: 0.7rem 0 0;
          color: var(--p5-danger);
          font-size: 0.85rem;
        }
        @media (min-width: 900px) {
          .lightbox__content {
            grid-template-columns: 1.35fr 0.9fr;
          }
          .lightbox__meta {
            border-top: 0;
            border-left: 1px solid var(--p5-line);
          }
        }
      `}</style>
    </div>
  );
}
