"use client";

import { cn } from "@joshadamsaus/ui/lib/utils";
import type { ComponentPropsWithoutRef } from "react";
import type { Pref } from "../data/theme-document";
import { useTheme } from "./theme-provider";
import { ToggleLabel } from "@joshadamsaus/ui/components/Toggle";

const steps = {
  light: { next: "system", position: "" },
  system: { next: "dark", position: "translate-x-1.5" },
  dark: { next: "light", position: "translate-x-3" },
} as const satisfies Record<Pref, { next: Pref; position: string }>;

export default function ThemeToggle({
  className,
  ...props
}: Omit<ComponentPropsWithoutRef<"div">, "children">) {
  const { pref, setPref } = useTheme();
  const { next, position } = steps[pref];

  return (
    <div className={cn("flex items-center", className)} {...props}>
      {pref && <ToggleLabel label={pref} />}
      <button
        onClick={() => void setPref(next)}
        className={`w-7 h-3.5 rounded-full px-1 py-0.75 transition-colors bg-gray-300 dark:bg-[#343f4c]`}
      >
        <span
          className={`block w-2 h-2 rounded-full bg-white transition-transform ${position}`}
        />
      </button>
    </div>
  );
}
