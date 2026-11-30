import * as React from "react";

import { cn } from "@/lib/utils";

const Kbd = React.forwardRef<HTMLElement, React.ComponentPropsWithoutRef<"kbd">>(
  ({ className, ...props }, ref) => (
    <kbd
      ref={ref}
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-5 w-fit min-w-5 select-none items-center justify-center gap-1 rounded-[calc(var(--radius)-6px)] border border-border/80 bg-muted/75 px-1.5 font-mono text-[0.6875rem] font-medium leading-none text-muted-foreground shadow-[0_1px_0_hsl(var(--border))]",
        "[&_svg:not([class*='size-'])]:size-3",
        className,
      )}
      {...props}
    />
  ),
);
Kbd.displayName = "Kbd";

const KbdGroup = React.forwardRef<HTMLElement, React.ComponentPropsWithoutRef<"kbd">>(
  ({ className, ...props }, ref) => (
    <kbd
      ref={ref}
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  ),
);
KbdGroup.displayName = "KbdGroup";

export { Kbd, KbdGroup };
