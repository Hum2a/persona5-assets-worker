import { useEffect, useRef, useState } from "react";
import type { AssetEntry } from "../lib/types";
import { fetchAssetBlob } from "../lib/api";
import { formatBytes } from "../lib/format";

export function AssetCard({
  asset,
  licenceKey,
  selected,
  onToggle,
  onOpen,
  onCopy,
}: {
  asset: AssetEntry;
  licenceKey: string;
  selected: boolean;
  onToggle: (shiftKey: boolean) => void;
  onOpen: () => void;
  onCopy: () => void;
}) {
  const rootRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const [thumb, setThumb] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px 0px", threshold: 0.01 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    let revoked: string | null = null;
    let cancelled = false;
    const ac = new AbortController();

    async function load() {
      if (!inView || asset.type !== "art") return;
      try {
        const blob = await fetchAssetBlob(licenceKey, asset.path, ac.signal);
        if (cancelled) return;
        const url = URL.createObjectURL(blob);
        revoked = url;
        setThumb(url);
      } catch (err) {
        if (cancelled || (err instanceof DOMException && err.name === "AbortError")) return;
        setFailed(true);
      }
    }

    void load();
    return () => {
      cancelled = true;
      ac.abort();
      if (revoked) URL.revokeObjectURL(revoked);
    };
  }, [asset.path, asset.type, licenceKey, inView]);

  return (
    <article
      ref={rootRef}
      className={`card ${selected ? "card--selected" : ""}`}
    >
      <label className="card__check">
        <input
          type="checkbox"
          checked={selected}
          onChange={(e) =>
            onToggle(
              e.nativeEvent instanceof MouseEvent
                ? e.nativeEvent.shiftKey
                : false,
            )
          }
          onClick={(e) => {
            if (e.shiftKey) {
              e.preventDefault();
              onToggle(true);
            }
          }}
          aria-label={`Select ${asset.filename}`}
        />
      </label>
      <button type="button" className="card__media" onClick={onOpen}>
        {asset.type === "art" && thumb ? (
          <img src={thumb} alt="" loading="lazy" />
        ) : (
          <div className={`card__fallback ${asset.type}`}>
            <span>
              {asset.type === "model"
                ? "ZIP"
                : failed
                  ? "!"
                  : inView
                    ? "…"
                    : "◇"}
            </span>
            <strong>{asset.category || asset.type}</strong>
          </div>
        )}
      </button>
      <div className="card__body">
        <p className="card__meta">
          {[asset.game, asset.category, asset.character]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <h3 title={asset.filename}>{asset.filename}</h3>
        <div className="card__row">
          <span className="mono">{formatBytes(asset.bytes)}</span>
          <button type="button" onClick={onCopy}>
            Copy path
          </button>
        </div>
      </div>
      <style>{`
        .card {
          position: relative;
          background: #121212;
          border: 1px solid var(--p5-line);
          clip-path: polygon(0 0, 100% 0, 100% 96%, 0 100%);
          overflow: hidden;
          transition: transform 220ms var(--ease-out), border-color 180ms ease;
        }
        .card--selected {
          border-color: var(--p5-red);
          box-shadow: inset 0 0 0 1px var(--p5-red);
        }
        .card:hover {
          transform: translateY(-4px) skewX(-1deg);
          border-color: rgba(230, 0, 18, 0.65);
        }
        .card__check {
          position: absolute;
          top: 0.55rem;
          left: 0.55rem;
          z-index: 2;
          width: 1.35rem;
          height: 1.35rem;
          display: grid;
          place-items: center;
          background: rgba(0, 0, 0, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.35);
          clip-path: polygon(0 15%, 100% 0, 100% 85%, 0 100%);
        }
        .card__check input {
          width: 0.95rem;
          height: 0.95rem;
          accent-color: var(--p5-red);
          cursor: pointer;
        }
        .card__media {
          appearance: none;
          border: 0;
          padding: 0;
          width: 100%;
          aspect-ratio: 4 / 5;
          background: #0a0a0a;
          cursor: pointer;
          display: block;
          overflow: hidden;
        }
        .card__media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 320ms var(--ease-out);
        }
        .card:hover .card__media img {
          transform: scale(1.04);
        }
        .card__fallback {
          width: 100%;
          height: 100%;
          display: grid;
          place-content: center;
          gap: 0.35rem;
          background:
            repeating-linear-gradient(
              -28deg,
              rgba(230, 0, 18, 0.16) 0 10px,
              transparent 10px 20px
            ),
            #151515;
          color: var(--p5-white);
        }
        .card__fallback span {
          font-family: var(--font-display);
          font-size: 2.4rem;
          letter-spacing: 0.08em;
          color: var(--p5-red);
        }
        .card__fallback strong {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--p5-muted);
        }
        .card__body {
          padding: 0.85rem 0.9rem 1rem;
        }
        .card__meta {
          margin: 0 0 0.25rem;
          color: var(--p5-muted);
          font-size: 0.72rem;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .card h3 {
          margin: 0;
          font-family: var(--font-headline);
          font-size: 0.95rem;
          line-height: 1.2;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .card__row {
          margin-top: 0.7rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
        }
        .card__row .mono {
          color: var(--p5-muted);
          font-size: 0.72rem;
        }
        .card__row button {
          appearance: none;
          border: 0;
          background: transparent;
          color: var(--p5-red-hot);
          cursor: pointer;
          font-family: var(--font-headline);
          font-size: 0.72rem;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          padding: 0;
        }
        .card__row button:hover {
          color: var(--p5-white);
        }
      `}</style>
    </article>
  );
}
