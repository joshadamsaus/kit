import type { IThemeRepository } from "./i-theme-repository";
import {
  SetThemeDocument,
  type ThemeDocument,
  themeSchema,
} from "./theme-document";

// Shared with ThemeScript, which reads the theme before React loads.
export const themeStorageKey = "theme";

function validate(item: unknown): ThemeDocument {
  const res = themeSchema.safeParse(item);
  if (!res.success) {
    throw new Error(
      `Zod validation failed for ThemeDocument: ${JSON.stringify(
        res.error.format(),
        null,
        2,
      )}`,
    );
  }
  return res.data;
}

/**
 * Responsibility: Platform specific implementation for all theme data operations:
 * CRUD, validation and change notifications.
 */
export function createLocalStorageThemeRepository({
  storageKey,
}: {
  storageKey: string;
}): IThemeRepository {
  async function get() {
    const raw = localStorage.getItem(themeStorageKey);

    if (!raw) {
      return null;
    }

    return validate(JSON.parse(raw));
  }

  async function set(data: SetThemeDocument) {
    const now = new Date().toISOString();
    const before = await get();

    let document = null;

    if (before) {
      document = { ...before, ...data, updatedAt: now };
    } else {
      document = {
        ...data,
        createdAt: now,
        updatedAt: now,
      };
    }

    localStorage.setItem(storageKey, JSON.stringify(document));

    return document;
  }

  function subscribe(callback: () => void) {
    const onStorage = (event: StorageEvent) => {
      // The key is null when storage was cleared.
      if (event.key === storageKey || event.key === null) callback();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }

  return {
    get,
    set,
    subscribe,
  };
}

export type ThemeRepository = ReturnType<
  typeof createLocalStorageThemeRepository
>;
