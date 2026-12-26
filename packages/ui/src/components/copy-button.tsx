import { CopyIcon } from "lucide-react";
import { HoverButton } from "./hover-button";
import { cn } from "@joshadamsaus/ui/lib/utils";

interface CodeCopyButtonProps extends React.HTMLAttributes<HTMLButtonElement> {
  str: string;
}

export function CopyButton({ str, className, ...props }: CodeCopyButtonProps) {
  // const [hasCopied, setHasCopied] = useState(false)

  const onCopy = () => {
    if (!str) return;
    navigator.clipboard.writeText(str).catch((err) => {
      console.error("Failed to copy: ", err);
    });
    // setHasCopied(true)
    // setTimeout(() => setHasCopied(false), 2000)
  };

  return (
    <HoverButton onClick={onCopy} className={cn("py-1", className)} {...props}>
      <div
        className={"flex items-center gap-2 text-gray-700 dark:text-gray-300"}
      >
        {/* {hasCopied ? <CheckIcon className="h-4 w-4" /> :  */}
        <CopyIcon className="h-4 w-4" />
        <span>Copy</span>
      </div>
    </HoverButton>
  );
}
