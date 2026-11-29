"use client";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Info,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Shared page-level primitives.
 *
 * These encode the visual language used by the home page (`src/pages/Index.tsx`)
 * so every route in the app shares the same spacing scale, surface treatment,
 * typography rhythm and empty-state pattern.
 *
 * Visual only — no business logic lives here.
 */
import * as React from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

/* ─── Page container ──────────────────────────────────────────────── */

export const PageContainer = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("mx-auto w-full max-w-7xl px-5 sm:px-6", className)}
    {...props}
  />
));
PageContainer.displayName = "PageContainer";

/* ─── Page header ─────────────────────────────────────────────────── */

interface PageHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Small label above the title. */
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Right-aligned actions (buttons, filters). */
  actions?: React.ReactNode;
  /** Optional breadcrumb rendered above the eyebrow. */
  breadcrumb?: React.ReactNode;
  /** Removes the bottom divider — use when a toolbar follows immediately. */
  bare?: boolean;
  size?: "default" | "compact";
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  breadcrumb,
  bare = false,
  size = "default",
  className,
  ...props
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "relative",
        !bare && "border-b border-obsidian-border",
        className,
      )}
      {...props}
    >
      <PageContainer
        className={cn(
          "relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
          size === "compact" ? "py-8 md:py-10" : "py-10 md:py-14",
        )}
      >
        <div className="min-w-0 max-w-3xl">
          {breadcrumb && <div className="mb-4">{breadcrumb}</div>}
          {eyebrow && (
            <p className="lp-kicker mb-3">{eyebrow}</p>
          )}
          <h1 className="font-display text-3xl font-[650] leading-[1.08] tracking-[-0.04em] text-balance text-foreground md:text-4xl">
            {title}
          </h1>
          {description && (
            <p className="mt-3 max-w-2xl text-pretty text-[0.9375rem] leading-7 text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>
        )}
      </PageContainer>
    </div>
  );
}

/* ─── Section ─────────────────────────────────────────────────────── */

interface SectionProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  divided?: boolean;
}

export function Section({
  title,
  description,
  actions,
  divided = false,
  className,
  children,
  ...props
}: SectionProps) {
  const hasHeading = title || description || actions;
  return (
    <section
      className={cn(
        "mx-auto w-full max-w-7xl px-5 sm:px-6",
        divided && "border-t border-obsidian-border",
        className,
      )}
      {...props}
    >
      {hasHeading && (
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            {title && (
              <h2 className="font-display text-xl font-[650] leading-[1.2] tracking-[-0.03em] text-foreground md:text-2xl">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-1.5 max-w-2xl text-pretty text-[0.9375rem] leading-7 text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

/* ─── Surface (card) ──────────────────────────────────────────────── */

export const Surface = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    interactive?: boolean;
    padded?: boolean;
  }
>(({ className, interactive = false, padded = true, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-[0.875rem] border border-obsidian-border bg-obsidian-pane text-foreground transition-colors",
      padded && "p-5",
      interactive && "hover:bg-obsidian-elevated",
      className,
    )}
    {...props}
  />
));
Surface.displayName = "Surface";

/* ─── Stat card ───────────────────────────────────────────────────── */

interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  accent?: string;
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent: _accent,
  className,
  ...props
}: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-[0.875rem] border border-obsidian-border bg-obsidian-pane p-5",
        className,
      )}
      {...props}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-[0.8125rem] leading-5 text-muted-foreground">{label}</span>
        {icon && (
          <span className="text-muted-foreground/70" aria-hidden="true">
            {icon}
          </span>
        )}
      </div>
      <div className="mt-2 text-[1.75rem] font-semibold tracking-tight text-foreground tabular-nums">
        {value}
      </div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

/* ─── Empty state ─────────────────────────────────────────────────── */

interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 px-6 py-14 text-center",
        className,
      )}
      {...props}
    >
      {icon && (
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-obsidian-border bg-obsidian-elevated text-muted-foreground">
          {icon}
        </div>
      )}
      <div className="space-y-1">
        <p className="text-[0.9375rem] font-semibold text-foreground">{title}</p>
        {description && (
          <p className="mx-auto max-w-sm text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}

/* ─── Segmented control (tabs / filters) ──────────────────────────── */

interface SegmentedControlProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: React.ReactNode; icon?: React.ReactNode }>;
  className?: string;
  size?: "sm" | "default";
  fullWidth?: boolean;
}

