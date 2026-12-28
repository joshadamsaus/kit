import { z } from "zod";

export const prefs = ["light", "system", "dark"] as const;

const prefSchema = z.enum(prefs);

// What the user chose.
export type Pref = (typeof prefs)[number];
// What is showing, once "system" is worked out.
export type Eff = "light" | "dark";

export const themeSchema = z.object({
  id: z.string(),
  pref: prefSchema,
  createdAt: z.string().datetime({ offset: true }), // isoString Timestamp
  updatedAt: z.string().datetime({ offset: true }), // isoString Timestamp
});

export type ThemeDocument = z.infer<typeof themeSchema>;

export type ThemeDocumentUpdates = Omit<
  Partial<ThemeDocument>,
  "id" | "updatedAt"
>;

export type CreateThemeDocument = Omit<
  ThemeDocument,
  "id" | "createdAt" | "updatedAt"
>;

export function isPref(value: unknown): value is Pref {
  return prefs.includes(value as Pref);
}
