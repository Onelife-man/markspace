import type { FullBookmarkSettings } from "./bookmarks.types";
import type { ColumnSettings } from "./columns.types";
import type { ID } from "./common.types";
import type { GroupSettings } from "./groups.types";
import type { PageSettings } from "./pages.types";

export type Theme = "light" | "dark" | "auto";

// prettier-ignore
export type Color = "red" | "orange" | "amber" | "yellow" | "lime" | "green" | "emerald" | "teal" | "cyan" | "sky" | "blue" | "indigo" | "violet" | "purple" | "fuchsia" | "pink" | "rose" | "slate" | "gray" | "zinc" | "neutral" | "stone" | "taupe" | "mauve" | "mist" | "olive";

export interface ColorPaletteOption {
  label: string;
  value: Color;
}

export type LanguageCode = "en" | "ro" | "uk";
export interface LanguageCodeItem {
  code: LanguageCode;
  nameEn: string;
  nameNative: string;
  direction: "ltr" | "rtl";
}

// export type PagesListDisplay = "horizontal-header" | "vertical-sidebar";

export interface GlobalSettings {
  theme: Theme;
  primaryColor: Color;
  accentColor: Color;
  language: LanguageCode;
  columnsCount: number;
  // pagesListDisplay: PagesListDisplay;
  // fontFamily: string;
  // fontSize: number;
  pages: PageSettings;
  columns: ColumnSettings;
  groups: GroupSettings;
  bookmarks: FullBookmarkSettings;
}

export type PagesOverrideSettings = Record<ID, PageSettings>;
export type ColumnsOverrideSettings = Record<ID, ColumnSettings>;
export type GroupsOverrideSettings = Record<ID, GroupSettings>;
export type BookmarksOverrideSettings = Record<ID, FullBookmarkSettings>;

export interface OverridesSettings {
  pages: PagesOverrideSettings;
  columns: ColumnsOverrideSettings;
  groups: GroupsOverrideSettings;
  bookmarks: BookmarksOverrideSettings;
}

export interface StorageSnapshot {
  globalSettings: GlobalSettings;
  overridesSettings: OverridesSettings;
  lastPageId: string;
  latestSelection: Record<string, unknown>;
  settingsVersion: string;
}
