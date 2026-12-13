import { useEffect, useMemo, useRef, useState } from "react";
import type { AssetEntry, Manifest } from "../lib/types";
import { copyText, formatBytes } from "../lib/format";
import {
  curlLoopSnippet,
  packageCodeSnippet,
  selectionJson,
  selectionManifest,
  suggestedCliNote,
  triggerDownload,
} from "../lib/exports";
import { downloadEntriesSequential } from "../lib/download";

export function SelectionTray({
  entries,
  licenceKey,
  manifest,
  onRemove,
  onClear,
}: {
  entries: AssetEntry[];
  licenceKey: string;
  manifest: Manifest | null;
  onRemove: (path: string) => void;
  onClear: () => void;
}) {
  const [open, setOpen] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const totalBytes = useMemo(
    () => entries.reduce((n, e) => n + e.bytes, 0),
    [entries],
  );

  function flash(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 1600);
  }

  async function copy(label: string, text: string) {
    const ok = await copyText(text);
    flash(ok ? `${label} copied` : "Copy failed");
  }

  async function runDownload(zip: boolean) {
    if (!entries.length || busy) return;
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setBusy(zip ? "zip" : "files");
    setProgress(`0 / ${entries.length}`);
    try {
      await downloadEntriesSequential(licenceKey, entries, {
        zip,
        signal: ac.signal,
        onProgress: (p) => {
          setProgress(
            p.current
              ? `${p.done} / ${p.total} · ${p.current}`
              : `${p.done} / ${p.total}`,
          );
        },
      });
      flash(zip ? "Zip ready" : "Downloads started");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        flash("Download cancelled");
      } else {
        flash(err instanceof Error ? err.message : "Download failed");
      }
    } finally {
      if (abortRef.current === ac) abortRef.current = null;
      setBusy(null);
      setProgress(null);
    }
  }

  if (!entries.length) return null;

  return (
    <aside className={`tray ${open ? "tray--open" : ""}`}>
      <button
        type="button"
        className="tray__toggle"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span>
          Selection · {entries.length} · {formatBytes(totalBytes)}
        </span>
        <span aria-hidden="true">{open ? "▾" : "▸"}</span>
      </button>

      {open ? (
        <div className="tray__body">
          <ul className="tray__list">
            {entries.map((e) => (
              <li key={e.path}>
                <div>
                  <strong>{e.filename}</strong>
                  <span className="mono">{e.path}</span>
                </div>
                <button type="button" onClick={() => onRemove(e.path)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <div className="tray__actions">
            <button
              type="button"
              className="slash-btn"
              onClick={() => void copy("JSON keys", selectionJson(entries))}
            >
              <span>Copy JSON keys</span>
            </button>
            <button
              type="button"
              className="slash-btn ghost"
              onClick={() =>
                triggerDownload(
                  "p5-selection-manifest.json",
                  selectionManifest(entries, manifest),
                )
              }
            >
              <span>Download manifest</span>
            </button>
            <button
              type="button"
              className="slash-btn ghost"
              onClick={() => void copy("Package code", packageCodeSnippet(entries))}
            >
              <span>Copy package code</span>
            </button>
            <button
              type="button"
              className="slash-btn ghost"
              onClick={() => void copy("curl loop", curlLoopSnippet(entries))}
            >
              <span>Copy curl loop</span>
            </button>
            <button
              type="button"
              className="slash-btn ghost"
              onClick={() => void copy("CLI note", suggestedCliNote(entries))}
            >
              <span>Copy CLI approx</span>
            </button>
            <button
              type="button"
              className="slash-btn"
              disabled={Boolean(busy)}
              onClick={() => void runDownload(false)}
            >
              <span>{busy === "files" ? "Downloading…" : "Download files"}</span>
            </button>
            <button
              type="button"
              className="slash-btn"
              disabled={Boolean(busy)}
              onClick={() => void runDownload(true)}
            >
              <span>{busy === "zip" ? "Zipping…" : "Download ZIP"}</span>
            </button>
            <button type="button" className="slash-btn ghost" onClick={onClear}>
              <span>Clear selection</span>
            </button>
          </div>

          {progress ? <p className="tray__progress mono">{progress}</p> : null}
          <p className="tray__note">
            Downloads use your licence key against this Worker only. The npm
            package has no path-list <code>pull</code> yet — use the copied
            keys/code, or approximate CLI filters.
          </p>
        </div>
      ) : null}

      {toast ? <div className="toast">{toast}</div> : null}

      <style>{`
        .tray {
          position: fixed;
          right: 1rem;
          bottom: 1rem;
          z-index: 45;
          width: min(420px, calc(100vw - 2rem));
          background: #0e0e0e;
          border: 2px solid var(--p5-red);
          box-shadow: 8px 8px 0 #000;
        }
        .tray__toggle {
          width: 100%;
          display: flex;
          justify-content: space-between;
          gap: 1rem;
          appearance: none;
          border: 0;
          background: var(--p5-red);
          color: white;
          padding: 0.75rem 0.9rem;
          cursor: pointer;
          font-family: var(--font-headline);
          letter-spacing: 0.06em;
          text-transform: uppercase;
          font-size: 0.85rem;
        }
        .tray__body {
          padding: 0.85rem;
          max-height: min(55vh, 480px);
          overflow: auto;
        }
        .tray__list {
          list-style: none;
          margin: 0 0 0.85rem;
          padding: 0;
          display: grid;
          gap: 0.45rem;
        }
        .tray__list li {
          display: flex;
          justify-content: space-between;
          gap: 0.6rem;
          align-items: start;
          padding: 0.45rem 0.5rem;
          background: #161616;
          border: 1px solid var(--p5-line);
        }
        .tray__list strong {
          display: block;
          font-family: var(--font-headline);
          font-size: 0.82rem;
        }
        .tray__list .mono {
          display: block;
          margin-top: 0.2rem;
          color: var(--p5-muted);
          font-size: 0.65rem;
          overflow-wrap: anywhere;
        }
        .tray__list button {
          appearance: none;
          border: 0;
          background: transparent;
          color: var(--p5-red-hot);
          cursor: pointer;
          font-family: var(--font-headline);
          font-size: 0.68rem;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          flex-shrink: 0;
        }
        .tray__actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.45rem;
        }
        .tray__actions .slash-btn {
          font-size: 0.72rem;
          padding: 0.65rem 0.85rem;
        }
        .tray__progress {
          margin: 0.7rem 0 0;
          color: var(--p5-red-hot);
          font-size: 0.72rem;
        }
        .tray__note {
          margin: 0.75rem 0 0;
          color: var(--p5-muted);
          font-size: 0.75rem;
          line-height: 1.4;
        }
        .tray__note code {
          font-family: var(--font-mono);
          color: var(--p5-white);
        }
      `}</style>
    </aside>
  );
}
