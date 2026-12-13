const KEY = "p5-assets-licence-key";

export function loadLicenceKey(): string {
  try {
    return localStorage.getItem(KEY) || "";
  } catch {
    return "";
  }
}

export function saveLicenceKey(value: string): void {
  try {
    if (!value) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, value);
  } catch {
    // Ignore quota / private mode failures — key still works in-memory for the session.
  }
}

export function clearLicenceKey(): void {
  saveLicenceKey("");
}