export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  className,
  size = "default",
  fullWidth = false,
}: SegmentedControlProps<T>) {
  const lastEmittedValueRef = React.useRef(value);

  React.useEffect(() => {
    lastEmittedValueRef.current = value;
  }, [value]);

  const handleChange = (next: T) => {
    if (next === value || next === lastEmittedValueRef.current) return;

    lastEmittedValueRef.current = next;
    onChange(next);
  };

  return (
    <Tabs
      value={value}
      onValueChange={(next) => handleChange(next as T)}
      className="contents"
    >
      <TabsList
        className={cn(
          "h-auto inline-flex items-center gap-1 rounded-lg border border-obsidian-border bg-obsidian-elevated p-1",
          fullWidth && "w-full",
          className,
        )}
      >
        {options.map((option) => {
          const active = option.value === value;
          return (
            <TabsTrigger
              key={option.value}
              value={option.value}
              aria-controls={undefined}
              className={cn(
                "inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors",
                size === "sm" ? "h-7 px-2.5 text-xs" : "h-8 px-3 text-[0.8125rem]",
                fullWidth && "flex-1",
                active
                  ? "bg-foreground/[0.08] text-foreground shadow-none data-[state=active]:bg-foreground/[0.08] data-[state=active]:text-foreground data-[state=active]:shadow-none"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option.icon}
              {option.label}
            </TabsTrigger>
          );
        })}
      </TabsList>
    </Tabs>
  );
}

/* ─── Toolbar (sticky filter / search bar) ────────────────────────── */

export const Toolbar = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { sticky?: boolean }
>(({ className, sticky = false, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
      sticky &&
        "sticky top-0 z-20 -mx-5 mb-6 border-b border-obsidian-border bg-obsidian-void/90 px-5 py-3 backdrop-blur sm:-mx-6 sm:px-6",
      className,
    )}
    {...props}
  />
));
Toolbar.displayName = "Toolbar";

/* ─── Pill (filters / metadata chips) ─────────────────────────────── */

export const Pill = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }
>(({ className, active = false, ...props }, ref) => (
  <Button variant="bare" size="bare"
    ref={ref}
    type="button"
    className={cn(
      "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors max-sm:min-h-11",
      active
        ? "border-obsidian-border bg-foreground/[0.08] text-foreground"
        : "border-obsidian-border bg-obsidian-pane text-muted-foreground hover:bg-obsidian-elevated hover:text-foreground",
      className,
    )}
    {...props}
  />
));
Pill.displayName = "Pill";

/* ─── Field shell (consistent form labels + errors) ───────────────── */

interface FieldProps {
  label: React.ReactNode;
  htmlFor?: string;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  className,
}: FieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="block text-xs font-medium text-muted-foreground"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

/* ─── Callout (content note / tip / warning) ─────────────────────── */

export type CalloutTone = "info" | "success" | "warning" | "destructive";

export interface CalloutProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Colour role for the border, tint, label and icon. Defaults to "info". */
  tone?: CalloutTone;
  /** Mono uppercase label above the body (e.g. "Note"). Omit for body-only callouts. */
  label?: React.ReactNode;
  /** Replaces the default tone icon. Pass a `size-4` icon. */
  icon?: React.ReactNode;
  children: React.ReactNode;
}

const CALLOUT_TONES: Record<
  CalloutTone,
  { frame: string; ink: string; icon: React.ReactNode }
> = {
  info: {
    frame: "border-info/25 bg-info/[0.07]",
    ink: "text-info",
    icon: <Info className="size-4" aria-hidden="true" />,
  },
  success: {
    frame: "border-success/25 bg-success/[0.07]",
    ink: "text-success",
    icon: <CheckCircle2 className="size-4" aria-hidden="true" />,
  },
  warning: {
    frame: "border-warning/25 bg-warning/[0.07]",
    ink: "text-warning",
    icon: <AlertTriangle className="size-4" aria-hidden="true" />,
  },
  destructive: {
    frame: "border-destructive/25 bg-destructive/[0.07]",
    ink: "text-destructive",
    icon: <AlertCircle className="size-4" aria-hidden="true" />,
  },
};

