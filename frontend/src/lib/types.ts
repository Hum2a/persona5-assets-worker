export type AssetType = "art" | "model";

export type AssetEntry = {
  id: string;
  type: AssetType;
  game: string | null;
  category: string | null;
  character: string | null;
  filename: string;
  path: string;
  bytes: number;
  sha256: string;
  width?: number;
  height?: number;
  platform?: string;
  outfit?: string;
};

export type Manifest = {
  name: string;
  generatedAt: string;
  notice: string;
  count: number;
  extraFiles?: string[];
  assets: AssetEntry[];
};

export type HealthStatus = {
  ok: boolean;
  service?: string;
  latencyMs?: number;
  error?: string;
};
