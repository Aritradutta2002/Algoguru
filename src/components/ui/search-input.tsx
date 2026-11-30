"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Search, X } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Kbd, KbdGroup } from "@/components/ui/kbd";

const searchInputGroupVariants = cva(
  "group/search transition-[border-color,box-shadow,background-color] duration-150 ease-out",
  {
    variants: {
      size: {
        sm: "h-8 text-xs",
        default: "h-9 text-sm",
        lg: "h-10 text-sm",
      },
      shape: {
        default: "rounded-lg",
        pill: "rounded-full",
      },
    },
    defaultVariants: {
      size: "default",
      shape: "default",
    },
  },
);

export interface SearchInputProps
  extends Omit<React.ComponentPropsWithoutRef<"input">, "size" | "value" | "onChange">,
    VariantProps<typeof searchInputGroupVariants> {
  value: string;
  onValueChange: (value: string) => void;
  /** Optional keyboard shortcut key(s) displayed inside a shadcn Kbd badge when empty. */
  shortcut?: string | string[];
  /** Optional live result summary displayed inside the trailing addon (e.g. "12 results"). */
  resultLabel?: React.ReactNode;
  /** Accessible label for the clear button. */
  clearLabel?: string;
  /** Show a text label next to the clear icon (e.g. "Clear"). */
  clearText?: string;
  /** Hide the clear button even when a value is entered. */
  hideClear?: boolean;
  /** Extra classes for the outer InputGroup container. */
  containerClassName?: string;
  /** Extra classes for the underlying input element. */
  inputClassName?: string;
  /** Extra classes for the leading search icon. */
  iconClassName?: string;
  /** Optional custom trailing content rendered before shortcut/clear controls. */
  endAdornment?: React.ReactNode;
}

const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      value,
      onValueChange,
      shortcut,
      resultLabel,
      clearLabel = "Clear search",
      clearText,
      hideClear = false,
      size = "default",
      shape = "default",
      type = "search",
      className,
      containerClassName,
      inputClassName,
      iconClassName,
      endAdornment,
      ...props
    },
    ref,
  ) => {
    const internalRef = React.useRef<HTMLInputElement>(null);
    const mergedRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        internalRef.current = node;
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref],
    );

    const hasValue = value.length > 0;
    const shortcutKeys = shortcut ? (Array.isArray(shortcut) ? shortcut : [shortcut]) : [];
    const iconSize = size === "sm" ? "size-3.5" : "size-4";

    const handleClear = () => {
      onValueChange("");
      internalRef.current?.focus();
    };

    return (
      <InputGroup
        data-search-input="true"
        className={cn(
          searchInputGroupVariants({ size, shape }),
          containerClassName,
          className,
        )}
      >
        <InputGroupInput
          ref={mergedRef}
          type={type}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          className={cn(
            size === "sm" ? "text-xs md:text-xs" : "text-sm md:text-sm",
            "placeholder:text-muted-foreground/70",
            inputClassName,
          )}
          {...props}
        />

        <InputGroupAddon
          align="inline-start"
          className={cn(
            size === "sm" ? "pl-2.5" : "pl-3",
            "text-muted-foreground/75 transition-colors group-focus-within/input-group:text-primary",
          )}
        >
          <Search
            aria-hidden="true"
            className={cn(iconSize, "shrink-0", iconClassName)}
          />
        </InputGroupAddon>

        {(hasValue && !hideClear) || resultLabel || shortcutKeys.length > 0 || endAdornment ? (
          <InputGroupAddon
            align="inline-end"
            className={cn(size === "sm" ? "pr-1.5" : "pr-2")}
          >
            {endAdornment}

            {resultLabel && (
              <InputGroupText className="whitespace-nowrap font-mono text-[0.6875rem] tabular-nums text-muted-foreground/80">
                {resultLabel}
              </InputGroupText>
            )}

            {hasValue && !hideClear ? (
              <InputGroupButton
                type="button"
                variant="ghost"
                size={clearText ? "xs" : "icon-xs"}
                onClick={handleClear}
                aria-label={clearLabel}
                className={cn(
                  "text-muted-foreground hover:bg-muted hover:text-foreground",
                  shape === "pill" && "rounded-full",
                )}
              >
                <X aria-hidden="true" className="size-3.5" />
                {clearText ? <span>{clearText}</span> : null}
              </InputGroupButton>
            ) : shortcutKeys.length > 0 ? (
              shortcutKeys.length > 1 ? (
                <KbdGroup className="hidden sm:inline-flex">
                  {shortcutKeys.map((key) => (
                    <Kbd key={key}>{key}</Kbd>
                  ))}
                </KbdGroup>
              ) : (
                <Kbd>{shortcutKeys[0]}</Kbd>
              )
            ) : null}
          </InputGroupAddon>
        ) : null}
      </InputGroup>
    );
  },
);
SearchInput.displayName = "SearchInput";

export { SearchInput };