export function Callout({
  tone = "info",
  label,
  icon,
  className,
  children,
  ...props
}: CalloutProps) {
  const styles = CALLOUT_TONES[tone];
  return (
    <aside
      className={cn(
        "my-5 flex items-start gap-3 rounded-[0.875rem] border p-4 text-sm leading-6",
        styles.frame,
        className,
      )}
      {...props}
    >
      <span
        className={cn("mt-0.5 inline-flex size-4 shrink-0", styles.ink)}
        aria-hidden="true"
      >
        {icon ?? styles.icon}
      </span>
      <div className="min-w-0">
        {label && (
          <p
            className={cn(
              "font-mono text-[0.72rem] font-medium uppercase tracking-[0.08em]",
              styles.ink,
            )}
          >
            {label}
          </p>
        )}
        <div className={cn("text-foreground/90", label && "mt-1")}>{children}</div>
      </div>
    </aside>
  );
}

/* ─── List row (landing `ag-track` style) ───────────────────────── */

export interface ListRowProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Renders the whole row as a Next.js link: hover tint plus a trailing arrow. */
  href?: string;
  /** Leading icon tile content, e.g. `<Layers size={17} aria-hidden="true" />`. */
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Secondary column: a short label over a value (e.g. "Playlist" / "Arrays, Graphs"). */
  meta?: { label?: React.ReactNode; value?: React.ReactNode };
  /** Row actions (icon buttons) rendered instead of the trailing arrow. */
  actions?: React.ReactNode;
  /** Heading element for the title. Defaults to "h3". */
  titleAs?: "h2" | "h3" | "h4";
}

export function ListRow({
  href,
  icon,
  title,
  description,
  meta,
  actions,
  titleAs = "h3",
  className,
  ...props
}: ListRowProps) {
  const Title = titleAs;
  const hasIcon = icon != null;
  const trailing =
    actions ??
    (href ? (
      <ArrowRight
        size={18}
        className="text-primary transition-transform duration-150 group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    ) : null);

  const body = (
    <>
      {hasIcon && (
        <span
          className="grid size-10 place-items-center rounded-[0.45rem] bg-[var(--ag-tint)] text-primary"
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      <div className={cn("min-w-0", hasIcon ? "col-start-2" : "col-start-1")}>
        <Title className="font-display text-[1.05rem] font-[650] text-foreground">
          {title}
        </Title>
        {description && (
          <p className="mt-1 max-w-[68ch] text-[0.875rem] leading-[1.55] text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {meta && (
        <span
          className={cn(
            "row-start-2 text-[0.77rem] text-muted-foreground md:row-start-1",
            hasIcon ? "col-start-2 md:col-start-3" : "col-start-1 md:col-start-2",
          )}
        >
          {meta.label && (
            <span className="block font-[650] text-primary">{meta.label}</span>
          )}
          {meta.value}
        </span>
      )}
      {trailing && (
        <span
          className={cn(
            "row-start-1 flex items-center justify-end gap-1",
            hasIcon ? "col-start-3 md:col-start-4" : "col-start-2 md:col-start-3",
          )}
        >
          {trailing}
        </span>
      )}
    </>
  );

  const rowClassName = cn(
    "grid items-center gap-x-2.5 gap-y-1.5 py-4 md:gap-x-6 md:px-3",
    hasIcon
      ? "grid-cols-[auto_minmax(0,1fr)_auto] md:grid-cols-[auto_minmax(0,1fr)_minmax(11rem,0.35fr)_auto]"
      : "grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_minmax(11rem,0.35fr)_auto]",
    href && "group transition-colors hover:bg-card",
    className,
  );

  if (href) {
    return (
      <Link
        href={href}
        className={rowClassName}
        {...(props as React.ComponentProps<typeof Link>)}
      >
        {body}
      </Link>
    );
  }

  return (
    <div className={rowClassName} {...props}>
      {body}
    </div>
  );
}

/* ─── Code block (header + language label + copy + line numbers) ─── */

export interface CodeBlockProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Raw source. Each line becomes one numbered `hero-code-line`. */
  code: string;
  /** File name shown on the left of the header (e.g. "Solution.java"). */
  filename?: React.ReactNode;
  /** Language label shown on the right of the header (e.g. "Java 17"). */
  language?: React.ReactNode;
  /** Accessible name for the `<pre>`. Defaults to "<language> code" or "Code block". */
  ariaLabel?: string;
  /** Number the lines with the `lp-line` counter. Default true. */
  lineNumbers?: boolean;
  /** Show the copy button. Defaults to true when the block has more than three lines. */
  copyable?: boolean;
}

export function CodeBlock({
  code,
  filename,
  language,
  ariaLabel,
  lineNumbers = true,
  copyable,
  className,
  ...props
}: CodeBlockProps) {
  const [copied, setCopied] = React.useState(false);
  const resetTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const lines = React.useMemo(
    () => code.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n"),
    [code],
  );
  const showCopy = copyable ?? lines.length > 3;
  const hasHeader = filename != null || language != null || showCopy;

  React.useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    [],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (resetTimer.current) clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard access can be denied (permissions, insecure context); leave the button as is.
    }
  };

  return (
    <div className={cn("code-block-wrapper rounded-[0.875rem]", className)} {...props}>
      {hasHeader && (
        <div className="code-block-header px-4 py-2.5">
          <span className="min-w-0 truncate font-mono text-xs text-foreground">{filename}</span>
          <span className="ml-auto flex shrink-0 items-center gap-3">
            {language && (
              <span className="font-mono text-[0.72rem] text-muted-foreground">{language}</span>
            )}
            {showCopy && (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={copied ? "Copied" : "Copy code"}
                onClick={handleCopy}
              >
                {copied ? (
                  <Check className="text-success" aria-hidden="true" />
                ) : (
                  <Copy aria-hidden="true" />
                )}
              </Button>
            )}
          </span>
        </div>
      )}
      <pre
        tabIndex={0}
        aria-label={
          ariaLabel ?? (typeof language === "string" ? `${language} code` : "Code block")
        }
        className="landing-code"
      >
        {lines.map((line, index) => (
          <span
            key={index}
            className={lineNumbers ? "hero-code-line" : "block whitespace-pre px-4"}
          >
            {line.length > 0 ? line : " "}
          </span>
        ))}
      </pre>
    </div>
  );
}

/* ─── Page error (Alert + retry) ─────────────────────────────────── */

export interface PageErrorProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Alert title. Defaults to "Couldn't load this page". */
  title?: React.ReactNode;
  /** Alert body. Defaults to "Something went wrong on our side". */
  description?: React.ReactNode;
  /** Renders an outline retry button that calls this handler. */
  onRetry?: () => void;
  retryLabel?: React.ReactNode;
}

