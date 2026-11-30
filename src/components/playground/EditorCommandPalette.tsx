"use client";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import { Kbd } from "@/components/ui/kbd";

export interface EditorCommand {
  id: string;
  label: string;
  shortcut?: string;
  run: () => void;
}

export function EditorCommandPalette({
  open,
  onOpenChange,
  commands,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: EditorCommand[];
}) {
  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Editor Command Palette"
      description="Search and run playground editor commands."
    >
      <CommandInput placeholder="Type a command…" />
      <CommandList>
        <CommandEmpty>No matching commands.</CommandEmpty>
        <CommandGroup heading="Editor">
          {commands.map((cmd) => (
            <CommandItem
              key={cmd.id}
              value={`${cmd.label} ${cmd.id}`}
              onSelect={() => {
                onOpenChange(false);
                cmd.run();
              }}
            >
              <span>{cmd.label}</span>
              {cmd.shortcut ? (
                <CommandShortcut>
                  <Kbd>{cmd.shortcut}</Kbd>
                </CommandShortcut>
              ) : null}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
