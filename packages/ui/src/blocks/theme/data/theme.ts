export const prefs = ["light", "system", "dark"] as const;

// What the user chose.
export type Pref = (typeof prefs)[number];
// What is showing, once "system" is worked out.
export type Eff = "light" | "dark";

export function isPref(value: unknown): value is Pref {
  return prefs.includes(value as Pref);
}

export interface ThemeRepository {
  get(): Pref;
  set(pref: Pref): void;
  // Called when the saved preference changes. Returns the unsubscribe function.
  subscribe(callback: () => void): () => void;
}
