import { cn } from "@joshadamsaus/ui/lib/utils";

interface HeaderTextProps extends React.HTMLAttributes<HTMLParagraphElement> {}

export function HeaderText({ className, children, ...props }: HeaderTextProps) {
  return (
    <p
      className={cn(
        "text-5xl leading-[1.2] tracking-tighter font-bold",
        className,
      )}
      {...props}
    >
      {children}
    </p>
  );
}

interface TitleTextProps extends React.HTMLAttributes<HTMLParagraphElement> {}

export function TitleText({ className, children, ...props }: TitleTextProps) {
  return (
    <p
      className={cn(
        "text-4xl leading-[1.2] tracking-tighter font-bold",
        className,
      )}
      {...props}
    >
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
    <p className={cn("text-lg text-gray-400", className)} {...props}>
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
      className={cn("text-base text-gray-500 leading-relaxed", className)}
      {...props}
    >
      {children}
    </p>
  );
}
