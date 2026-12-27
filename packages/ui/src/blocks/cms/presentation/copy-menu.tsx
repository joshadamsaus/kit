"use client";

import { Button } from "@joshadamsaus/ui/components/ui/button";
import { ButtonGroup } from "@joshadamsaus/ui/components/ui/button-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@joshadamsaus/ui/components/ui/dropdown-menu";
import { Check, ChevronDown, Copy, Download, FileText } from "lucide-react";
import { useState } from "react";

// "Copy page" plus the entry's markdown copy: copy it, download it or view it.
// The markdown arrives as a prop from the server, so copying needs no fetch.
export function CopyMenu({
  markdown,
  markdownUrl,
  fileName,
}: {
  markdown: string;
  markdownUrl: string;
  fileName: string;
}) {
  const [copied, setCopied] = useState(false);
  const copyMarkdown = async () => {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ButtonGroup>
      <Button variant="outline" size="sm" onClick={copyMarkdown}>
        {copied ? (
          <Check className="size-3.5 text-emerald-500" />
        ) : (
          <Copy className="size-3.5" />
        )}
        {copied ? "Copied" : "Copy page"}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="More copy options"
          >
            <ChevronDown className="size-3.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={copyMarkdown}>
            <Copy className="size-3.5" /> Copy as Markdown
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <a href={markdownUrl} download={fileName}>
              <Download className="size-3.5" /> Download .md
            </a>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <a href={markdownUrl} target="_blank" rel="noreferrer">
              <FileText className="size-3.5" /> View as Markdown
            </a>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  );
}
