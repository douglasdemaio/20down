const NAME_KEY = "20down.name.v1";

export function loadName(): string {
  if (typeof window === "undefined") return "Guest";
  try {
    return localStorage.getItem(NAME_KEY) ?? "Guest";
  } catch {
    return "Guest";
  }
}

export function saveName(name: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(NAME_KEY, name);
  } catch {
    // ignore
  }
}
