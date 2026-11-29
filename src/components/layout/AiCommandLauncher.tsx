"use client";
import { Button } from "@/components/ui/button";

import { forwardRef } from "react";
import { AppTooltip } from "@/components/ui/tooltip";
import { GuruMark } from "@/components/brand/GuruMark";
import { cn } from "@/lib/utils";

export interface AiCommandLauncherProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Guru AI panel open state. */
  open?: boolean;
  /** Whether the current route embeds Guru in a page panel (e.g. problem solver). */
  embedded?: boolean;
}

/** Mascot in its quiet tile with the presence dot — the embedded chip's identity. */
function GuruTileGlyph() {
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[0.65rem] bg-guru-surface"
    >
      <GuruMark size={24} animated={false} title={null} />
      <span className="absolute -bottom-0.5 -right-0.5 h-[7px] w-[7px] rounded-full bg-guru-success ring-2 ring-background" />
    </span>
  );
}

/**
 * The bare mascot — no plate, no ring, just the vector. At rest it sits on the
 * bar like an illustration; hover wakes it with a soft accent halo and a small
 * lift, and an open panel keeps the halo lit with the happy face.
 */
function GuruGlyph({ active }: { active?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex shrink-0 items-center justify-center"
    >
      <span
        className={cn(
          "pointer-events-none absolute inset-0 -z-10 rounded-full bg-guru-accent blur-[10px] transition-opacity duration-300 ease-out",
          active ? "opacity-40" : "opacity-0 group-hover:opacity-25",
        )}
      />
      <GuruMark
        size={28}
        animated={false}
        mood={active ? "happy" : "idle"}
        title={null}
        className="transition-transform duration-200 ease-out group-hover:scale-[1.07] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
    </span>
  );
}

/**
 * Secondary button for GuruBot ("Ask Guru") in the top navigation bar.
 *
 * The trigger is the mascot itself — bare SVG, no enclosing circle — with the
 * name and ⌘J shortcut carried by the tooltip and `aria-label`. The hover
 * plate matches the other bare header controls (theme toggle) so the icon
 * still reads as a button.
 */
export const AiCommandLauncher = forwardRef<HTMLButtonElement, AiCommandLauncherProps>(
  function AiCommandLauncher({ open = false, embedded = false, className, onClick, ...props }, ref) {
    if (embedded) {
      return (
        <AppTooltip content="Guru AI is embedded in the problem description panel">
          <span
            className={cn(
              "inline-flex h-9 items-center rounded-full border border-guru-line bg-guru-surface/70 text-sm font-medium text-guru-text max-lg:min-h-[44px] gap-2 pl-1.5 pr-3",
              className,
            )}
          >
            <GuruTileGlyph />
            <span className="hidden leading-none sm:inline">Guru Active</span>
          </span>
        </AppTooltip>
      );
    }

    return (
      <AppTooltip content={open ? "Close Guru (⌘J)" : "Ask Guru (⌘J)"}>
        <Button variant="bare" size="bare"
          ref={ref}
          type="button"
          onClick={onClick}
          aria-label={open ? "Close Guru AI Command Center" : "Open Guru AI Command Center"}
          aria-pressed={open}
          aria-keyshortcuts="Control+J Meta+J"
          className={cn(
            "group relative inline-flex h-10 w-10 shrink-0 touch-manipulation select-none items-center justify-center rounded-xl",
            "max-lg:min-h-[44px] max-lg:min-w-[44px]",
            "transition-[background-color,transform] duration-200 ease-out",
            "hover:bg-foreground/[0.04] active:scale-95",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            className,
          )}
          {...props}
        >
          <GuruGlyph active={open} />
        </Button>
      </AppTooltip>
    );
  },
);
