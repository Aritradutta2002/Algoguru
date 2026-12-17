/**
 * Editor preferences for the workspace.
 *
 * Reuses the existing `editorPrefs` local persistence so the classic IDE and
 * the new workspace share one set of options rather than drifting apart.
 */

import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_EXTRA_EDITOR_OPTIONS,
  getUserEditorOptionsKey,
  loadLocalEditorOptions,
  saveLocalEditorOptions,
  type ExtraEditorOptions,
} from "@/lib/playground/editorPrefs";

export interface EditorSettings {
  themeId: string;
  fontSize: number;
  tabSize: number;
  relativeLineNumbers: boolean;
  extras: ExtraEditorOptions;
}

const SETTINGS_KEY = "algoguru.playground.workspace.settings.v1";

const DEFAULTS: EditorSettings = {
  themeId: "leetcode-dark",
  fontSize: 14,
  tabSize: 4,
  relativeLineNumbers: false,
  extras: { ...DEFAULT_EXTRA_EDITOR_OPTIONS, minimap: false },
};

function readSettings(userId: string | null): EditorSettings {
  try {
    const raw = localStorage.getItem(
      userId ? `${SETTINGS_KEY}:${userId}` : SETTINGS_KEY,
    );
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw) as Partial<EditorSettings>;
    return {
      themeId: typeof parsed.themeId === "string" ? parsed.themeId : DEFAULTS.themeId,
      fontSize: typeof parsed.fontSize === "number" ? parsed.fontSize : DEFAULTS.fontSize,
      tabSize: typeof parsed.tabSize === "number" ? parsed.tabSize : DEFAULTS.tabSize,
      relativeLineNumbers: !!parsed.relativeLineNumbers,
      extras: loadLocalEditorOptions(
        userId ? getUserEditorOptionsKey(userId) : undefined,
      ),
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export function useEditorSettings(userId: string | null) {
  const [settings, setSettings] = useState<EditorSettings>(() => ({ ...DEFAULTS }));

  // Hydrate after mount so the first client render matches the server HTML.
  useEffect(() => {
    setSettings(readSettings(userId));
  }, [userId]);

  const update = useCallback(
    (patch: Partial<EditorSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...patch };
        try {
          localStorage.setItem(
            userId ? `${SETTINGS_KEY}:${userId}` : SETTINGS_KEY,
            JSON.stringify(next),
          );
          if (patch.extras) {
            saveLocalEditorOptions(
              patch.extras,
              userId ? getUserEditorOptionsKey(userId) : undefined,
            );
          }
        } catch {
          /* quota / private mode */
        }
        return next;
      });
    },
    [userId],
  );

  return { settings, update };
}
