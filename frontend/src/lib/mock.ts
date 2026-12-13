/**
 * Local-dev / screenshot mock only.
 * The real Worker never serves these assets and never accepts this key unless
 * someone mistakenly sets LICENCE_KEY to the same string (do not do that).
 */
import type { AssetEntry, Manifest } from "./types";

export const MOCK_LICENCE_KEY = "dev-mock";

const notice =
  "MOCK DATA — personal-use notice placeholder. Not real Persona artwork.";

function entry(
  partial: Omit<AssetEntry, "sha256" | "bytes"> & { bytes?: number },
): AssetEntry {
  return {
    bytes: partial.bytes ?? 12_345,
    sha256: "0".repeat(64),
    ...partial,
  };
}

export const mockManifest: Manifest = {
  name: "@hum2a/persona5-assets",
  generatedAt: "2026-12-13T00:00:00.000Z",
  notice,
  count: 12,
  extraFiles: [],
  assets: [
    entry({
      id: "mock-p5r-characters-joker-art",
      type: "art",
      game: "Persona 5 Royal",
      category: "Characters",
      character: "Mock Character A",
      filename: "MockA.png",
      path: "assets/art/Persona 5 Royal/Characters/Mock Character A/Art/MockA.png",
      width: 960,
      height: 1280,
    }),
    entry({
      id: "mock-p5r-characters-panther-art",
      type: "art",
      game: "Persona 5 Royal",
      category: "Characters",
      character: "Mock Character B",
      filename: "MockB.png",
      path: "assets/art/Persona 5 Royal/Characters/Mock Character B/Art/MockB.png",
      width: 960,
      height: 1280,
    }),
    entry({
      id: "mock-p5r-characters-queen-art",
      type: "art",
      game: "Persona 5 Royal",
      category: "Characters",
      character: "Mock Character C",
      filename: "MockC.png",
      path: "assets/art/Persona 5 Royal/Characters/Mock Character C/Art/MockC.png",
      width: 960,
      height: 1280,
    }),
    entry({
      id: "mock-p5-ui-calling-card",
      type: "art",
      game: "Persona 5",
      category: "UI",
      character: null,
      filename: "CallingCardMock.png",
      path: "assets/art/Persona 5/UI/CallingCardMock.png",
      width: 1280,
      height: 720,
    }),
    entry({
      id: "mock-p5-ui-menu",
      type: "art",
      game: "Persona 5",
      category: "UI",
      character: null,
      filename: "MenuMock.png",
      path: "assets/art/Persona 5/UI/MenuMock.png",
      width: 1280,
      height: 720,
    }),
    entry({
      id: "mock-p5r-locations-cafe",
      type: "art",
      game: "Persona 5 Royal",
      category: "Locations",
      character: null,
      filename: "CafeMock.png",
      path: "assets/art/Persona 5 Royal/Locations/CafeMock.png",
      width: 1600,
      height: 900,
    }),
    entry({
      id: "mock-strikers-party",
      type: "art",
      game: "Persona 5 Strikers",
      category: "Promotional",
      character: null,
      filename: "StrikersMock.png",
      path: "assets/art/Persona 5 Strikers/Promotional/StrikersMock.png",
      width: 1400,
      height: 800,
    }),
    entry({
      id: "mock-tactica-stage",
      type: "art",
      game: "Persona 5 Tactica",
      category: "Stages",
      character: null,
      filename: "TacticaMock.png",
      path: "assets/art/Persona 5 Tactica/Stages/TacticaMock.png",
      width: 1400,
      height: 800,
    }),
    entry({
      id: "mock-model-cafe",
      type: "model",
      game: "Persona 5",
      category: "Locations",
      character: null,
      filename: "Locations - Mock Cafe.zip",
      path: "assets/models/Persona 5 (PS4)/Locations - Mock Cafe.zip",
      platform: "PS4",
      bytes: 4_200_000,
    }),
    entry({
      id: "mock-model-outfit-a",
      type: "model",
      game: "Persona 5 Royal",
      category: "Outfits",
      character: "Mock Character A",
      filename: "Outfits - Mock A.zip",
      path: "assets/models/Persona 5 Royal (PS4)/Outfits - Mock A.zip",
      platform: "PS4",
      outfit: "Phantom Suit",
      bytes: 2_800_000,
    }),
    entry({
      id: "mock-model-persona",
      type: "model",
      game: "Persona 5 Royal",
      category: "Personas",
      character: "Mock Character B",
      filename: "Personas - Mock Persona.zip",
      path: "assets/models/Persona 5 Royal (PC)/Personas - Mock Persona.zip",
      platform: "PC",
      bytes: 6_100_000,
    }),
    entry({
      id: "mock-model-weapon",
      type: "model",
      game: "Persona 5",
      category: "Weapons",
      character: null,
      filename: "Weapons - Mock Blade.zip",
      path: "assets/models/Persona 5 (PS3)/Weapons - Mock Blade.zip",
      platform: "PS3",
      bytes: 900_000,
    }),
  ],
};

const palette = ["#e60012", "#f7f4ef", "#111111", "#ff2a3a", "#9b000c"];

function placeholderSvg(label: string, w: number, h: number, seed: number): string {
  const c1 = palette[seed % palette.length];
  const c2 = palette[(seed + 2) % palette.length];
  const c3 = palette[(seed + 4) % palette.length];
  const safe = label.replace(/[<>&]/g, "");
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c2}"/>
    </linearGradient>
    <pattern id="stripes" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">
      <rect width="12" height="24" fill="${c3}" fill-opacity="0.35"/>
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="#070707"/>
  <polygon points="0,${h * 0.18} ${w},0 ${w},${h * 0.72} 0,${h}" fill="url(#g)"/>
  <rect width="100%" height="100%" fill="url(#stripes)"/>
  <polygon points="${w * 0.08},${h * 0.62} ${w * 0.92},${h * 0.52} ${w * 0.88},${h * 0.78} ${w * 0.12},${h * 0.88}" fill="#f4efe6"/>
  <text x="50%" y="72%" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="${Math.max(28, Math.min(w, h) / 14)}" fill="#070707">${safe}</text>
  <text x="50%" y="82%" text-anchor="middle" font-family="monospace" font-size="18" fill="#e60012">MOCK · NOT REAL ART</text>
</svg>`;
}

export function isMockEnabled(licenceKey: string): boolean {
  return licenceKey.trim() === MOCK_LICENCE_KEY;
}

export function mockFileBlob(path: string): Blob {
  const asset = mockManifest.assets.find((a) => a.path === path);
  if (!asset) {
    return new Blob(["missing"], { type: "text/plain" });
  }

  if (asset.type === "model") {
    return new Blob([`MOCK ZIP PLACEHOLDER for ${asset.filename}\n`], {
      type: "application/zip",
    });
  }

  const w = asset.width ?? 960;
  const h = asset.height ?? 720;
  const label = asset.character || asset.category || asset.game || "MOCK";
  const seed = [...asset.id].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  const svg = placeholderSvg(String(label), w, h, seed);
  return new Blob([svg], { type: "image/svg+xml" });
}
