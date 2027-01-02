import { SubTitleText, textVariants } from "@joshadamsaus/ui/components/text";
import { cn } from "@joshadamsaus/ui/lib/utils";
import type { ReactNode } from "react";

// The page that lists entries, e.g. a collection at /blog. Put a list in it: ContentFeed,
// ContentRowList or ChangelogList.
export function ContentListPage({
  label,
  intro,
  width = "wide",
  children,
}: {
  label: string;
  intro: string;
  // "wide" suits cards, and "narrow" suits rows.
  width?: "wide" | "narrow";
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-8 py-12",
        width === "wide" ? "max-w-6xl" : "max-w-4xl",
      )}
    >
      <h1 className={textVariants({ variant: "title" })}>{label}</h1>
      <SubTitleText>{intro}</SubTitleText>
      <div className="pt-6">{children}</div>
    </div>
  );
}
