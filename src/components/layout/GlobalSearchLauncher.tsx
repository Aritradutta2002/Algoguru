"use client";
import { Button } from "@/components/ui/button";

import { useCallback, useEffect, useRef, useState, type Ref } from "react";
import dynamic from "next/dynamic";
import { Search } from "lucide-react";
import { AppTooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { NavIcon } from "./NavIcon";

/**
 * The header search entry point.
 *
 * `GlobalSearch` owns the palette and imports the full local search index.
 * Rendering it eagerly put all of that in the initial JS bundle. This launcher
 * renders the command palette trigger for zero bundle cost and only fetches the
 * palette when the user actually asks for it — by click or Ctrl/⌘+K.
 */
const GlobalSearch = dynamic(
  () => import("@/components/GlobalSearch").then((module) => module.GlobalSearch),
  { ssr: false },
);

interface SearchTriggerProps {
  onClick: () => void;
  className?: string;
  placeholder?: string;
  compact?: boolean;
  ariaExpanded?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function SearchTrigger({
  onClick,
  className,
  placeholder = "Search...",
  compact,
  ariaExpanded,
  ref,
}: SearchTriggerProps) {
  const isCompact = compact === true;
  const isExplicitWide = compact === false;

  return (
    <AppTooltip content="Search (⌘K)">
      <Button variant="bare" size="bare"
        ref={ref}
        type="button"
        onClick={onClick}
        aria-label="Search AlgoGuru"
        aria-expanded={ariaExpanded}
        aria-haspopup="dialog"
        data-search-trigger="true"
        className={cn(
          "group relative inline-flex shrink-0 items-center rounded-lg border border-obsidian-border bg-foreground/[0.03] text-left text-muted-foreground [&_svg]:text-muted-foreground transition-colors duration-150 ease-out hover:bg-foreground/[0.05] hover:text-foreground hover:[&_svg]:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 touch-manipulation select-none",
          isCompact
            ? "h-9 w-9 justify-center px-0 gap-0"
            : isExplicitWide
              ? "h-9 w-56 justify-start px-3 gap-2"
              : "h-11 w-11 lg:h-9 lg:w-9 xl:w-56 justify-center xl:justify-start px-0 xl:px-3 gap-2",
          className,
        )}
      >
        <NavIcon icon={Search} className="!size-[18px]" />

        <span
          className={cn(
            "min-w-0 flex-1 truncate text-sm font-normal text-muted-foreground transition-colors duration-150 group-hover:text-foreground/80",
            isCompact ? "hidden" : isExplicitWide ? "inline" : "hidden xl:inline",
          )}
        >
          {placeholder}
        </span>

        <kbd
          className={cn(
            "shrink-0 items-center gap-0.5 rounded border border-obsidian-border bg-foreground/[0.05] px-1.5 py-0.5 font-mono text-[0.6875rem] font-medium text-muted-foreground",
            isCompact ? "hidden" : isExplicitWide ? "inline-flex" : "hidden xl:inline-flex",
          )}
        >
          <span>⌘</span>K
        </kbd>
      </Button>
    </AppTooltip>
  );
}

interface GlobalSearchLauncherProps {
  className?: string;
  placeholder?: string;
  compact?: boolean;
}

export function GlobalSearchLauncher({
  className,
  placeholder = "Search...",
  compact,
}: GlobalSearchLauncherProps) {
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const handleToggle = useCallback(() => {
    if (!loaded) {
      setLoaded(true);
      setOpen(true);
    } else {
      setOpen((prev) => !prev);
    }
  }, [loaded]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        handleToggle();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleToggle]);

  return (
    <>
      <SearchTrigger
        onClick={handleToggle}
        className={className}
        placeholder={placeholder}
        compact={compact}
        ariaExpanded={open}
        ref={triggerRef}
      />
      {loaded && (
        <GlobalSearch
          showTrigger={false}
          open={open}
          onOpenChange={setOpen}
          returnFocusRef={triggerRef}
        />
      )}
    </>
  );
}
