import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import type { AssetEntry, Manifest } from "../lib/types";
import {
  MOCK_LICENCE_KEY,
  fetchAssetBlob,
  fetchManifest,
} from "../lib/api";
import { clearLicenceKey, loadLicenceKey, saveLicenceKey } from "../lib/storage";
import {
  clearSelectionPaths,
  loadSelectionPaths,
  saveSelectionPaths,
} from "../lib/selection";
import { copyText, formatBytes, uniqueSorted } from "../lib/format";
import { isMockEnabled } from "../lib/mock";
import { LockedState } from "./LockedState";
import { AssetCard } from "./AssetCard";
import { Lightbox } from "./Lightbox";
import { SelectionTray } from "./SelectionTray";

type Filters = {
  q: string;
  game: string;
  category: string;
  character: string;
  type: "" | "art" | "model";
};

const emptyFilters: Filters = {
  q: "",
  game: "",
  category: "",
  character: "",
  type: "",
};

export function Explorer() {
  const [keyInput, setKeyInput] = useState(() => loadLicenceKey());
  const [activeKey, setActiveKey] = useState(() => loadLicenceKey());
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [toast, setToast] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<AssetEntry | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [lightboxPreview, setLightboxPreview] = useState<
    "idle" | "loading" | "ready" | "error"
  >("idle");
  const [previewNonce, setPreviewNonce] = useState(0);
  const [selectedPaths, setSelectedPaths] = useState<string[]>(() =>
    loadSelectionPaths(),
  );
  const lastTogglePath = useRef<string | null>(null);

  const deferredQ = useDeferredValue(filters.q);
  const selectedSet = useMemo(() => new Set(selectedPaths), [selectedPaths]);

  useEffect(() => {
    saveSelectionPaths(selectedPaths);
  }, [selectedPaths]);

  useEffect(() => {
    if (!activeKey) {
      setManifest(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    void fetchManifest(activeKey)
      .then((data) => {
        if (cancelled) return;
        setManifest(data);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setManifest(null);
        setError(err instanceof Error ? err.message : "Failed to load manifest");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeKey]);

  useEffect(() => {
    let revoked: string | null = null;
    let cancelled = false;
    const ac = new AbortController();

    async function load() {
      setLightboxUrl(null);
      if (!lightbox || !activeKey) {
        setLightboxPreview("idle");
        return;
      }
      if (lightbox.type !== "art") {
        setLightboxPreview("idle");
        return;
      }
      setLightboxPreview("loading");
      try {
        const blob = await fetchAssetBlob(activeKey, lightbox.path, ac.signal);
        if (cancelled) return;
        const url = URL.createObjectURL(blob);
        revoked = url;
        setLightboxUrl(url);
        setLightboxPreview("ready");
      } catch (err) {
        if (cancelled || (err instanceof DOMException && err.name === "AbortError")) {
          return;
        }
        setLightboxUrl(null);
        setLightboxPreview("error");
      }
    }

    void load();
    return () => {
      cancelled = true;
      ac.abort();
      if (revoked) URL.revokeObjectURL(revoked);
    };
  }, [lightbox, activeKey, previewNonce]);

  const games = useMemo(
    () => uniqueSorted(manifest?.assets.map((a) => a.game) ?? []),
    [manifest],
  );
  const categories = useMemo(
    () => uniqueSorted(manifest?.assets.map((a) => a.category) ?? []),
    [manifest],
  );
  const characters = useMemo(
    () => uniqueSorted(manifest?.assets.map((a) => a.character) ?? []),
    [manifest],
  );

  const filtered = useMemo(() => {
    if (!manifest) return [];
    const q = deferredQ.trim().toLowerCase();
    return manifest.assets.filter((asset) => {
      if (filters.type && asset.type !== filters.type) return false;
      if (filters.game && asset.game !== filters.game) return false;
      if (filters.category && asset.category !== filters.category) return false;
      if (filters.character && asset.character !== filters.character) return false;
      if (!q) return true;
      const hay = [
        asset.filename,
        asset.path,
        asset.id,
        asset.game,
        asset.category,
        asset.character,
        asset.outfit,
        asset.platform,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [manifest, deferredQ, filters.type, filters.game, filters.category, filters.character]);

  const selectedEntries = useMemo(() => {
    if (!manifest) {
      return selectedPaths.map(
        (path) =>
          ({
            id: path,
            type: path.includes("/models/") ? "model" : "art",
            game: null,
            category: null,
            character: null,
            filename: path.split("/").pop() || path,
            path,
            bytes: 0,
            sha256: "",
          }) satisfies AssetEntry,
      );
    }
    const byPath = new Map(manifest.assets.map((a) => [a.path, a]));
    return selectedPaths
      .map((p) => byPath.get(p))
      .filter((a): a is AssetEntry => Boolean(a));
  }, [manifest, selectedPaths]);

  const filteredSelectedCount = useMemo(
    () => filtered.reduce((n, a) => n + (selectedSet.has(a.path) ? 1 : 0), 0),
    [filtered, selectedSet],
  );

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(null), 1600);
  }

  function unlock(nextKey: string) {
    const trimmed = nextKey.trim();
    setKeyInput(trimmed);
    setActiveKey(trimmed);
    saveLicenceKey(trimmed);
    setFilters(emptyFilters);
    lastTogglePath.current = null;
  }

  function lock() {
    setKeyInput("");
    setActiveKey("");
    clearLicenceKey();
    setManifest(null);
    setLightbox(null);
    setError(null);
  }

  async function copyPath(path: string) {
    const ok = await copyText(path);
    showToast(ok ? "Path copied" : "Copy failed");
  }

  function setPaths(next: string[]) {
    setSelectedPaths([...new Set(next)]);
  }

  function toggleAt(index: number, shiftKey: boolean) {
    const asset = filtered[index];
    if (!asset) return;

    const anchorIndex = lastTogglePath.current
      ? filtered.findIndex((a) => a.path === lastTogglePath.current)
      : -1;

    if (shiftKey && anchorIndex >= 0) {
      const start = Math.min(anchorIndex, index);
      const end = Math.max(anchorIndex, index);
      const range = filtered.slice(start, end + 1).map((a) => a.path);
      const shouldSelect = !selectedSet.has(asset.path);
      setPaths(
        shouldSelect
          ? [...selectedPaths, ...range]
          : selectedPaths.filter((p) => !range.includes(p)),
      );
    } else {
      setPaths(
        selectedSet.has(asset.path)
          ? selectedPaths.filter((p) => p !== asset.path)
          : [...selectedPaths, asset.path],
      );
    }
    lastTogglePath.current = asset.path;
  }

  function selectAllFiltered() {
    setPaths([...selectedPaths, ...filtered.map((a) => a.path)]);
    showToast(`Selected ${filtered.length} in filter`);
  }

  function clearFilteredSelection() {
    const filteredPaths = new Set(filtered.map((a) => a.path));
    setPaths(selectedPaths.filter((p) => !filteredPaths.has(p)));
  }

  function clearAllSelection() {
    setPaths([]);
    clearSelectionPaths();
  }

  const locked = !activeKey;

  return (
    <section className="section explorer" id="explorer">
      <div className="container">
        <h2 className="section-title">Asset explorer</h2>
        <p className="section-lead">
          Paste your licence key to pull <code>/v1/manifest</code>, browse with
          filters, open a full lightbox, and multi-select assets into a
          persistent tray for export / download.
        </p>

        <form
          className="explorer__auth"
          onSubmit={(e) => {
            e.preventDefault();
            unlock(keyInput);
          }}
        >
          <label className="sr-only" htmlFor="licence-key">
            Licence key
          </label>
          <input
            id="licence-key"
            type="password"
            autoComplete="off"
            spellCheck={false}
            placeholder="Authorization Bearer licence key"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
          />
          <button type="submit" className="slash-btn">
            <span>{activeKey ? "Reload" : "Unlock"}</span>
          </button>
          {activeKey ? (
            <button type="button" className="slash-btn ghost" onClick={lock}>
              <span>Clear key</span>
            </button>
          ) : null}
        </form>

        {isMockEnabled(activeKey) ? (
          <p className="explorer__mock">
            Mock mode — local placeholder data only. Not production R2.
          </p>
        ) : null}

        {locked ? (
          <LockedState onUseMock={() => unlock(MOCK_LICENCE_KEY)} />
        ) : (
          <>
            <div className="explorer__filters">
              <input
                type="search"
                placeholder="Search filename, path, character…"
                value={filters.q}
                onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
              />
              <select
                value={filters.type}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    type: e.target.value as Filters["type"],
                  }))
                }
              >
                <option value="">All types</option>
                <option value="art">Art</option>
                <option value="model">Models</option>
              </select>
              <select
                value={filters.game}
                onChange={(e) => setFilters((f) => ({ ...f, game: e.target.value }))}
              >
                <option value="">All games</option>
                {games.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <select
                value={filters.category}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, category: e.target.value }))
                }
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={filters.character}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, character: e.target.value }))
                }
              >
                <option value="">All characters</option>
                {characters.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="explorer__toolbar">
              <div className="explorer__status mono">
                {loading
                  ? "Loading manifest…"
                  : error
                    ? error
                    : `${filtered.length} shown · ${filteredSelectedCount} selected in filter · ${selectedPaths.length} total · ${formatBytes(selectedEntries.reduce((n, e) => n + e.bytes, 0))}`}
              </div>
              <div className="explorer__select-actions">
                <button type="button" className="slash-btn ghost" onClick={selectAllFiltered} disabled={!filtered.length}>
                  <span>Select all in filter</span>
                </button>
                <button
                  type="button"
                  className="slash-btn ghost"
                  onClick={clearFilteredSelection}
                  disabled={!filteredSelectedCount}
                >
                  <span>Clear filter selection</span>
                </button>
              </div>
            </div>
            <p className="explorer__hint">
              Tip: checkboxes support <kbd>Shift</kbd>+click for ranges. Selection
              persists in localStorage across reloads.
            </p>

            {!loading && !error ? (
              <div className="explorer__grid">
                {filtered.map((asset, index) => (
                  <AssetCard
                    key={asset.id}
                    asset={asset}
                    licenceKey={activeKey}
                    selected={selectedSet.has(asset.path)}
                    onToggle={(shift) => toggleAt(index, shift)}
                    onOpen={() => setLightbox(asset)}
                    onCopy={() => void copyPath(asset.path)}
                  />
                ))}
              </div>
            ) : null}
          </>
        )}
      </div>

      {lightbox && activeKey ? (
        <Lightbox
          asset={lightbox}
          url={lightboxUrl}
          previewState={lightboxPreview}
          licenceKey={activeKey}
          selected={selectedSet.has(lightbox.path)}
          onClose={() => setLightbox(null)}
          onCopyPath={() => void copyPath(lightbox.path)}
          onRetryPreview={() => setPreviewNonce((n) => n + 1)}
          onToggleSelect={() => {
            const idx = filtered.findIndex((a) => a.path === lightbox.path);
            if (idx >= 0) toggleAt(idx, false);
            else {
              setPaths(
                selectedSet.has(lightbox.path)
                  ? selectedPaths.filter((p) => p !== lightbox.path)
                  : [...selectedPaths, lightbox.path],
              );
              lastTogglePath.current = lightbox.path;
            }
          }}
        />
      ) : null}

      {activeKey ? (
        <SelectionTray
          entries={selectedEntries}
          licenceKey={activeKey}
          manifest={manifest}
          onRemove={(path) => setPaths(selectedPaths.filter((p) => p !== path))}
          onClear={clearAllSelection}
        />
      ) : null}

      {toast ? <div className="toast">{toast}</div> : null}

      <style>{`
        .explorer code {
          font-family: var(--font-mono);
          font-size: 0.86em;
          color: var(--p5-red-hot);
        }
        .explorer__auth {
          display: grid;
          grid-template-columns: 1fr;
          gap: 0.7rem;
          margin-bottom: 1rem;
        }
        .explorer__auth input,
        .explorer__filters input,
        .explorer__filters select {
          width: 100%;
          appearance: none;
          border: 1px solid var(--p5-line);
          background: #0d0d0d;
          color: var(--p5-white);
          padding: 0.85rem 0.95rem;
          font-family: var(--font-mono);
          font-size: 0.86rem;
          clip-path: polygon(0 8%, 100% 0, 100% 92%, 0 100%);
        }
        .explorer__auth input:focus,
        .explorer__filters input:focus,
        .explorer__filters select:focus {
          outline: 2px solid var(--p5-red);
          outline-offset: 2px;
        }
        .explorer__mock {
          margin: 0 0 1rem;
          color: var(--p5-red-hot);
          font-family: var(--font-mono);
          font-size: 0.78rem;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }
        .explorer__filters {
          display: grid;
          gap: 0.65rem;
          margin: 1.1rem 0 0.85rem;
        }
        .explorer__toolbar {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 0.45rem;
        }
        .explorer__status {
          color: var(--p5-muted);
          font-size: 0.78rem;
        }
        .explorer__select-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.45rem;
        }
        .explorer__select-actions .slash-btn {
          font-size: 0.72rem;
          padding: 0.6rem 0.85rem;
        }
        .explorer__hint {
          margin: 0 0 1rem;
          color: var(--p5-muted);
          font-size: 0.8rem;
        }
        .explorer__hint kbd {
          font-family: var(--font-mono);
          border: 1px solid var(--p5-line);
          padding: 0.05rem 0.3rem;
          background: #151515;
        }
        .explorer__grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
          gap: 0.9rem;
          padding-bottom: 6rem;
        }
        .toast {
          position: fixed;
          left: 50%;
          bottom: 1.25rem;
          transform: translateX(-50%) skewX(-8deg);
          z-index: 60;
          background: var(--p5-red);
          color: white;
          padding: 0.7rem 1rem;
          font-family: var(--font-headline);
          letter-spacing: 0.06em;
          text-transform: uppercase;
          box-shadow: 5px 5px 0 #000;
        }
        @media (min-width: 720px) {
          .explorer__auth {
            grid-template-columns: 1fr auto auto;
            align-items: center;
          }
          .explorer__filters {
            grid-template-columns: 1.4fr repeat(4, minmax(0, 1fr));
          }
        }
      `}</style>
    </section>
  );
}
