import type { Eff } from "./theme-document";

// The operating system's light or dark setting.
export interface ISystemTheme {
  get(): Eff;
  // Called when the system setting changes. Returns the unsubscribe function.
  subscribe(callback: () => void): () => void;
}
