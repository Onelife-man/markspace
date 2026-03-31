import type { BookmarkSettings } from "../bookmarks";
import type { ColumnSettings } from "../columns";
import type { GroupSettings } from "../groups";
import type { PageSettings } from "../pages";

export type Theme = "light" | "dark" | "auto";

// prettier-ignore
export type ColorPalette = "default"| "pink"| "gray"| "ocean"| "forest"| "rose"|  "sunset"| "midnight"| "earth"| "grape" ;
export interface ColorPaletteOption {
  label: string;
  value: ColorPalette;
}

export type Language = "en" | "uk";
export interface LanguageOption {
  label: string;
  value: Language;
  img: string;
}

// export type PagesListDisplay = "horizontal-header" | "vertical-sidebar";

export interface GlobalSettings {
  theme: Theme;
  colorPalette: ColorPalette;
  language: Language;
  // pagesListDisplay: PagesListDisplay;
  columnsCount: number;
  // fontFamily: string;
  // fontSize: number;
  pages: PageSettings;
  columns: ColumnSettings;
  groups: GroupSettings;
  bookmarks: BookmarkSettings;
}

export type PagesOverrideSettings = Record<string, PageSettings>;
export type ColumnsOverrideSettings = Record<string, ColumnSettings>;
export type GroupsOverrideSettings = Record<string, GroupSettings>;
export type BookmarksOverrideSettings = Record<string, BookmarkSettings>;

export interface OverridesSettings {
  pages: PagesOverrideSettings;
  columns: ColumnsOverrideSettings;
  groups: GroupsOverrideSettings;
  bookmarks: BookmarksOverrideSettings;
}
