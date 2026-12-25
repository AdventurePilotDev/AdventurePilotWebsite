/**
 * Typed view of content/settings.json — the single source of truth for the
 * getting-started settings guide (entries, branch tags, curated recs).
 * content/settings.json is machine-refreshed by scripts/gen-settings-branches.mjs
 * via .github/workflows/refresh-settings.yml; never hand-edit derived tags.
 */
import raw from "../content/settings.json";

export interface X3Step {
  screen: string;
  rows: string[];
  hi: number;
}

export interface C4HomeRow {
  name: string;
  ic?: string;
}

export interface C4SubRow {
  name: string;
  ctrl?: "toggle" | "multi" | "step";
  on?: boolean;
  n?: number;
  at?: number;
  val?: string;
}

export interface C4Step {
  screen: string;
  rows: (C4HomeRow | C4SubRow)[];
  hi: number;
}

export interface SettingPath {
  x3x?: X3Step[];
  c4?: {
    steps?: C4Step[];
    note?: string;
    web?: string;
  };
}

export interface SettingEntry {
  n: string;
  c: string;
  t: string;
  h: string;
  b: string;
  how?: string;
  d?: string;
  path?: SettingPath;
}

export interface SettingsData {
  settings: SettingEntry[];
  recs: Record<string, string[]>;
}

export const SETTINGS = raw as unknown as SettingsData;