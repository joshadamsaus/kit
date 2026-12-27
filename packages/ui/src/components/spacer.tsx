import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@joshadamsaus/ui/lib/utils";

const spacerVariants = cva("", {
  variants: {
    size: {
      4: "h-1",
      8: "h-2",
      10: "h-2.5",
      12: "h-3",
      14: "h-3.5",
      16: "h-4",
      24: "h-6",
      32: "h-8",
      48: "h-12",
      64: "h-16",
      80: "h-20",
      96: "h-24",
    },
  },
  defaultVariants: {
    size: 16,
  },
});

export interface SpacerProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof spacerVariants> {}

export function Spacer({ className, size, ...props }: SpacerProps) {
  return (
    <div
      data-slot="spacer"
      className={cn(spacerVariants({ size }), className)}
      {...props}
    />
  );
}
