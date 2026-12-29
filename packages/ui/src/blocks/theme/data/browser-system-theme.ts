import type { ISystemTheme } from "./i-system-theme";

export const darkQuery = "(prefers-color-scheme: dark)";

/**
 * Works in browsers and in Electron windows, which are Chromium.
 */
export function createBrowserSystemTheme(): ISystemTheme {
  function get() {
    return matchMedia(darkQuery).matches ? "dark" : "light";
  }

  function subscribe(callback: () => void): () => void {
    const media = matchMedia(darkQuery);
    media.addEventListener("change", callback);
    return () => media.removeEventListener("change", callback);
  }

  return {
    get,
    subscribe,
  };
}
