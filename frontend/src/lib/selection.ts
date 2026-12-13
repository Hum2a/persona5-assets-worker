const SELECTION_KEY = "p5-assets-selection-paths";

export function loadSelectionPaths(): string[] {
  try {
    const raw = localStorage.getItem(SELECTION_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((p): p is string => typeof p === "string" && p.startsWith("assets/")))];
  } catch {
    return [];
  }
}

export function saveSelectionPaths(paths: string[]): void {
  try {
    const unique = [...new Set(paths.filter((p) => p.startsWith("assets/")))];
    localStorage.setItem(SELECTION_KEY, JSON.stringify(unique));
  } catch {
    // Ignore storage failures (private mode / quota).
  }
}

export function clearSelectionPaths(): void {
  try {
    localStorage.removeItem(SELECTION_KEY);
  } catch {
    // ignore
  }
}
