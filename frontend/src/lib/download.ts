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
  const usedNames = new Map<string, number>();

  for (let i = 0; i < entries.length; i += 1) {
    if (opts.signal?.aborted) throw new DOMException("Aborted", "AbortError");
    const entry = entries[i];
    opts.onProgress?.({ done: i, total, current: entry.filename });

    const blob = await fetchAssetBlob(licenceKey, entry.path);
    const buf = new Uint8Array(await blob.arrayBuffer());

    if (opts.zip) {
      const zipPath = uniqueName(entry.path.replace(/^assets\//, ""), usedNames);
      files[zipPath] = buf;
    } else {
      const name = uniqueName(entry.filename, usedNames);
      triggerDownload(name, new Blob([buf], { type: blob.type || "application/octet-stream" }));
      // Give the browser a beat between multiple downloads.
      await wait(120);
    }
  }

  if (opts.zip) {
    opts.onProgress?.({ done: total, total, current: "Zipping…" });
    const zipped = zipSync(files, { level: 6 });
    triggerDownload(
      `p5-selection-${entries.length}.zip`,
      new Blob([zipped], { type: "application/zip" }),
    );
  }

  opts.onProgress?.({ done: total, total });
}

function uniqueName(name: string, used: Map<string, number>): string {
  const count = used.get(name) ?? 0;
  used.set(name, count + 1);
  if (count === 0) return name;
  const dot = name.lastIndexOf(".");
  if (dot <= 0) return `${name} (${count + 1})`;
  return `${name.slice(0, dot)} (${count + 1})${name.slice(dot)}`;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}
