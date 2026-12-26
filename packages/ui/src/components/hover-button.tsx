import React, { ButtonHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@joshadamsaus/ui/lib/utils";
import { useEffect, useState } from "react";

const buttonVariants = cva(
  `p-1.5 rounded-md transition transform active:scale-95`,
  {
    variants: {
      text: {
        default:
          "text-gray-700 hover:text-gray-500 dark:text-gray-400 dark:hover:text-gray-300 disabled:text-gray-400 disabled:hover:text-gray-300 disabled:dark:hover:text-gray-500 disabled:cursor-not-allowed",
      },
      background: {
        default: "hover:bg-gray-300 dark:hover:bg-gray-500",
      },
      animation: {
        default: "transition-colors duration-750",
      },
    },
    defaultVariants: {
      text: "default",
      background: "default",
      animation: "default",
    },
  },
);

export interface HoverAnchorProps
  extends
    React.HTMLAttributes<HTMLAnchorElement>,
    VariantProps<typeof buttonVariants> {}

export function HoverAnchor({
  onClick,
  className,
  children,
  ...props
}: HoverAnchorProps) {
  return (
    <a
      onClick={onClick}
      className={cn(buttonVariants({ className }))}
      {...props}
    >
      {children}
    </a>
  );
}

export interface HoverButtonProps
  extends
    ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const HoverButton = React.forwardRef<
  HTMLButtonElement,
  HoverButtonProps
>(({ disabled = false, onClick, className, children, ...props }, ref) => {
  return (
    <button
      ref={ref}
      disabled={disabled}
      onClick={onClick}
      className={cn(buttonVariants({ className }))}
      {...props}
    >
      {children}
    </button>
  );
});

export interface ToggleHoverButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  toggleValue?: boolean;
}

export function ToggleHoverButton({
  toggleValue,
  disabled = false,
  onClick,
  className,
  children,
  ...props
}: ToggleHoverButtonProps) {
  const [toggle, setToggle] = useState(toggleValue);

  const handleToggle = () => {
    const newState = !toggle;
    setToggle(newState);
  };

  useEffect(() => {
    if (toggleValue !== toggle) {
      setToggle(toggleValue);
    }
  }, [toggleValue]);

  return (
    <HoverButton
      onClick={(e) => {
        handleToggle();
        onClick?.(e);
      }}
      className={cn(
        toggle &&
          "text-blue-600 bg-blue-200 hover:text-blue-200 hover:bg-blue-800 dark:text-blue-600 dark:bg-blue-200 dark:hover:text-blue-200 dark:hover:bg-blue-800",
        className,
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </HoverButton>
  );
}
