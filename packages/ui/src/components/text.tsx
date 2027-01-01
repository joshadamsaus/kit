import { cn } from "@joshadamsaus/ui/lib/utils";
import { cva } from "class-variance-authority";

// For other elements that need these styles, e.g. a page's <h1>.
export const textVariants = cva("", {
  variants: {
    variant: {
      header: "text-5xl leading-[1.2] tracking-tighter font-bold",
      title: "text-4xl leading-[1.2] tracking-tighter font-bold",
      subtitle: "text-lg text-gray-400",
      description: "text-base text-gray-500 leading-relaxed",
    },
  },
});

interface HeaderTextProps extends React.HTMLAttributes<HTMLParagraphElement> {}

export function HeaderText({ className, children, ...props }: HeaderTextProps) {
  return (
    <p
      className={cn(textVariants({ variant: "header" }), className)}
      {...props}
    >
      {children}
    </p>
  );
}

interface TitleTextProps extends React.HTMLAttributes<HTMLParagraphElement> {}

export function TitleText({ className, children, ...props }: TitleTextProps) {
  return (
    <p className={cn(textVariants({ variant: "title" }), className)} {...props}>
      {children}
    </p>
  );
}

interface SubTitleTextProps extends React.HTMLAttributes<HTMLParagraphElement> {}

export function SubTitleText({
  className,
  children,
  ...props
}: SubTitleTextProps) {
  return (
    <p
      className={cn(textVariants({ variant: "subtitle" }), className)}
      {...props}
    >
      {children}
    </p>
  );
}

interface DescriptionTextProps extends React.HTMLAttributes<HTMLParagraphElement> {}

export function DescriptionText({
  className,
  children,
  ...props
}: DescriptionTextProps) {
  return (
    <p
      className={cn(textVariants({ variant: "description" }), className)}
      {...props}
    >
      {children}
    </p>
  );
}
