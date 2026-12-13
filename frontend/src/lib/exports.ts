import type { AssetEntry, Manifest } from "./types";
import { encodeAssetPath } from "./api";
import { formatBytes } from "./format";

export function selectionJson(entries: AssetEntry[]): string {
  return JSON.stringify(
    {
      paths: entries.map((e) => e.path),
      ids: entries.map((e) => e.id),
      assets: entries.map((e) => ({
        id: e.id,
        path: e.path,
        type: e.type,
        filename: e.filename,
        bytes: e.bytes,
        sha256: e.sha256,
        game: e.game,
        category: e.category,
        character: e.character,
      })),
    },
    null,
    2,
  );
}

export function selectionManifest(
  entries: AssetEntry[],
  source: Manifest | null,
): string {
  return JSON.stringify(
    {
      name: "@hum2a/persona5-assets/selection",
      generatedAt: new Date().toISOString(),
      notice:
        source?.notice ||
        "Personal-use selection export. Assets © ATLUS / SEGA / P-Studio.",
      count: entries.length,
      totalBytes: entries.reduce((n, e) => n + e.bytes, 0),
      paths: entries.map((e) => e.path),
      assets: entries,
    },
    null,
    2,
  );
}

export function packageCodeSnippet(entries: AssetEntry[]): string {
  const paths = entries.map((e) => e.path);
  const ids = entries.map((e) => e.id);
  return `// Selected ${entries.length} asset(s) from the P5 Assets explorer.
// NOTE: @hum2a/persona5-assets pull()/CLI cannot yet filter by an explicit
// key/path/id list — only type/game/category/character/platform/search.
// Suggested package follow-up: pull({ paths: [...] }) / --paths file.
import { find, fileUrl, authHeaders } from "@hum2a/persona5-assets";

const selectedIds = ${JSON.stringify(ids, null, 2)};

const selectedPaths = ${JSON.stringify(paths, null, 2)};

const entries = selectedIds.map((id) => {
  const entry = find(id);
  if (!entry) throw new Error("Missing manifest entry: " + id);
  return entry;
});

for (const entry of entries) {
  const res = await fetch(fileUrl(entry), { headers: authHeaders() });
  if (!res.ok) throw new Error(\`HTTP \${res.status} for \${entry.path}\`);
  // const buf = Buffer.from(await res.arrayBuffer());
}
`;
}

export function curlLoopSnippet(
  entries: AssetEntry[],
  baseUrl = "https://p5.humza.website",
): string {
  const items = entries
    .map((e) => `  "${encodeAssetPath(e.path)}|${e.filename.replace(/"/g, '\\"')}"`)
    .join(" \\\n");
  return `# Sequential download of ${entries.length} selected asset(s)
# Requires P5_ASSETS_KEY. Never commit the key.
BASE="${baseUrl}"
for spec in \\
${items}
do
  IFS='|' read -r key file <<< "$spec"
  curl -fsSL -H "Authorization: Bearer $P5_ASSETS_KEY" \\
    "$BASE/v1/file/$key" -o "$file"
done
`;
}

export function suggestedCliNote(entries: AssetEntry[]): string {
  const games = [...new Set(entries.map((e) => e.game).filter(Boolean))];
  const types = [...new Set(entries.map((e) => e.type))];
  const typeFlag = types.length === 1 ? ` --type ${types[0]}` : "";
  const gameFlag = games.length === 1 ? ` --game "${games[0]}"` : "";
  const total = formatBytes(entries.reduce((n, e) => n + e.bytes, 0));
  return `# @hum2a/persona5-assets has no --paths / id-list pull yet.
# Closest approximate filter for this selection (${entries.length} files, ${total}):
npx persona5-assets pull ./out${typeFlag}${gameFlag} --dry-run
`;
}

export function triggerDownload(
  filename: string,
  contents: Blob | string,
  type = "application/json",
): void {
  const blob =
    contents instanceof Blob ? contents : new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
