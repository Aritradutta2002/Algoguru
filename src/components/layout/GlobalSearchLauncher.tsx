"use client";

import { useCallback, useEffect, useRef, useState, type Ref } from "react";
import dynamic from "next/dynamic";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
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
      <Button
        variant="bare"
        size="bare"
        ref={ref}
        type="button"
        onClick={onClick}
        aria-label="Search AlgoGuru"
        aria-expanded={ariaExpanded}
        aria-haspopup="dialog"
        data-search-trigger="true"
        className={cn(
          "group relative inline-flex shrink-0 touch-manipulation select-none items-center rounded-lg border border-border/85 bg-card/85 text-left text-muted-foreground shadow-soft transition-[border-color,background-color,color,box-shadow] duration-150 ease-out hover:border-foreground/20 hover:bg-card hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 [&_svg]:text-muted-foreground hover:[&_svg]:text-primary",
          isCompact
            ? "h-9 w-9 justify-center gap-0 px-0"
            : isExplicitWide
              ? "h-9 w-56 justify-start gap-2 pl-3 pr-2"
              : "h-11 w-11 justify-center gap-2 px-0 lg:h-9 lg:w-9 xl:w-56 xl:justify-start xl:pl-3 xl:pr-2",
          className,
        )}
      >
        <NavIcon icon={Search} className="!size-[18px] transition-colors" />

        <span
          className={cn(
            "min-w-0 flex-1 truncate text-[0.8125rem] font-normal text-muted-foreground/85 transition-colors duration-150 group-hover:text-foreground",
            isCompact ? "hidden" : isExplicitWide ? "inline" : "hidden xl:inline",
          )}
        >
          {placeholder}
        </span>

        <KbdGroup
          className={cn(
            "shrink-0 gap-0.5",
            isCompact ? "hidden" : isExplicitWide ? "inline-flex" : "hidden xl:inline-flex",
          )}
        >
          <Kbd className="h-5 min-w-5 px-1 text-[0.625rem]">⌘</Kbd>
          <Kbd className="h-5 min-w-5 px-1 text-[0.625rem]">K</Kbd>
        </KbdGroup>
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