/** Destructive `Alert` (role="alert") with an optional retry action. */
export function PageError({
  title = "Couldn't load this page",
  description = "Something went wrong on our side.",
  onRetry,
  retryLabel = "Try again",
  ...props
}: PageErrorProps) {
  return (
    <Alert variant="destructive" {...props}>
      <AlertCircle className="size-4" aria-hidden="true" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription className="mt-1 flex flex-col gap-3 sm:flex-row sm:items-center">
        <span>{description}</span>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            {retryLabel}
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}

/* ─── Skeleton card (loading placeholder shaped like Surface) ────── */

export interface SkeletonCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Number of body text lines. Default 3. */
  lines?: number;
  /** Adds a button-sized placeholder under the text lines. */
  withAction?: boolean;
}

const SKELETON_LINE_WIDTHS = ["w-full", "w-11/12", "w-4/5", "w-2/3", "w-5/6"];

/** Decorative by default (`aria-hidden`); wrap in `role="status" aria-live="polite"`. */
export function SkeletonCard({
  className,
  lines = 3,
  withAction = false,
  ...props
}: SkeletonCardProps) {
  return (
    <div
      className={cn(
        "rounded-[0.875rem] border border-obsidian-border bg-obsidian-pane p-5",
        className,
      )}
      aria-hidden="true"
      {...props}
    >
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-3.5 w-1/3 rounded-full bg-muted" />
        <Skeleton className="size-4 rounded-full bg-muted" />
      </div>
      <div className="mt-4 space-y-2.5">
        {Array.from({ length: Math.max(0, lines) }, (_, index) => (
          <Skeleton
            key={index}
            className={cn(
              "h-3 rounded-full bg-muted",
              SKELETON_LINE_WIDTHS[index % SKELETON_LINE_WIDTHS.length],
            )}
          />
        ))}
      </div>
      {withAction && <Skeleton className="mt-5 h-8 w-24 rounded-lg bg-muted" />}
    </div>
  );
}
