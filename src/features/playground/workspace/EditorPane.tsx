"use client";

import { useEffect, useRef } from "react";
import { LeetCodeEditor } from "@/components/editor/LeetCodeEditor";
import { Code2, RotateCcw, Maximize2, Minimize2, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PLAYGROUND_LANGUAGES } from "./types";
import type { PlaygroundLanguage } from "./types";

export interface EditorPaneProps {
  code: string;
  language: PlaygroundLanguage;
  themeId: string;
  fontSize: number;
  tabSize: number;
  relativeLineNumbers: boolean;
  fullscreen: boolean;
  onCodeChange: (value: string) => void;
  onLanguageChange: (language: PlaygroundLanguage) => void;
  onReset: () => void;
  onToggleFullscreen: () => void;
  onOpenSettings?: () => void;
  /** Compile diagnostics to mark in the editor gutter. */
  diagnostics?: { line: number; message: string; severity: string }[];
}

export function EditorPane({
  code,
  language,
  themeId,
  fontSize,
  tabSize,
  relativeLineNumbers,
  fullscreen,
  onCodeChange,
  onLanguageChange,
  onReset,
  onToggleFullscreen,
  onOpenSettings,
  diagnostics,
}: EditorPaneProps) {
  // Monaco is mounted by LeetCodeEditor, which does not expose its instance.
  // Markers are applied through the global monaco namespace once mounted.
  const appliedRef = useRef(0);
  useEffect(() => {
    if (!diagnostics) return;
    const monaco = (window as unknown as { monaco?: any }).monaco;
    if (!monaco?.editor) return;
    const models = monaco.editor.getModels?.() ?? [];
    const model = models[0];
    if (!model) return;
    const markers = diagnostics.map((d) => ({
      severity:
        d.severity === "warning"
          ? monaco.MarkerSeverity.Warning
          : monaco.MarkerSeverity.Error,
      startLineNumber: Math.max(1, d.line),
      startColumn: 1,
      endLineNumber: Math.max(1, d.line),
      endColumn: model.getLineMaxColumn?.(Math.max(1, d.line)) ?? 1,
      message: d.message,
    }));
    monaco.editor.setModelMarkers(model, "algoguru-compiler", markers);
    appliedRef.current = markers.length;
  }, [diagnostics]);
  return (
    <section className="lc-card" aria-label="Code editor">
      <div className="lc-card-header">
        <h2 className="lc-pane-title">
          <Code2 size={14} aria-hidden="true" />
          Code
        </h2>
        <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />
        <Select
          value={language}
          onValueChange={(v) => onLanguageChange(v as PlaygroundLanguage)}
        >
          <SelectTrigger
            aria-label="Language"
            className="h-7 w-auto min-w-0 gap-1.5 border-transparent bg-transparent px-2 text-[13px] font-medium text-muted-foreground hover:border-transparent hover:bg-foreground/5 hover:text-foreground focus-visible:bg-foreground/5"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PLAYGROUND_LANGUAGES.map((l) => (
              <SelectItem key={l.id} value={l.id} disabled={!l.executable}>
                {l.label}
                {!l.executable ? " (not executable)" : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <span className="ml-auto flex items-center gap-1">
          {onOpenSettings && (
            <Button
              type="button"
              variant="bare"
              size="bare"
              onClick={onOpenSettings}
              className="lc-icon-btn"
              aria-label="Editor settings"
              title="Editor settings"
            >
              <Settings size={14} />
            </Button>
          )}
          <Button
            type="button"
            variant="bare"
            size="bare"
            onClick={onReset}
            className="lc-icon-btn"
            aria-label="Reset code to starter"
            title="Reset code to starter"
          >
            <RotateCcw size={14} />
          </Button>
          <Button
            type="button"
            variant="bare"
            size="bare"
            onClick={onToggleFullscreen}
            className="lc-icon-btn"
            aria-label={fullscreen ? "Exit focus mode" : "Focus mode"}
            title={fullscreen ? "Exit focus mode" : "Focus mode"}
          >
            {fullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </Button>
        </span>
      </div>

      <div className="min-h-0 flex-1">
        <LeetCodeEditor
          value={code}
          onChange={(v) => onCodeChange(v ?? "")}
          language={language}
          themeId={themeId}
          fontSize={fontSize}
          tabSize={tabSize}
          relativeLineNumbers={relativeLineNumbers}
        />
      </div>
    </section>
  );
}
