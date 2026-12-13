import { zipSync } from "fflate";
import type { AssetEntry } from "./types";
import { fetchAssetBlob } from "./api";
import { triggerDownload } from "./exports";

export type DownloadProgress = {
  done: number;
  total: number;
  current?: string;
  error?: string;
};

export async function downloadEntriesSequential(
  licenceKey: string,
  entries: AssetEntry[],
  opts: {
    zip: boolean;
    onProgress?: (p: DownloadProgress) => void;
    signal?: AbortSignal;
  },
): Promise<void> {
  const total = entries.length;
  const files: Record<string, Uint8Array> = {};
  const usedNames = new Set<string>();

  for (let i = 0; i < entries.length; i += 1) {
    if (opts.signal?.aborted) throw new DOMException("Aborted", "AbortError");
    const entry = entries[i];
    opts.onProgress?.({ done: i, total, current: entry.filename });

    const blob = await fetchAssetBlob(licenceKey, entry.path, opts.signal);
    const buf = new Uint8Array(await blob.arrayBuffer());

    if (opts.zip) {
      const zipPath = uniqueName(entry.path.replace(/^assets\//, ""), usedNames);
      files[zipPath] = buf;
    } else {
      const name = uniqueName(entry.filename, usedNames);
      triggerDownload(
        name,
        new Blob([buf], { type: blob.type || "application/octet-stream" }),
      );
      await wait(120, opts.signal);
    }
  }

  if (opts.zip) {
    if (opts.signal?.aborted) throw new DOMException("Aborted", "AbortError");
    opts.onProgress?.({ done: total, total, current: "Zipping…" });
    const zipped = zipSync(files, { level: 6 });
    triggerDownload(
      `p5-selection-${entries.length}.zip`,
      new Blob([zipped], { type: "application/zip" }),
    );
  }

  opts.onProgress?.({ done: total, total });
}

/** Ensure every emitted name is unique, including collision with prior suffixes. */
function uniqueName(name: string, used: Set<string>): string {
  if (!used.has(name)) {
    used.add(name);
    return name;
  }
  const dot = name.lastIndexOf(".");
  const stem = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : "";
  let n = 2;
  let candidate = `${stem} (${n})${ext}`;
  while (used.has(candidate)) {
    n += 1;
    candidate = `${stem} (${n})${ext}`;
  }
  used.add(candidate);
  return candidate;
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const id = window.setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        window.clearTimeout(id);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });
}
