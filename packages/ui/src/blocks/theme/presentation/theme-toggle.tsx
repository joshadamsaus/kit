import { cn } from "@repo/ui/lib/utils";
import { useTheme } from "./theme-provider";
import { ToggleLabel } from "./Toggle";

const preferences = ["light", "system", "dark"] as const;

export default function ThemeToggle({ className }: { className?: string }) {
  const { pref, setPref } = useTheme();
  const curIndex = preferences.indexOf(pref);
  const nextPref = preferences[(curIndex + 1) % preferences.length];

  const handleToggle = () => setPref(nextPref);

  function getPosition() {
    switch (pref) {
      case "light":
        return "";
      case "system":
        return "translate-x-1.5";
      case "dark":
        return "translate-x-3";
    }
  }

  return (
    <div className={cn("flex items-center", className)}>
      {pref && <ToggleLabel label={pref} />}
      <button
        onClick={handleToggle}
        className={`w-7 h-3.5 rounded-full px-1 py-0.75 transition-colors bg-gray-300 dark:bg-[#343f4c]`}
      >
        <span
          className={`block w-2 h-2 rounded-full bg-white transition-transform ${getPosition()}`}
        />
      </button>
    </div>
  );
}
