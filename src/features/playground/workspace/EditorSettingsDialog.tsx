"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { EditorSettings } from "./useEditorSettings";

const THEMES = [
  { id: "leetcode-dark", label: "LeetCode Dark" },
  { id: "vs-dark", label: "VS Dark" },
  { id: "dracula", label: "Dracula" },
  { id: "light", label: "LeetCode Light" },
  { id: "solarized-dark", label: "Solarized Dark" },
  { id: "hc-black", label: "High Contrast" },
];

const FONT_SIZES = [12, 13, 14, 15, 16, 18, 20];
const TAB_SIZES = [2, 4, 8];

export function EditorSettingsDialog({
  open,
  onOpenChange,
  settings,
  onChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: EditorSettings;
  onChange: (patch: Partial<EditorSettings>) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editor settings</DialogTitle>
          <DialogDescription>
            These preferences are saved on this device.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="editor-theme">Theme</Label>
            <Select
              value={settings.themeId}
              onValueChange={(themeId) => onChange({ themeId })}
            >
              <SelectTrigger id="editor-theme" className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {THEMES.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="editor-font-size">Font size</Label>
            <Select
              value={String(settings.fontSize)}
              onValueChange={(v) => onChange({ fontSize: Number(v) })}
            >
              <SelectTrigger id="editor-font-size" className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FONT_SIZES.map((s) => (
                  <SelectItem key={s} value={String(s)}>
                    {s}px
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="editor-tab-size">Tab size</Label>
            <Select
              value={String(settings.tabSize)}
              onValueChange={(v) => onChange({ tabSize: Number(v) })}
            >
              <SelectTrigger id="editor-tab-size" className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TAB_SIZES.map((s) => (
                  <SelectItem key={s} value={String(s)}>
                    {s} spaces
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="editor-relative-lines">Relative line numbers</Label>
            <Switch
              id="editor-relative-lines"
              checked={settings.relativeLineNumbers}
              onCheckedChange={(relativeLineNumbers) =>
                onChange({ relativeLineNumbers })
              }
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="editor-word-wrap">Word wrap</Label>
            <Switch
              id="editor-word-wrap"
              checked={settings.extras.wordWrap}
              onCheckedChange={(wordWrap) =>
                onChange({ extras: { ...settings.extras, wordWrap } })
              }
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="editor-minimap">Minimap</Label>
            <Switch
              id="editor-minimap"
              checked={settings.extras.minimap}
              onCheckedChange={(minimap) =>
                onChange({ extras: { ...settings.extras, minimap } })
              }
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
