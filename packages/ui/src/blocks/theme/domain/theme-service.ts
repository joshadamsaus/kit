import type { ISystemTheme } from "../data/i-system-theme";
import type { IThemeRepository } from "../data/i-theme-repository";
import type { Eff, Pref } from "../data/theme-document";

/**
 * Responsible determing the theme from the saved preference and the system setting.
 */
export function createThemeService({
  repository,
  systemTheme,
  logger = console,
}: {
  repository: IThemeRepository;
  systemTheme: ISystemTheme;
  logger?: Pick<Console, "error">;
}) {
  let _pref: Pref = "system";
  let _eff: Eff | undefined; // Unknown until load() runs

  const _subscribers = new Set<() => void>();

  const subscribe = (callback: () => void) => {
    _subscribers.add(callback);
    return () => {
      _subscribers.delete(callback);
    };
  };

  const notify = () => {
    _subscribers.forEach((cb) => cb());
  };

  function apply(pref: Pref) {
    _pref = pref;
    _eff = pref === "system" ? systemTheme.get() : pref;
    notify();
  }

  async function load() {
    try {
      const theme = await repository.get();
      apply(theme?.pref ?? "system");
    } catch (err) {
      logger.error("Failed to load the theme, using system", err);
      apply("system");
    }
  }

  async function setPref(pref: Pref) {
    // Applied first, so the choice still works if it can't be saved.
    apply(pref);
    try {
      await repository.set({ pref });
    } catch (err) {
      logger.error("Failed to save the theme", err);
    }
  }

  return {
    get pref() {
      return _pref;
    },
    get eff() {
      return _eff;
    },
    subscribe,
    load,
    setPref,
    // For when the system setting changes.
    refresh: () => apply(_pref),
  };
}

export type ThemeService = ReturnType<typeof createThemeService>;
