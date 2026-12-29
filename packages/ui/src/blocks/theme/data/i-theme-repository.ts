import type { SetThemeDocument, ThemeDocument } from "./theme-document";

export interface IThemeRepository {
  get(): Promise<ThemeDocument | null>;
  // Creates the theme, or replaces the saved one.
  set(data: SetThemeDocument): Promise<ThemeDocument>;
  // Called when the theme data is changed. Returns the unsubscribe function.
  subscribe(callback: () => void): () => void;
}
