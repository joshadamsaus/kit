import { darkQuery } from "../data/browser-system-theme";
import { themeStorageKey } from "../data/local-storage-theme-repository";

const script = `(() => {
  let pref;
  try { pref = JSON.parse(localStorage.getItem("${themeStorageKey}"))?.pref; } catch {}
  const dark = pref === "dark" || (pref !== "light" && matchMedia("${darkQuery}").matches);
  document.documentElement.classList.toggle("dark", dark);
})()`;

// Stops the theme flashing on server-rendered pages. Goes in <head>, with
// suppressHydrationWarning on <html>.
export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
