import type { HealthStatus, Manifest } from "./types";
import { MOCK_LICENCE_KEY, isMockEnabled, mockFileBlob, mockManifest } from "./mock";

export function encodeAssetPath(path: string): string {
  return path
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

export function fileUrl(path: string): string {
  return `/v1/file/${encodeAssetPath(path)}`;
}

export function authHeaders(licenceKey: string): HeadersInit {
  return { Authorization: `Bearer ${licenceKey}` };
}

export async function fetchHealth(): Promise<HealthStatus> {
  const started = performance.now();
  try {
    const res = await fetch("/health", { cache: "no-store" });
    const latencyMs = Math.round(performance.now() - started);
    if (!res.ok) {
      return { ok: false, latencyMs, error: `HTTP ${res.status}` };
    }
    const body = (await res.json()) as { ok?: boolean; service?: string };
    return {
      ok: Boolean(body.ok),
      service: body.service,
      latencyMs,
    };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Math.round(performance.now() - started),
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}

export async function fetchManifest(licenceKey: string): Promise<Manifest> {
  if (isMockEnabled(licenceKey)) {
    return structuredClone(mockManifest);
  }

  const res = await fetch("/v1/manifest", {
    headers: authHeaders(licenceKey),
    cache: "no-store",
  });

  if (res.status === 401) {
    throw new Error("Invalid or missing licence key.");
  }
  if (res.status === 429) {
    throw new Error("Rate limited. Wait a moment and retry.");
  }
  if (!res.ok) {
    throw new Error(`Manifest request failed (${res.status}).`);
  }

  return (await res.json()) as Manifest;
}

export async function fetchAssetBlob(
  licenceKey: string,
  path: string,
  signal?: AbortSignal,
): Promise<Blob> {
  if (isMockEnabled(licenceKey)) {
    return mockFileBlob(path);
  }

  const res = await fetch(fileUrl(path), {
    headers: authHeaders(licenceKey),
    signal,
  });

  if (res.status === 401) {
    throw new Error("Invalid licence key.");
  }
  if (!res.ok) {
    throw new Error(`File request failed (${res.status}).`);
  }

  return res.blob();
}

export { MOCK_LICENCE_KEY };
