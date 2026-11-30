"use client";

import { Badge } from "@/components/ui/badge";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

export function EditorQuickOpen({
  open,
  onOpenChange,
  tabs,
  activeId,
  onSelect,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tabs: { id: string; title: string }[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Quick Open Tab"
      description="Switch to an open playground file tab."
    >
      <CommandInput placeholder="Go to tab…" />
      <CommandList>
        <CommandEmpty>No tabs found.</CommandEmpty>
        <CommandGroup heading="Open tabs">
          {tabs.map((tab) => (
            <CommandItem
              key={tab.id}
              value={`${tab.title} ${tab.id}`}
              onSelect={() => {
                onOpenChange(false);
                onSelect(tab.id);
              }}
            >
              <span className="truncate">{tab.title}</span>
              {tab.id === activeId ? (
                <Badge
                  variant="secondary"
                  className="ml-auto rounded-md px-1.5 py-0 text-[0.6875rem] font-medium"
                >
                  Active
                </Badge>
              ) : null}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
